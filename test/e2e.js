/*
 * E2E test: mở index.html qua file:// trong headless Chrome,
 * điều khiển bằng Chrome DevTools Protocol.
 * Chạy: node test/e2e.js
 */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const APP_URL = pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
const PORT = 9333;
const SHOT_DIR = '/tmp/sqlp-shots';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let passed = 0;
let failed = 0;
let chromeProc = null;
process.on('exit', function () {
  try { if (chromeProc) chromeProc.kill('SIGKILL'); } catch (e) { /* ignore */ }
});
function check(cond, name, extra) {
  if (cond) { passed++; console.log('  ✓', name); }
  else { failed++; console.log('  ✗ FAIL:', name, extra !== undefined ? ('→ ' + JSON.stringify(extra)) : ''); }
}

async function main() {
  fs.rmSync('/tmp/sqlp-chrome-e2e', { recursive: true, force: true });
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=' + PORT, '--user-data-dir=/tmp/sqlp-chrome-e2e',
    '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' });
  chromeProc = chrome;

  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const page = list.find((t) => t.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch (e) { /* retry */ }
    if (!wsUrl) await sleep(150);
  }
  if (!wsUrl) { console.error('Không kết nối được Chrome'); process.exit(1); }

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push('EXCEPTION: ' + JSON.stringify(msg.params.exceptionDetails.exception || msg.params.exceptionDetails.text));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push('CONSOLE.ERROR: ' + msg.params.args.map((a) => a.value || a.description).join(' '));
    }
  };
  function send(method, params) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error('Evaluate lỗi: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text) + ' | expr=' + expression.slice(0, 120));
    }
    return r.result.value;
  }
  async function waitFor(expression, timeout) {
    const deadline = Date.now() + (timeout || 8000);
    while (Date.now() < deadline) {
      try { if (await evaluate(expression)) return true; } catch (e) { /* retry */ }
      await sleep(80);
    }
    throw new Error('waitFor timeout: ' + expression);
  }
  async function shot(name) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, name + '.png'), Buffer.from(r.data, 'base64'));
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  console.log('\n[1] Khởi động app qua file://');
  await send('Page.navigate', { url: APP_URL });
  await waitFor("document.querySelectorAll('.ex-item').length === 44 && document.getElementById('loading').classList.contains('hidden')");

  console.log('\n[1a] Welcome lần đầu truy cập');
  check(await evaluate("!document.getElementById('welcomeView').classList.contains('hidden')"), 'Lần đầu mở: hiện trang hướng dẫn');
  check(await evaluate("document.getElementById('welcomeView').querySelectorAll('.welcome-step').length") === 3, 'Trang hướng dẫn có 3 bước');
  await evaluate("document.getElementById('gotoSchemaBtn').click()");
  check(await evaluate("!document.getElementById('pane-schema').classList.contains('hidden')"), 'Nút "Mở Lược đồ" chuyển đúng tab');
  await evaluate("document.getElementById('gotoBasicsBtn').click()");
  await waitFor("!document.getElementById('lectureView').classList.contains('hidden')");
  check(await evaluate("document.getElementById('lectureTitle').textContent.length > 0 && document.querySelector('.lecture-sec.active').dataset.section === 'l1-basics'"), 'Nút "Đọc mục nhập môn" mở đúng mục l1-basics');
  await evaluate("document.getElementById('gotoFirstExBtn').click()");
  await waitFor("document.getElementById('welcomeView').classList.contains('hidden')");

  check(await evaluate("document.getElementById('exTitle').textContent") === 'Khách hàng đang hoạt động', 'Bài đầu tiên được chọn');
  check(await evaluate("document.querySelector('.ex-desc .note') && document.querySelector('.ex-desc .note').textContent.includes('Bảng dùng')"), 'Đề bài có dòng "Bảng dùng"');  check(await evaluate("document.getElementById('expectedMeta').textContent") === '10 dòng × 5 cột', 'Kết quả mong đợi hiển thị 10 dòng × 5 cột');
  check(await evaluate("document.getElementById('progressText').textContent") === '0 / 44 bài', 'Tiến độ ban đầu 0/44');
  check(await evaluate("window.SQLPracticeData.EXERCISES.length") === 44, 'Dữ liệu 44 bài tồn tại trong page');
  await shot('01-initial');

  console.log('\n[2] Làm đúng bài 1 (l1-1)');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT customer_id, first_name, last_name, email, signup_date\\nFROM customers\\nWHERE is_active = 1\\nORDER BY signup_date DESC, customer_id ASC;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("!document.getElementById('resultBox').classList.contains('hidden')");
  check(await evaluate("document.getElementById('resultStatus').classList.contains('ok')"), 'Trạng thái xanh "chính xác"');
  check(await evaluate("document.getElementById('resultStatus').textContent.includes('Chính xác')"), 'Thông báo chính xác');
  check(await evaluate("document.getElementById('progressText').textContent") === '1 / 44 bài', 'Tiến độ cập nhật 1/44');
  check(await evaluate("document.querySelector('.ex-item[data-id=\"l1-1\"]').classList.contains('done')"), 'Sidebar đánh dấu bài 1 hoàn thành');
  check(await evaluate("document.querySelectorAll('#resultTable tbody tr').length") === 10, 'Bảng kết quả hiển thị 10 dòng');
  check(await evaluate("document.getElementById('resultMeta').textContent.includes('Cột:')"), 'Meta hiển thị danh sách cột');
  await shot('02-correct');

  console.log('\n[2b] Syntax highlighting trong editor');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "-- lấy sản phẩm điện tử\\nSELECT product_name, ROUND(unit_price, 2) AS price\\nFROM products\\nWHERE category = 'Electronics' AND unit_price >= 100; /* xong */";
    t.dispatchEvent(new Event('input'));
  })()`);
  const hl = await evaluate(`(() => {
    const q = (sel) => Array.from(document.querySelectorAll('#editorHighlight ' + sel)).map(e => e.textContent);
    return {
      kw: q('.tok-kw'), fn: q('.tok-fn'), str: q('.tok-str'), num: q('.tok-num'), com: q('.tok-com'), op: q('.tok-op'),
      taH: document.getElementById('sqlEditor').scrollHeight, ovH: document.getElementById('editorHighlight').scrollHeight,
      taW: document.getElementById('sqlEditor').scrollWidth, ovW: document.getElementById('editorHighlight').scrollWidth,
      text: document.getElementById('editorHighlight').textContent,
      val: document.getElementById('sqlEditor').value
    };
  })()`);
  check(hl.kw.includes('SELECT') && hl.kw.includes('FROM') && hl.kw.includes('WHERE'), 'Tô màu từ khóa (SELECT/FROM/WHERE)', hl.kw.slice(0, 6));
  check(hl.fn.includes('ROUND'), 'Tô màu hàm (ROUND)', hl.fn);
  check(hl.str.includes("'Electronics'"), 'Tô màu chuỗi', hl.str);
  check(hl.num.includes('2') && hl.num.includes('100'), 'Tô màu số', hl.num);
  check(hl.com.length === 2 && hl.com[0].includes('lấy sản phẩm') && hl.com[1].includes('*/'), 'Tô màu comment dòng và khối', hl.com);
  check(hl.op.includes('=') && hl.op.includes('>='), 'Tô màu toán tử', hl.op);
  check(Math.abs(hl.taH - hl.ovH) <= 1 && Math.abs(hl.taW - hl.ovW) <= 1, 'Lớp highlight khớp kích thước với textarea', { taH: hl.taH, ovH: hl.ovH, taW: hl.taW, ovW: hl.ovW });
  check(hl.text.replace(/\s+$/, '') === hl.val, 'Nội dung highlight khớp chính xác text');
  await shot('02b-highlight');

  console.log('\n[2c] Cuộn đồng bộ lớp highlight');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = Array.from({length: 40}, (_, i) => '-- dòng ' + (i + 1)).join('\\n') + '\\nSELECT 1;';
    t.dispatchEvent(new Event('input'));
    t.scrollTop = 150;
    t.dispatchEvent(new Event('scroll'));
  })()`);
  const scrollInfo = await evaluate(`({ta: document.getElementById('sqlEditor').scrollTop, ov: document.getElementById('editorHighlight').scrollTop, gu: document.getElementById('gutter').scrollTop})`);
  check(scrollInfo.ta > 0 && scrollInfo.ta === scrollInfo.ov && scrollInfo.ta === scrollInfo.gu, 'Cuộn textarea kéo theo highlight và số dòng', scrollInfo);

  console.log('\n[3] Làm sai bài 1 — sai số cột và sai thứ tự');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT * FROM customers WHERE is_active = 1";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('bad')");
  check(await evaluate("document.getElementById('resultStatus').textContent.includes('số cột')"), 'Báo lỗi số cột');
  check(await evaluate("document.getElementById('progressText').textContent") === '1 / 44 bài', 'Sai không làm tăng tiến độ');

  // đúng nội dung nhưng sai thứ tự
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT customer_id, first_name, last_name, email, signup_date FROM customers WHERE is_active = 1 ORDER BY signup_date ASC";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').textContent.includes('lệch thứ tự')");
  check(await evaluate("!document.getElementById('resultDiff').classList.contains('hidden') && document.getElementById('resultDiff').textContent.includes('ORDER BY')"), 'Khối gợi ý chỗ lệch: nhận diện chỉ sai thứ tự + gợi ý ORDER BY');
  check(await evaluate("document.getElementById('resultDiff').textContent.includes('dòng 1') && document.getElementById('resultDiff').textContent.includes('đáp án')"), 'Gợi ý nêu dòng lệch đầu tiên so với đáp án');
  check(await evaluate("document.querySelectorAll('#resultTable td.mismatch').length") > 0, 'Đánh dấu ô sai (mismatch) trong bảng kết quả');
  await shot('03-mismatch');

  console.log('\n[3b] Gợi ý chỗ lệch: thiếu dòng / thừa dòng');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT customer_id, first_name, last_name, email, signup_date FROM customers WHERE is_active = 1 AND customer_id <> 11 ORDER BY signup_date DESC, customer_id ASC";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').textContent.includes('số dòng')");
  const diffMissing = await evaluate("document.getElementById('resultDiff').textContent");
  check(await evaluate("!document.getElementById('resultDiff').classList.contains('hidden')"), 'Khối gợi ý lệch hiển thị khi thiếu dòng');
  check(diffMissing.includes('thiếu 1 dòng'), 'Nêu rõ thiếu bao nhiêu dòng', diffMissing.slice(0, 160));
  check(diffMissing.includes('[11, "Oanh", "Ly"'), 'Liệt kê đúng dòng bị thiếu');
  check(diffMissing.includes('mất dòng'), 'Gợi ý nguyên nhân thường gặp (mất dòng)');
  await shot('03b-missing');

  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT customer_id, first_name, last_name, email, signup_date FROM customers ORDER BY signup_date DESC, customer_id ASC";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultDiff').textContent.includes('thừa 2 dòng')");
  const diffExtra = await evaluate("document.getElementById('resultDiff').textContent");
  check(diffExtra.includes('[6, "Hoa", "Dang"') && diffExtra.includes('[12, "Phuc", "Mai"'), 'Liệt kê đúng 2 dòng thừa', diffExtra.slice(0, 240));
  check(diffExtra.includes('thừa dòng'), 'Gợi ý nguyên nhân thường gặp (thừa dòng)');
  check(await evaluate("document.getElementById('progressText').textContent") === '1 / 44 bài', 'Làm sai không cộng tiến độ');

  console.log('\n[4] Lỗi cú pháp SQL');
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELEC * FROM customers";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('err')");
  check(await evaluate("document.getElementById('resultStatus').textContent.includes('Không chạy được')"), 'Hiển thị lỗi SQL thân thiện');
  check(await evaluate("document.getElementById('resultMeta').textContent.includes('syntax error')"), 'Có message lỗi gốc từ SQLite');

  console.log('\n[5] Nút Gợi ý / Lời giải / Chèn vào editor / Xoá');
  await evaluate("document.getElementById('hintBtn').click()");
  check(await evaluate("!document.getElementById('hintBox').classList.contains('hidden')"), 'Gợi ý hiện ra');
  await evaluate("document.getElementById('solutionBtn').click()");
  check(await evaluate("!document.getElementById('solutionBox').classList.contains('hidden')"), 'Lời giải hiện ra');
  await shot('06-hint-solution');
  await evaluate("document.getElementById('useSolutionBtn').click()");
  check(await evaluate("document.getElementById('sqlEditor').value.includes('ORDER BY signup_date DESC')"), 'Chèn lời giải vào editor');
  await evaluate("document.getElementById('runBtn').click()");
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(true, 'Chạy lời giải sau khi chèn → đúng');
  await evaluate("document.getElementById('clearBtn').click()");
  check(await evaluate("document.getElementById('sqlEditor').value") === '', 'Nút Xoá editor hoạt động');
  check(await evaluate("document.getElementById('resultBox').classList.contains('hidden')"), 'Xoá editor ẩn kết quả cũ');

  console.log('\n[6] Chuyển bài bằng sidebar và nút điều hướng');
  await evaluate("document.querySelector('.ex-item[data-id=\"l1-2\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent === 'Sản phẩm Electronics giá trên 100'");
  check(await evaluate("document.getElementById('sqlEditor').value") === '', 'Editor trống với bài mới');
  check(await evaluate("document.getElementById('expectedMeta').textContent") === '2 dòng × 3 cột', 'Đáp án bài 2: 2 dòng × 3 cột');
  check(await evaluate("document.getElementById('exBadges').textContent.includes('Cấp 1')"), 'Badge cấp độ hiển thị');
  await evaluate("document.getElementById('nextBtn').click()");
  await waitFor("document.getElementById('exTitle').textContent === 'Đơn hàng tháng 1/2024'");
  check(true, 'Nút → chuyển sang bài kế tiếp');
  await evaluate("document.getElementById('prevBtn').click()");
  await waitFor("document.getElementById('exTitle').textContent === 'Sản phẩm Electronics giá trên 100'");
  check(true, 'Nút ← quay lại bài trước');
  await evaluate("document.getElementById('prevBtn').click()");
  await waitFor("document.getElementById('exTitle').textContent === 'Khách hàng đang hoạt động'");
  check(await evaluate("document.getElementById('prevBtn').disabled && !document.getElementById('nextBtn').disabled"), 'Nút ← bị vô hiệu hoá ở bài đầu');

  console.log('\n[7] Bài nâng cao: l3-3 INTERSECT (7 dòng) và l4-10 gaps & islands');
  await evaluate("document.querySelector('.ex-item[data-id=\"l3-3\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('INTERSECT')");
  check(await evaluate("document.getElementById('expectedMeta').textContent") === '7 dòng × 3 cột', 'Đáp án l3-3: 7 dòng');
  await evaluate(`(() => {
    document.getElementById('solutionBtn').click();
    document.getElementById('useSolutionBtn').click();
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(await evaluate("document.getElementById('progressText').textContent") === '2 / 44 bài', 'Tiến độ 2/44 sau bài l3-3');

  await evaluate("document.querySelector('.ex-item[data-id=\"l4-10\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('Gaps')");
  check(await evaluate("document.getElementById('expectedMeta').textContent") === '3 dòng × 3 cột', 'Đáp án l4-10: 3 dòng');
  await evaluate(`(() => {
    document.getElementById('solutionBtn').click();
    document.getElementById('useSolutionBtn').click();
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(await evaluate("document.getElementById('progressText').textContent") === '3 / 44 bài', 'Tiến độ 3/44 sau bài l4-10');

  await evaluate("document.getElementById('expectedDetails').open = true");
  await sleep(100);
  await shot('07-expected');

  console.log('\n[7b] Pipeline Lab: bài l5-1 (idempotency)');
  await evaluate("document.querySelector('.ex-item[data-id=\"l5-1\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('idempotency')");
  check(await evaluate("document.getElementById('expectedDetails').querySelector('summary').textContent.includes('daily_revenue')"),
    'Bài pipeline hiện đúng bảng đích mong đợi');
  // script ngây thưốc: INSERT không xoá -> chạy 2 lần ra 4 dòng -> phải báo sai
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "INSERT INTO daily_revenue (revenue_date, total_amount)\\nSELECT order_date, SUM(amount) FROM raw_orders GROUP BY order_date;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("!document.getElementById('resultStatus').classList.contains('hidden')");
  check(await evaluate("document.getElementById('resultStatus').classList.contains('bad')"),
    'Pipeline không idempotent bị chấm SAI');
  check(await evaluate("document.getElementById('resultDiff').textContent.includes('dòng')"),
    'Gợi ý chỗ lệch nêu số dòng thiếu/thừa');
  check(await evaluate("document.querySelectorAll('#resultTable tbody tr').length") === 4,
    'Hiện state bảng đích sau 2 lượt (4 dòng do trùng)', await evaluate("document.querySelectorAll('#resultTable tbody tr').length"));

  // lời giải đúng -> đạt
  await evaluate(`(() => {
    document.getElementById('solutionBtn').click();
    document.getElementById('useSolutionBtn').click();
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(await evaluate("document.querySelectorAll('#resultTable tbody tr').length") === 2,
    'Lời giải idempotent ra đúng 2 dòng sau 2 lượt');
  check(await evaluate("document.getElementById('progressText').textContent") === '4 / 44 bài',
    'Bài pipeline tính vào tiến độ');

  console.log('\n[7c] Pipeline Lab: bài l5-2 (late-arriving data)');
  await evaluate("document.querySelector('.ex-item[data-id=\"l5-2\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('về muộn')");
  // chiến lược incremental naive -> bỏ sót đơn về muộn -> phải sai
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "INSERT INTO daily_revenue (revenue_date, total_amount)\\nSELECT order_date, SUM(amount) FROM raw_orders\\nWHERE order_date > COALESCE((SELECT MAX(revenue_date) FROM daily_revenue), '0000-01-01')\\nGROUP BY order_date;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("!document.getElementById('resultStatus').classList.contains('hidden')");
  check(await evaluate("document.getElementById('resultStatus').classList.contains('bad')"),
    'Incremental-only bỏ sót dữ liệu về muộn -> SAI');

  await evaluate(`(() => {
    document.getElementById('solutionBtn').click();
    document.getElementById('useSolutionBtn').click();
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(await evaluate("document.getElementById('resultTable').textContent.includes('225.5')"),
    'Full reload bắt đúng doanh thu 225.5 sau dữ liệu về muộn');
  check(await evaluate("document.getElementById('progressText').textContent") === '5 / 44 bài',
    'Tiến độ 5/44 sau hai bài pipeline');

  console.log('\n[8] Bài không yêu cầu thứ tự (unordered): l2-9');
  await evaluate("document.querySelector('.ex-item[data-id=\"l2-9\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('chưa từng bán')");
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT p.product_id, p.product_name FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').classList.contains('ok')");
  check(await evaluate("document.getElementById('progressText').textContent") === '6 / 44 bài', 'Cách giải khác (NOT EXISTS) vẫn được chấp nhận');

  // bài không yêu cầu thứ tự: đúng số dòng nhưng sai nội dung -> báo thiếu/thừa từng dòng
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT p.product_id, p.product_name FROM products p WHERE p.product_id = 1;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('runBtn').click();
  })()`);
  await waitFor("document.getElementById('resultStatus').textContent.includes('khác đáp án')");
  const diffUn = await evaluate("document.getElementById('resultDiff').textContent");
  check(diffUn.includes('thiếu 1 dòng') && diffUn.includes('thừa 1 dòng'), 'Kết quả sai nội dung: báo thiếu 1 / thừa 1 dòng', diffUn.slice(0, 200));
  check(diffUn.includes('[4, "USB-C Hub"]') && diffUn.includes('[1, "Noise-Cancelling Headphones"]'), 'Liệt kê chính xác dòng thiếu và dòng thừa');

  console.log('\n[9] Tab Lược đồ');
  await evaluate("document.querySelector('.tab[data-tab=\"schema\"]').click()");
  check(await evaluate("document.querySelectorAll('.schema-card').length") === 7, 'Có 7 bảng trong lược đồ');
  await evaluate("document.querySelector('.schema-card').open = true");
  const schemaInfo = await evaluate("({cols: document.querySelectorAll('.schema-card[open] .schema-cols tr').length, rows: document.querySelectorAll('.schema-card[open] .data-table tbody tr').length})");
  check(schemaInfo.cols === 8 && schemaInfo.rows === 5, 'Bảng customers: 8 cột, 5 dòng mẫu', schemaInfo);
  await shot('04-schema');

  console.log('\n[9b] Bài giảng: mở từ gợi ý chỗ lệch, chạy ví dụ, quay lại bài tập');
  check(await evaluate("document.querySelectorAll('#resultDiff .reading-link').length") >= 1, 'Gợi ý chỗ lệch có link "Đọc lại bài giảng"');
  await evaluate("document.querySelector('#resultDiff .reading-link').click()");
  await waitFor("!document.getElementById('lectureView').classList.contains('hidden') && document.getElementById('lectureTitle').textContent.length > 0");
  check(await evaluate("document.getElementById('lectureTitle').textContent") === 'JOIN & tổng hợp trên nhiều bảng', 'Mở đúng bài giảng cấp 2');
  check(await evaluate("document.querySelectorAll('#lectureContent .lecture-section').length") === 5, 'Bài giảng cấp 2 có 5 mục');
  check(await evaluate("document.querySelector('.lecture-sec.active') && document.querySelector('.lecture-sec.active').dataset.section === 'l2-antijoin'"), 'Mục đang đọc được đánh dấu trong sidebar');
  check(await evaluate("!!document.getElementById('sec-l2-antijoin') && document.getElementById('sec-l2-antijoin').textContent.includes('Anti-join')"), 'Hiển thị đúng mục Anti-join');
  check(await evaluate("document.querySelectorAll('#lectureContent .lesson-code .tok-kw').length") > 0, 'Ví dụ SQL trong bài giảng có syntax highlighting');
  check(await evaluate("document.querySelectorAll('.lecture-sec').length") === 29, 'Sidebar bài giảng liệt kê đủ 29 mục');
  check(await evaluate("document.querySelectorAll('#sec-l2-antijoin .ex-chip').length") === 2, 'Mục bài giảng gắn bài tập liên quan');
  check(await evaluate("document.querySelector('.tab[data-tab=\"lectures\"]').classList.contains('active')"), 'Tab Bài giảng được kích hoạt');
  check(await evaluate("document.getElementById('progressText').textContent") === '6 / 44 bài', 'Đọc bài giảng không làm thay đổi tiến độ');

  await evaluate("document.getElementById('lectureBackBtn').click()");
  await waitFor("!document.getElementById('exerciseView').classList.contains('hidden')");
  check(await evaluate("document.getElementById('exTitle').textContent") === 'Sản phẩm chưa từng bán được', 'Nút ← quay lại đúng bài tập đang làm');

  await evaluate("document.getElementById('lessonBtn').click()");
  await waitFor("!document.getElementById('lectureView').classList.contains('hidden')");
  check(await evaluate("document.getElementById('lectureTitle').textContent") === 'JOIN & tổng hợp trên nhiều bảng', 'Nút 📖 Bài giảng mở bài giảng liên quan của bài');

  await evaluate("document.querySelector('#sec-l2-antijoin .lesson-run').click()");
  await waitFor("!document.getElementById('sandboxView').classList.contains('hidden') && !document.getElementById('sandboxResultBox').classList.contains('hidden')");
  check(await evaluate("document.getElementById('sandboxStatus').classList.contains('info') && document.querySelectorAll('#sandboxTable tbody tr').length > 0"), 'Ví dụ trong bài giảng chạy được trong Sandbox');
  check(await evaluate("document.getElementById('sandboxEditor').value.includes('LEFT JOIN orders')"), 'Sandbox nhận đúng SQL ví dụ');
  check(await evaluate("document.querySelectorAll('#sandboxHighlight .tok-kw').length") > 0, 'Highlight hoạt động với ví dụ trong sandbox');

  await evaluate("document.querySelector('.tab[data-tab=\"lectures\"]').click()");
  await waitFor("!document.getElementById('lectureView').classList.contains('hidden')");
  await evaluate("document.querySelector('#sec-l2-antijoin .ex-chip').click()");
  await waitFor("!document.getElementById('exerciseView').classList.contains('hidden')");
  check(await evaluate("document.getElementById('exTitle').textContent") === 'Khách hàng chưa từng đặt hàng', 'Chip bài tập liên quan mở đúng bài');
  check(await evaluate("document.querySelectorAll('#exReading .reading-link').length") >= 1, 'Bài tập hiển thị link bài giảng liên quan');

  await evaluate("document.querySelector('.ex-item[data-id=\"l2-9\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent.includes('chưa từng bán')");

  console.log('\n[10] Sandbox');
  await evaluate("document.querySelector('.tab[data-tab=\"sandbox\"]').click()");
  check(await evaluate("!document.getElementById('sandboxView').classList.contains('hidden') && document.getElementById('exerciseView').classList.contains('hidden')"), 'Chuyển sang view Sandbox');
  await evaluate(`(() => {
    const t = document.getElementById('sandboxEditor');
    t.value = "SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('sandboxRunBtn').click();
  })()`);
  await waitFor("!document.getElementById('sandboxResultBox').classList.contains('hidden')");
  check(await evaluate("document.getElementById('sandboxStatus').classList.contains('info')"), 'Sandbox chạy thành công');
  check(await evaluate("document.querySelectorAll('#sandboxTable tbody tr').length") === 4, 'Sandbox trả về 4 nhóm status');
  check(await evaluate("Array.from(document.querySelectorAll('#sandboxHighlight .tok-kw')).some(e => e.textContent === 'SELECT')"), 'Sandbox cũng có syntax highlighting');
  // nhiều câu lệnh + thao tác phá dữ liệu không ảnh hưởng dữ liệu gốc
  await evaluate(`(() => {
    const t = document.getElementById('sandboxEditor');
    t.value = "DELETE FROM customers; SELECT COUNT(*) AS n FROM customers;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('sandboxRunBtn').click();
  })()`);
  await waitFor("document.querySelector('#sandboxTable tbody td') && document.querySelector('#sandboxTable tbody td').textContent === '0'");
  check(true, 'DELETE trong sandbox chỉ tác động bản sao tạm');
  await evaluate("document.getElementById('sandboxRunBtn').click()");
  await sleep(100);
  const sandboxAgain = await evaluate("(document.querySelector('#sandboxTable tbody td') || {}).textContent || ''");
  check(sandboxAgain === '0', 'Chạy lại vẫn bắt đầu từ snapshot gốc (0 sau khi DELETE trong cùng lô)');
  await evaluate(`(() => {
    const t = document.getElementById('sandboxEditor');
    t.value = "SELECT COUNT(*) AS n FROM customers;";
    t.dispatchEvent(new Event('input'));
    document.getElementById('sandboxRunBtn').click();
  })()`);
  await waitFor("document.querySelector('#sandboxTable tbody td').textContent === '12'");
  check(true, 'Dữ liệu gốc còn nguyên 12 customers');
  // snippet
  await evaluate("document.querySelector('.snippet-btn').click()");
  check(await evaluate("document.getElementById('sandboxEditor').value.includes('table_name')"), 'Snippet mẫu điền vào sandbox editor');
  await shot('05-sandbox');

  console.log('\n[11] Ghi nhớ tiến độ + nháp qua reload');
  await evaluate("document.querySelector('.tab[data-tab=\"exercises\"]').click()");
  await evaluate("document.querySelector('.ex-item[data-id=\"l1-3\"]').click()");
  await waitFor("document.getElementById('exTitle').textContent === 'Đơn hàng tháng 1/2024'");
  await evaluate(`(() => {
    const t = document.getElementById('sqlEditor');
    t.value = "SELECT order_id FROM orders -- nháp của tôi";
    t.dispatchEvent(new Event('input'));
  })()`);
  await sleep(450);
  await send('Page.navigate', { url: APP_URL });
  await waitFor("document.querySelectorAll('.ex-item').length === 44 && document.getElementById('loading').classList.contains('hidden')");
  check(await evaluate("document.getElementById('exTitle').textContent") === 'Đơn hàng tháng 1/2024', 'Mở lại đúng bài đang làm');
  check(await evaluate("document.getElementById('progressText').textContent") === '6 / 44 bài', 'Tiến độ được lưu sau reload');
  check(await evaluate("document.getElementById('sqlEditor').value.includes('nháp của tôi')"), 'Bản nháp editor được khôi phục');
  check(await evaluate("document.querySelectorAll('.ex-item.done').length") === 6, 'Sidebar vẫn đánh dấu 6 bài đã xong');

  console.log('\n[12] Xoá tiến độ');
  await evaluate("window.confirm = () => true; document.getElementById('resetProgressBtn').click()");
  check(await evaluate("document.getElementById('progressText').textContent") === '0 / 44 bài', 'Xoá tiến độ về 0/44');
  check(await evaluate("document.querySelectorAll('.ex-item.done').length") === 0, 'Bỏ đánh dấu hoàn thành trên sidebar');

  console.log('\n[12b] Giao diện mobile 390px');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: APP_URL });
  await waitFor("document.querySelectorAll('.ex-item').length === 44 && document.getElementById('exTitle').textContent.length > 0");
  await sleep(200);
  check(await evaluate('window.innerWidth') === 390, 'Viewport mobile 390px');
  check(await evaluate('document.documentElement.scrollWidth <= 392'), 'Không tràn ngang ở màn hình 390px', await evaluate('document.documentElement.scrollWidth'));
  check(await evaluate("getComputedStyle(document.querySelector('.sidebar')).position === 'static'"), 'Sidebar chuyển sang bố cục mobile');
  {
    const shotRes = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, '08-mobile.png'), Buffer.from(shotRes.data, 'base64'));
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  console.log('\n[13] Kiểm tra lỗi console');
  check(consoleErrors.length === 0, 'Không có lỗi JS nào trong console', consoleErrors.slice(0, 5));

  console.log('\n==== KẾT QUẢ: ' + passed + ' pass, ' + failed + ' fail ====');
  ws.close();
  chrome.kill('SIGTERM');
  if (failed > 0) process.exit(1);
}

main().catch((e) => { console.error('E2E CRASH:', e); process.exit(1); });
