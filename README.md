# SQL Practice Lab — Luyện SQL cho Data Engineer

🔗 **Mở online:** https://lnthe54.github.io/sql-practice-lab/

Trang web tĩnh luyện SQL ngay trong trình duyệt (SQLite qua WebAssembly). Chạy hoàn toàn offline: không cần cài đặt, không cần server, không cần mạng — chỉ mở `index.html`.

## Tính năng

- **41 bài tập SQL** tiếng Việt, 4 cấp độ:
  1. Nền tảng — SELECT, WHERE, GROUP BY, hàm tổng hợp, ngày tháng
  2. JOIN & Tổng hợp — INNER/LEFT JOIN, anti-join, HAVING, doanh thu
  3. Subquery, CTE & Set ops — CTE, EXISTS, INTERSECT/EXCEPT, CASE/pivot
  4. Window Functions & DE Patterns — RANK, LAG, running total, dedup log, gaps & islands, recursive CTE
- **Chạy SQL thật** trên dataset 7 bảng (~180 dòng: customers, products, orders, order_items, payments, employees, user_events), chấm đúng/sai theo đáp án.
- **Gợi ý chỗ lệch** chi tiết khi làm sai: nhận diện chỉ sai thứ tự, liệt kê dòng thiếu/dòng thừa, nêu giá trị lệch và gợi ý nguyên nhân thường gặp.
- **4 bài giảng lý thuyết (24 mục)** kèm ví dụ SQL chạy được ngay trong Sandbox; mỗi bài tập gắn link tới mục lý thuyết liên quan, làm sai có link "Đọc lại bài giảng".
- Syntax highlighting, nút Gợi ý / Xem lời giải, bảng kết quả mong đợi, lưu tiến độ và bản nháp (localStorage).
- Tab **Lược đồ** (xem cột + dữ liệu mẫu) và **Sandbox** (chạy SQL tự do, dữ liệu gốc bất biến).

## Chạy tại máy

Mở trực tiếp file `index.html` bằng trình duyệt (double-click). Không cần bước build.

## Chạy kiểm thử

```bash
node test/verify.js   # kiểm tra dữ liệu, 41 lời giải, ví dụ bài giảng, logic so khớp
node test/e2e.js      # E2E headless Chrome (cần Google Chrome), 90 check
```

## Cấu trúc thư mục

- `index.html`, `style.css` — giao diện
- `app.js` — điều khiển UI (editor, chấm bài, bài giảng, sandbox)
- `core.js` — chạy truy vấn trên snapshot, so khớp kết quả
- `data.js` — schema, dữ liệu mẫu, 41 bài tập, bài giảng, mapping bài đọc
- `vendor/` — sql.js (SQLite WASM); wasm được nhúng base64 (`wasm-b64.js`) để chạy qua `file://` không cần fetch
- `test/` — script kiểm thử

## Triển khai

Đây là site tĩnh — có thể deploy lên GitHub Pages, Vercel, Netlify, Cloudflare Pages… mà không cần cấu hình gì thêm.
