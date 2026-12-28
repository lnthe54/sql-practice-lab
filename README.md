# SQL Practice Lab — Luyện SQL cho Data Engineer

🔗 **Mở online:** https://lnthe54.github.io/sql-practice-lab/

Trang web tĩnh luyện SQL ngay trong trình duyệt (SQLite qua WebAssembly). Chạy hoàn toàn offline: không cần cài đặt, không cần server, không cần mạng — chỉ mở `index.html`.

> Deploy tự động lên GitHub Pages qua GitHub Actions mỗi khi push lên `main` (xem mục [Triển khai](#triển-khai)).

## Tính năng

- **44 bài tập SQL** tiếng Việt, 5 cấp độ:
  1. Nền tảng — SELECT, WHERE, GROUP BY, hàm tổng hợp, ngày tháng
  2. JOIN & Tổng hợp — INNER/LEFT JOIN, anti-join, HAVING, doanh thu
  3. Subquery, CTE & Set ops — CTE, EXISTS, INTERSECT/EXCEPT, CASE/pivot
  4. Window Functions & DE Patterns — RANK, LAG, running total, dedup log, gaps & islands, recursive CTE
  5. **Pipeline Lab** — idempotency, incremental load, late-arriving data. Dữ liệu thay đổi qua nhiều lượt chạy, chấm theo state bảng đích thay vì result set.
- **Chạy SQL thật** trên dataset 7 bảng (~180 dòng: customers, products, orders, order_items, payments, employees, user_events), chấm đúng/sai theo đáp án.
- **Gợi ý chỗ lệch** chi tiết khi làm sai: nhận diện chỉ sai thứ tự, liệt kê dòng thiếu/dòng thừa, nêu giá trị lệch và gợi ý nguyên nhân thường gặp.
- **4 bài giảng lý thuyết (29 mục, 35 ví dụ SQL)** kèm ví dụ chạy được ngay trong Sandbox; mỗi bài tập gắn link tới mục lý thuyết liên quan, làm sai có link "Đọc lại bài giảng". Lộ trình từ số 0: mục nhập môn (bảng/cột/dòng, khóa chính–ngoại, cách đọc Lược đồ) → khung mẫu câu SELECT & comment → **"Đọc lỗi và tự sửa truy vấn"** → toàn bộ JOIN/CTE/window → **cheatsheet tra cứu** → **"Học kỹ gì để sẵn sàng cho role Data Engineer"**. Các mục có callout **Ghi chú nghề · Data Engineer** riêng, tách khỏi kiến thức SQL thuần.
- Syntax highlighting, nút Gợi ý / Xem lời giải, bảng kết quả mong đợi, lưu tiến độ và bản nháp (localStorage).
- Tab **Lược đồ** (xem cột + dữ liệu mẫu, kèm mô tả ý nghĩa và các giá trị hợp lệ của từng cột) và **Sandbox** (chạy SQL tự do, dữ liệu gốc bất biến).
- **Trang hướng dẫn bắt đầu** hiện tự động ở lần truy cập đầu: 3 bước từ đọc mục nhập môn → xem Lược đồ → làm bài 01. Mở lại bất cứ lúc nào bằng nút "Xem lại hướng dẫn bắt đầu" ở sidebar.

## Chạy tại máy

Mở trực tiếp file `index.html` bằng trình duyệt (double-click). Không cần bước build, không cần `npm install`.

### Điều kiện tiên quyết (chỉ cho việc chạy test)

- **Node.js >= 18** (xem `engines` trong `package.json`; đã kiểm tra trên Node v25)
- **Google Chrome** — chỉ cần cho test E2E, vì script điều khiển Chrome headless qua DevTools Protocol
- Không có dependency npm nào phải cài — sql.js đã nằm sẵn trong `vendor/`

### Phím tắt

| Phím | Tác dụng |
| --- | --- |
| `Ctrl + Enter` / `⌘ + Enter` | Chạy truy vấn (ở cả tab Bài tập và Sandbox) |
| `Tab` | Chèn 2 dấu cách vào editor |

### Dữ liệu được lưu ở đâu

Tiến độ, bản nháp và cờ `visited` (đã xem trang hướng dẫn lần đầu chưa) lưu trong **localStorage** của trình duyệt với tiền tố `sqlpractice:`. Xoá dữ liệu trang web trong trình duyệt, hoặc bấm **"Xoá tiến độ đã làm"** ở cuối sidebar để reset. Không có dữ liệu nào gửi lên server.

## Chạy kiểm thử

```bash
npm run verify   # = node test/verify.js
npm run e2e      # = node test/e2e.js
npm test         # chạy cả hai
```

- `verify` — kiểm tra schema/seed, cả 44 lời giải chạy đúng trên dataset, mọi ví dụ SQL trong bài giảng chạy được, và logic so khớp kết quả. Không cần Chrome.
- `e2e` — mở `index.html` qua `file://` trong Chrome headless, điều khiển bằng DevTools Protocol, 103 check (hướng dẫn bắt đầu, Pipeline Lab, khởi động app, chấm đúng/sai, gợi ý chỗ lệch, syntax highlight, bài giảng, sandbox, tiến độ). Chụp màn hình vào `/tmp/sqlp-shots`.

> `test/e2e.js` hardcode đường dẫn Chrome macOS tại `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Trên Linux/Windows phải sửa biến `CHROME` ở đầu file (`test/e2e.js:14`).

## Cấu trúc thư mục

- `index.html`, `style.css` — giao diện
- `app.js` — điều khiển UI (editor, chấm bài, bài giảng, sandbox)
- `core.js` — chạy truy vấn trên snapshot, so khớp kết quả
- `data.js` — toàn bộ nội dung: `SCHEMA_SQL`, `SEED_SQL`, `TABLES`, `LEVELS`, `EXERCISES` (44 bài), `LECTURES` (4 bài giảng), `READING` (map bài tập → mục lý thuyết), `SANDBOX_SNIPPETS`
- `vendor/` — sql.js (SQLite WASM); wasm được nhúng base64 (`wasm-b64.js`) để chạy qua `file://` không cần fetch
- `test/` — script kiểm thử
- `LICENSE` — MIT

## Dataset

7 bảng, tổng **180 dòng**. Vài đặc điểm dữ liệu là "bẫy" cố ý để luyện:

| Bảng | Dòng | Điểm đáng chú ý |
| --- | --- | --- |
| `customers` | 12 | Có 1 khách với `city = NULL` |
| `products` | 14 | — |
| `orders` | 38 | Có 1 đơn guest với `customer_id = NULL` |
| `order_items` | 52 | Có `discount`, doanh thu = `quantity * unit_price * (1 - discount/100.0)` |
| `payments` | 31 | Có 1 đơn trả nhiều lần (nhiều dòng `payments` cùng `order_id`) |
| `employees` | 10 | Có phân cấp quản lý qua `manager_id` (dùng cho recursive CTE) |
| `user_events` | 23 | Có 3 bản ghi trùng hoàn toàn (dùng cho bài dedup) |

Mỗi lần chạy hoặc chấm bài, truy vấn chạy trên một **bản sao** DB tạo từ snapshot — dữ liệu gốc không bao giờ bị thay đổi, kể cả khi gõ `UPDATE`/`DELETE` trong Sandbox.

## Pipeline Lab (cấp 5)

Bốn cấp đầu luyện SQL trên dữ liệu **bất biến**: mỗi lần chạy đều xuất phát từ cùng một snapshot. Cấp 5 mô phỏng điều mà công việc Data Engineer thực sự gặp — **dữ liệu thay đổi giữa các lần pipeline chạy**:

| Bài | Dạy |
| --- | --- |
| `l5-1` | **Idempotency** — script được chạy 2 lần, bảng đích vẫn phải đúng như chạy 1 lần |
| `l5-2` | **Late-arriving data** — đơn hàng về muộn thuộc ngày đã nạp; chiến lược incremental ngây thơ sẽ bỏ sót |

Khác biệt cốt lõi so với bài thường:

```js
// bài thường: chấm result set
{ solution: 'SELECT ...;' }

// bài pipeline: chấm STATE của bảng đích
{
  pipeline: {
    setup:       'CREATE TABLE ...; INSERT ...;',  // dựng dữ liệu ban đầu
    repeat:      2,                                  // script người học chạy bao nhiêu lượt
    between:     'INSERT INTO raw_orders VALUES ...;', // chèn giữa các lượt (late-arriving)
    checkTables: ['daily_revenue']                   // bảng cần so state
  },
  solution: 'DELETE FROM daily_revenue; INSERT ...;'
}
```

Cơ chế: `Core.runPipeline()` mở **một** DB sống, chạy `setup` một lần, rồi lặp script của người học `repeat` lần (giữa các lượt chạy `between` nếu có), sau đó đọc state các bảng trong `checkTables` và so với đáp án. Nhiều cách viết đúng đều được điểm — miễn state khớp.

Vì sao không mở rộng thành "lab động" cho cả 44 bài: 42 bài đầu cố ý dùng dữ liệu bất biến để người học tập trung vào **ngữ nghĩa câu SQL**. Trộn lẫn hai mô hình sẽ khiến việc chấm bài khó hiểu và phá logic chấm hiện tại.

## Thêm bài tập mới

Thêm bài không chỉ là thêm một object — có 4 chỗ phải sửa, và 1 chỗ test sẽ báo đỏ nếu quên:

1. **`data.js` → `EXERCISES`** — thêm object vào đúng cấp độ, với các khoá bắt buộc:

   ```js
   {
     id: 'l4-12',                    // duy nhất, theo mẫu l<level>-<số>
     level: 4,                       // 1..4, khớp với LEVELS
     title: '...',
     topics: ['WINDOW', 'RANK'],     // hiện badge trong UI
     ordered: true,                  // true = đề yêu cầu thứ tự dòng
     description: `<p>...</p>`,      // HTML, dùng <b>, <code>, class="req", class="note"
                                     // luôn kèm 1 dòng <p class="note"><b>Bảng dùng:</b> <code>tên_bảng</code></p>
     hint: '...',                    // HTML
     solution: `SELECT ...;`         // phải chạy được và cho kết quả đúng
   }
   ```

2. **`data.js` → `READING`** — thêm khoá `'<id>': ['<section-id>', ...]` trỏ tới `sections` trong `LECTURES`. Mỗi bài tập hiện tại đều có khoá này; `test/verify.js` không bắt lỗi thiếu, nhưng thiếu thì mất link "Đọc lại bài giảng".

3. **`test/e2e.js`** — số `44` bị hardcode ở **14 chỗ** (đếm bài, tiến độ, tên check). Thêm bài là E2E fail cho tới khi cập nhật số mới. `test/verify.js` thì tự lặp theo `EXERCISES` nên không cần sửa.

4. **`README.md`** — cập nhật số bài trong mục Tính năng và Chạy kiểm thử.

Kiểm tra lại: `npm run verify` — script chạy lời giải của mọi bài và so với chính kết quả đó, đồng thời chạy mọi ví dụ SQL trong bài giảng.

## Thêm mục bài giảng mới

1. **`data.js` → `LECTURES[level].sections`** — thêm object `{ id, title, blocks }`. Block hợp lệ: `{t:'p',h}`, `{t:'code',sql}`, `{t:'tip',h}`, `{t:'warn',h}`, `{t:'list',items}`. Mọi `code` block được `test/verify.js` chạy thật nên phải hợp lệ và trả về ít nhất 1 cột.
2. **`data.js` → `READING`** — gắn `section-id` mới vào bài tập liên quan, nếu không mục sẽ không có link "Luyện tập" nào.
3. **`test/e2e.js`** — số mục (`29`) bị hardcode ở 1 chỗ (`Sidebar bài giảng liệt kê đủ N mục`). Nếu thêm/bớt mục thì phải sửa.
4. **`README.md`** — cập nhật số mục và số ví dụ SQL.

Số liệu thật lấy từ output `npm run verify`: dòng `- 4 bài giảng, N mục, M ví dụ SQL`.

## Ghi công

- **sql.js** — SQLite biên dịch sang WebAssembly, giấy phép MIT — https://github.com/sql-js/sql.js
- **SQLite** — public domain — https://sqlite.org/copyright.html

## Triển khai

Site được deploy tự động lên **GitHub Pages** bằng GitHub Actions workflow `pages-build-deployment` có sẵn của Pages:

- Nguồn: nhánh `main`, thư mục gốc repo (GitHub Pages "Deploy from a branch").
- Mỗi lần push lên `main`, workflow tự build và publish lại site — không cần bước build riêng, không cần cấu hình gì thêm.
- Trang online: https://lnthe54.github.io/sql-practice-lab/
- File `.nojekyll` tắt xử lý Jekyll để phục vụ nguyên trạng `vendor/` và các file tĩnh.
- Theo dõi các lần deploy tại tab **Actions** của repo.

Muốn deploy nơi khác (Vercel, Netlify, Cloudflare Pages…) chỉ cần trỏ tới thư mục gốc repo, không có build step.

## Giấy phép

Phát hành theo giấy phép **MIT** — xem file [`LICENSE`](LICENSE).

Bạn được tự do dùng, sửa, chia sẻ và dùng cho mục đích thương mại, miễn giữ nguyên dòng copyright và nội dung giấy phép. Phần ghi công thư viện bên thứ ba (sql.js, SQLite) nằm ở mục [Ghi công](#ghi-công).
