/*
 * Script kiểm chứng dữ liệu + lời giải + logic so khớp.
 * Chạy: node test/verify.js  (từ thư mục SQL-Practice)
 */
const fs = require('fs');
const path = require('path');
const initSqlJs = require('../vendor/sql-wasm.js');
const DATA = require('../data.js');
const CORE = require('../core.js');

async function main() {
  const wasmBinary = fs.readFileSync(path.join(__dirname, '../vendor/sql-wasm.wasm'));
  const SQL = await initSqlJs({ wasmBinary });
  const snapshot = CORE.createSnapshot(SQL, DATA);

  console.log('=== Bảng & số dòng ===');
  for (const t of DATA.TABLES) {
    const r = CORE.runQuery(SQL, snapshot, 'SELECT COUNT(*) AS n FROM ' + t.name);
    console.log(' -', t.name.padEnd(12), String(r.rows[0][0]).padStart(3), 'dòng |', t.desc);
  }

  console.log('\n=== Kiểm tra lời giải ===');
  let errors = 0;
  const expected = {};
  for (const ex of DATA.EXERCISES) {
    try {
      if (ex.pipeline) {
        // Bài pipeline: chấm state bảng, đáp án là state sau khi chạy lặp
        const state = CORE.runPipeline(SQL, snapshot, ex.pipeline, ex.solution);
        expected[ex.id] = state;
        const names = Object.keys(state);
        if (!names.length) { console.log(' ✗', ex.id, 'không có bảng để kiểm tra'); errors++; }
        continue;
      }
      const res = CORE.runQuery(SQL, snapshot, ex.solution);
      expected[ex.id] = res;
      if (!res.columns.length) {
        console.log(' ✗', ex.id, 'không có cột kết quả');
        errors++;
      }
    } catch (e) {
      console.log(' ✗', ex.id, 'LỖI:', e.message);
      errors++;
    }
  }
  console.log('Tổng số bài:', DATA.EXERCISES.length, '| lỗi:', errors);

  console.log('\n=== Kết quả mong đợi của từng bài ===');
  for (const ex of DATA.EXERCISES) {
    const res = expected[ex.id];
    if (!res) continue;
    if (ex.pipeline) {
      for (const name of Object.keys(res)) {
        const st = res[name];
        console.log(`\n[${ex.id}] ${ex.title}  → bảng ${name} (${st.rows.length} dòng)`);
        console.log('  cols:', st.columns.join(', '));
        console.log('       ', st.rows.map(r => JSON.stringify(r)).join('\n        '));
      }
      continue;
    }
    console.log(`\n[${ex.id}] ${ex.title}  (${res.rows.length} dòng, ordered=${ex.ordered})`);
    console.log('  cols:', res.columns.join(', '));
    const show = res.rows.slice(0, 8).map(r => JSON.stringify(r)).join('\n        ');
    console.log('       ', show + (res.rows.length > 8 ? `\n        ... +${res.rows.length - 8} dòng` : ''));
  }

  console.log('\n=== Kiểm tra bài giảng (lectures) ===');
  let lectureErrors = 0;
  let codeBlocks = 0;
  const sectionIds = new Set();
  for (const lec of DATA.LECTURES) {
    for (const sec of lec.sections) {
      sectionIds.add(sec.id);
      if (!sec.title || !sec.blocks.length) {
        console.log(' ✗ section thiếu nội dung:', sec.id);
        lectureErrors++;
      }
      for (const b of sec.blocks) {
        if (b.t === 'code') {
          codeBlocks++;
          try {
            const res = CORE.runQuery(SQL, snapshot, b.sql);
            if (!res.columns.length) {
              console.log(' ✗ ví dụ không trả về cột nào:', sec.id);
              lectureErrors++;
            }
          } catch (e) {
            console.log(' ✗ LỖI SQL ví dụ bài giảng', sec.id, ':', e.message);
            lectureErrors++;
          }
        }
      }
    }
  }
  for (const ex of DATA.EXERCISES) {
    const refs = DATA.READING[ex.id];
    if (!refs || !refs.length) {
      console.log(' ✗ thiếu READING cho bài', ex.id);
      lectureErrors++;
      continue;
    }
    for (const sid of refs) {
      if (!sectionIds.has(sid)) {
        console.log(' ✗ READING trỏ tới mục không tồn tại:', ex.id, '->', sid);
        lectureErrors++;
      }
    }
  }
  console.log(' -', DATA.LECTURES.length, 'bài giảng,', sectionIds.size, 'mục,',
    codeBlocks, 'ví dụ SQL | lỗi:', lectureErrors);

  console.log('\n=== Kiểm tra logic so khớp ===');
  let cmpErrors = 0;
  function assert(cond, msg) {
    if (!cond) { console.log(' ✗ FAIL:', msg); cmpErrors++; }
  }
  for (const ex of DATA.EXERCISES) {
    const exp = expected[ex.id];
    if (!exp) continue;

    if (ex.pipeline) {
      // Bài pipeline: so state bảng. Đáp án tự khớp chính nó; thêm 1 dòng -> phải fail.
      const again = CORE.runPipeline(SQL, snapshot, ex.pipeline, ex.solution);
      assert(Object.keys(exp).every(k => CORE.compareResults(exp[k], again[k], ex.ordered).equal),
        ex.id + ' pipeline solution != expected');
      // script ngây thơ (không xoá trước) phải bị chấm sai -> xác nhận chấm state hoạt động
      const naive = 'INSERT INTO daily_revenue (revenue_date, total_amount)\n' +
        'SELECT order_date, SUM(amount) FROM raw_orders GROUP BY order_date;';
      const naiveState = CORE.runPipeline(SQL, snapshot, ex.pipeline, naive);
      const detected = Object.keys(exp).some(k => !CORE.compareResults(exp[k], naiveState[k], ex.ordered).equal);
      assert(detected, ex.id + ' pipeline chưa phát hiện được script không idempotent');
      continue;
    }

    // tự so với chính mình -> đúng
    assert(CORE.compareResults(exp, CORE.runQuery(SQL, snapshot, ex.solution), ex.ordered).equal,
      ex.id + ' solution != expected');
    // thừa 1 cột -> sai
    const extraCol = {
      columns: exp.columns.concat(['extra']),
      rows: exp.rows.map(r => r.concat([1]))
    };
    assert(!CORE.compareResults(exp, extraCol, ex.ordered).equal, ex.id + ' extra col should fail');
    // thiếu dòng -> sai (nếu có dòng)
    if (exp.rows.length > 0) {
      const fewer = { columns: exp.columns, rows: exp.rows.slice(0, -1) };
      assert(!CORE.compareResults(exp, fewer, ex.ordered).equal, ex.id + ' fewer rows should fail');
      // đảo thứ tự: ordered phải fail, unordered phải pass
      if (exp.rows.length > 1) {
        const reversed = { columns: exp.columns, rows: exp.rows.slice().reverse() };
        const sameAfterReverse = JSON.stringify(reversed.rows.map(r => r.join('|'))) === JSON.stringify(exp.rows.map(r => r.join('|')));
        if (!sameAfterReverse) {
          const r = CORE.compareResults(exp, reversed, ex.ordered);
          if (ex.ordered) assert(!r.equal, ex.id + ' reversed should fail when ordered');
          else assert(r.equal, ex.id + ' reversed should pass when unordered');
        }
      }
    }
  }
  // test các reason/diff mới của compareResults (gợi ý chỗ lệch)
  {
    const base = { columns: ['a', 'b'], rows: [[1, 'x'], [2, 'y'], [3, 'z']] };
    const rev = { columns: ['a', 'b'], rows: [[3, 'z'], [2, 'y'], [1, 'x']] };
    const rOrder = CORE.compareResults(base, rev, true);
    assert(!rOrder.equal && rOrder.reason === 'order', 'reversed content -> reason order, got ' + rOrder.reason);
    assert(rOrder.details.row === 0 && rOrder.details.expectedRow[0] === 1 && rOrder.details.actualRow[0] === 3,
      'order details carry expected/actual rows', rOrder.details);
    assert(CORE.compareResults(base, rev, false).equal, 'reversed passes when unordered');

    const missing = { columns: ['a', 'b'], rows: [[1, 'x'], [3, 'z']] };
    const rMissU = CORE.compareResults(base, missing, false);
    assert(!rMissU.equal && rMissU.reason === 'rows', 'unordered missing row -> rows');
    assert(rMissU.details.missing.length === 1 && rMissU.details.missing[0][0] === 2 && rMissU.details.extra.length === 0,
      'missing row listed', rMissU.details);
    const rMissO = CORE.compareResults(base, missing, true);
    assert(rMissO.reason === 'rowcount' && rMissO.details.missing.length === 1 && rMissO.details.missing[0][0] === 2,
      'ordered missing row -> rowcount + missing list', rMissO.details);

    const withExtra = { columns: ['a', 'b'], rows: [[1, 'x'], [2, 'y'], [3, 'z'], [4, 'w']] };
    const rExtra = CORE.compareResults(base, withExtra, true);
    assert(!rExtra.equal && rExtra.reason === 'rowcount' && rExtra.details.extra.length === 1 && rExtra.details.extra[0][0] === 4,
      'ordered extra row -> rowcount + extra list', rExtra.details);

    const wrongVal = { columns: ['a', 'b'], rows: [[1, 'x'], [2, 'YY'], [3, 'z']] };
    const rVal = CORE.compareResults(base, wrongVal, true);
    assert(!rVal.equal && rVal.reason === 'value' && rVal.details.row === 1 && rVal.details.col === 1,
      'value mismatch keeps row/col', rVal.details);
    assert(rVal.details.missing.length === 1 && rVal.details.extra.length === 1,
      'value mismatch includes missing/extra', rVal.details);
  }

  // test số thực gần đúng & numeric string
  assert(CORE.cellsEqual(189.9905, 189.990500001), 'float tolerance');
  assert(CORE.cellsEqual(67, '67.00'), 'numeric string vs number');
  assert(!CORE.cellsEqual(null, 0), 'null != 0');
  assert(!CORE.cellsEqual(null, ''), 'null != empty string');
  assert(CORE.cellsEqual('An', 'An'), 'string equal');
  assert(!CORE.cellsEqual('An', 'an'), 'string case-sensitive');
  // test query sai cú pháp ném lỗi
  let threw = false;
  try { CORE.runQuery(SQL, snapshot, 'SELEC 1'); } catch (e) { threw = true; }
  assert(threw, 'syntax error should throw');
  // query phá hoại dữ liệu không ảnh hưởng snapshot
  CORE.runQuery(SQL, snapshot, 'DELETE FROM customers;');
  const after = CORE.runQuery(SQL, snapshot, 'SELECT COUNT(*) FROM customers');
  assert(after.rows[0][0] === 12, 'snapshot should be immutable, got ' + after.rows[0][0]);

  console.log('\nKết quả logic so khớp:', cmpErrors === 0 ? 'OK' : (cmpErrors + ' lỗi'));
  if (errors || cmpErrors || lectureErrors) process.exit(1);
  console.log('\nALL CHECKS PASSED');
}

main().catch(e => { console.error(e); process.exit(1); });
