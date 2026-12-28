/*
 * SQL Practice Lab — dữ liệu mẫu + danh sách bài tập.
 * Toàn bộ chạy trên SQLite (sql.js) ngay trong trình duyệt.
 */
(function (root) {
  'use strict';

  /* ============================================================
   *  SCHEMA
   * ============================================================ */
  const SCHEMA_SQL = `
CREATE TABLE customers (
  customer_id   INTEGER PRIMARY KEY,
  first_name    TEXT    NOT NULL,
  last_name     TEXT    NOT NULL,
  email         TEXT    NOT NULL,
  city          TEXT,
  country       TEXT    NOT NULL,
  signup_date   TEXT    NOT NULL,
  is_active     INTEGER NOT NULL
);

CREATE TABLE products (
  product_id    INTEGER PRIMARY KEY,
  product_name  TEXT    NOT NULL,
  category      TEXT    NOT NULL,
  unit_price    REAL    NOT NULL,
  stock_qty     INTEGER NOT NULL,
  is_active     INTEGER NOT NULL
);

CREATE TABLE orders (
  order_id      INTEGER PRIMARY KEY,
  customer_id   INTEGER,
  order_date    TEXT    NOT NULL,
  status        TEXT    NOT NULL,
  shipping_fee  REAL
);

CREATE TABLE order_items (
  order_item_id INTEGER PRIMARY KEY,
  order_id      INTEGER NOT NULL,
  product_id    INTEGER NOT NULL,
  quantity      INTEGER NOT NULL,
  unit_price    REAL    NOT NULL,
  discount      REAL    NOT NULL
);

CREATE TABLE payments (
  payment_id    INTEGER PRIMARY KEY,
  order_id      INTEGER NOT NULL,
  payment_date  TEXT    NOT NULL,
  amount        REAL    NOT NULL,
  method        TEXT    NOT NULL,
  status        TEXT    NOT NULL
);

CREATE TABLE employees (
  employee_id   INTEGER PRIMARY KEY,
  first_name    TEXT    NOT NULL,
  last_name     TEXT    NOT NULL,
  manager_id    INTEGER,
  department    TEXT    NOT NULL,
  salary        INTEGER NOT NULL,
  hire_date     TEXT    NOT NULL
);

CREATE TABLE user_events (
  event_id      INTEGER PRIMARY KEY,
  user_id       INTEGER NOT NULL,
  event_type    TEXT    NOT NULL,
  event_time    TEXT    NOT NULL,
  page          TEXT    NOT NULL
);
`;

  /* ============================================================
   *  SEED DATA
   * ============================================================ */
  const SEED_SQL = `
INSERT INTO customers (customer_id, first_name, last_name, email, city, country, signup_date, is_active) VALUES
(1,  'An',   'Nguyen', 'an.nguyen@mail.com',   'Hanoi',       'Vietnam',  '2023-01-15', 1),
(2,  'Binh', 'Tran',   'binh.tran@mail.com',   'Ho Chi Minh', 'Vietnam',  '2023-02-20', 1),
(3,  'Chi',  'Le',     'chi.le@mail.com',      'Da Nang',     'Vietnam',  '2023-03-05', 1),
(4,  'Dung', 'Pham',   'dung.pham@mail.com',   NULL,          'Vietnam',  '2023-04-11', 1),
(5,  'Giang','Vo',     'giang.vo@mail.com',    'Hue',         'Vietnam',  '2023-05-02', 1),
(6,  'Hoa',  'Dang',   'hoa.dang@mail.com',    'Hanoi',       'Vietnam',  '2023-06-18', 0),
(7,  'Khanh','Bui',    'khanh.bui@mail.com',   'Ho Chi Minh', 'Vietnam',  '2023-07-25', 1),
(8,  'Linh', 'Do',     'linh.do@mail.com',     'Can Tho',     'Vietnam',  '2023-09-09', 1),
(9,  'Minh', 'Hoang',  'minh.hoang@mail.com',  'Hanoi',       'Vietnam',  '2023-10-30', 1),
(10, 'Nam',  'Ngo',    'nam.ngo@mail.com',     'Tokyo',       'Japan',    '2024-01-08', 1),
(11, 'Oanh', 'Ly',     'oanh.ly@mail.com',     'Osaka',       'Japan',    '2024-02-14', 1),
(12, 'Phuc', 'Mai',    'phuc.mai@mail.com',    'Bangkok',     'Thailand', '2024-03-22', 0);

INSERT INTO products (product_id, product_name, category, unit_price, stock_qty, is_active) VALUES
(1,  'Noise-Cancelling Headphones',   'Electronics', 199.99, 15,  1),
(2,  'Mechanical Keyboard',           'Electronics', 89.50,  8,   1),
(3,  '4K Monitor',                    'Electronics', 349.00, 5,   1),
(4,  'USB-C Hub',                     'Electronics', 45.00,  60,  0),
(5,  'Wireless Mouse',                'Electronics', 25.00,  120, 1),
(6,  'Cotton T-Shirt',                'Clothing',    15.00,  200, 1),
(7,  'Denim Jacket',                  'Clothing',    79.99,  12,  1),
(8,  'Running Shoes',                 'Clothing',    120.00, 0,   1),
(9,  'SQL Fundamentals (Book)',       'Books',       39.90,  45,  1),
(10, 'Data Engineering with Python',  'Books',       54.50,  30,  1),
(11, 'Clean Code',                    'Books',       42.00,  3,   1),
(12, 'Ceramic Coffee Mug',            'Home',        12.50,  80,  1),
(13, 'LED Desk Lamp',                 'Home',        34.99,  9,   1),
(14, 'Air Purifier',                  'Home',        249.00, 4,   1);

INSERT INTO orders (order_id, customer_id, order_date, status, shipping_fee) VALUES
(1001, 1,    '2023-08-05', 'completed', 4.99),
(1002, 2,    '2023-09-12', 'completed', 3.50),
(1003, 1,    '2023-10-01', 'returned',  4.99),
(1004, 3,    '2023-10-15', 'completed', 5.00),
(1005, 5,    '2023-11-03', 'completed', 2.99),
(1006, 4,    '2023-11-20', 'cancelled', 0.00),
(1007, 2,    '2023-12-02', 'completed', 3.50),
(1008, 7,    '2023-12-18', 'completed', 6.00),
(1009, 1,    '2024-01-06', 'completed', 4.99),
(1010, 8,    '2024-01-12', 'completed', 5.50),
(1011, 3,    '2024-01-18', 'completed', NULL),
(1012, 9,    '2024-01-25', 'pending',   4.00),
(1013, 2,    '2024-02-03', 'completed', 3.50),
(1014, 7,    '2024-02-10', 'completed', 6.00),
(1015, 10,   '2024-02-14', 'completed', 8.00),
(1016, 5,    '2024-02-21', 'cancelled', 2.99),
(1017, 1,    '2024-02-27', 'completed', 4.99),
(1018, 3,    '2024-03-04', 'completed', 5.00),
(1019, 8,    '2024-03-11', 'completed', 5.50),
(1020, 9,    '2024-03-19', 'completed', 4.00),
(1021, 11,   '2024-03-26', 'completed', 7.50),
(1022, 2,    '2024-03-30', 'returned',  3.50),
(1023, 1,    '2024-04-02', 'completed', 4.99),
(1024, 4,    '2024-04-09', 'completed', 0.00),
(1025, 7,    '2024-04-15', 'completed', 6.00),
(1026, 10,   '2024-04-22', 'completed', 8.00),
(1027, 5,    '2024-04-28', 'pending',   2.99),
(1028, 2,    '2024-05-05', 'completed', 3.50),
(1029, 8,    '2024-05-12', 'completed', 5.50),
(1030, 3,    '2024-05-19', 'completed', 5.00),
(1031, 9,    '2024-05-24', 'completed', 4.00),
(1032, 11,   '2024-05-30', 'cancelled', 7.50),
(1033, 1,    '2024-06-03', 'completed', 4.99),
(1034, 7,    '2024-06-10', 'completed', 6.00),
(1035, 10,   '2024-06-16', 'completed', 8.00),
(1036, 4,    '2024-06-21', 'completed', 0.00),
(1037, 5,    '2024-06-27', 'returned',  2.99),
(1038, NULL, '2024-06-29', 'completed', 5.00);

INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price, discount) VALUES
(1,  1001, 1,  1, 199.99, 0),
(2,  1001, 12, 2, 12.50,  0),
(3,  1002, 2,  1, 89.50,  0),
(4,  1002, 5,  2, 25.00,  0),
(5,  1003, 7,  1, 79.99,  10),
(6,  1004, 9,  1, 39.90,  0),
(7,  1004, 10, 1, 54.50,  0),
(8,  1005, 13, 1, 34.99,  0),
(9,  1006, 6,  3, 15.00,  0),
(10, 1007, 3,  1, 349.00, 10),
(11, 1008, 8,  1, 120.00, 0),
(12, 1009, 5,  1, 25.00,  0),
(13, 1009, 11, 1, 42.00,  0),
(14, 1010, 1,  1, 199.99, 5),
(15, 1011, 12, 4, 12.50,  0),
(16, 1011, 13, 1, 34.99,  0),
(17, 1012, 2,  1, 89.50,  0),
(18, 1013, 3,  1, 349.00, 0),
(19, 1013, 5,  1, 25.00,  0),
(20, 1014, 8,  1, 120.00, 10),
(21, 1014, 6,  2, 15.00,  0),
(22, 1015, 1,  1, 199.99, 0),
(23, 1016, 12, 2, 12.50,  0),
(24, 1017, 9,  1, 39.90,  0),
(25, 1017, 11, 1, 42.00,  0),
(26, 1018, 13, 2, 34.99,  0),
(27, 1019, 10, 1, 54.50,  0),
(28, 1019, 9,  1, 39.90,  0),
(29, 1020, 5,  2, 25.00,  0),
(30, 1020, 12, 1, 12.50,  0),
(31, 1021, 1,  1, 199.99, 10),
(32, 1022, 7,  1, 79.99,  0),
(33, 1023, 2,  1, 89.50,  0),
(34, 1023, 12, 1, 12.50,  0),
(35, 1024, 14, 1, 249.00, 15),
(36, 1025, 6,  3, 15.00,  0),
(37, 1026, 3,  1, 349.00, 5),
(38, 1027, 9,  1, 39.90,  0),
(39, 1028, 1,  1, 199.99, 0),
(40, 1028, 12, 1, 12.50,  0),
(41, 1029, 7,  1, 79.99,  0),
(42, 1030, 2,  1, 89.50,  0),
(43, 1030, 5,  1, 25.00,  0),
(44, 1031, 9,  1, 39.90,  0),
(45, 1031, 10, 1, 54.50,  0),
(46, 1032, 8,  1, 120.00, 0),
(47, 1033, 14, 1, 249.00, 0),
(48, 1034, 1,  1, 199.99, 0),
(49, 1035, 2,  1, 89.50,  0),
(50, 1036, 11, 2, 42.00,  0),
(51, 1037, 13, 1, 34.99,  0),
(52, 1038, 12, 2, 12.50,  0);

INSERT INTO payments (payment_id, order_id, payment_date, amount, method, status) VALUES
(1,  1001, '2023-08-05', 224.99, 'credit_card',   'success'),
(2,  1002, '2023-09-12', 139.50, 'ewallet',       'success'),
(3,  1004, '2023-10-15', 94.40,  'bank_transfer', 'success'),
(4,  1005, '2023-11-03', 34.99,  'cod',           'success'),
(5,  1007, '2023-12-02', 314.10, 'credit_card',   'success'),
(6,  1008, '2023-12-18', 120.00, 'ewallet',       'success'),
(7,  1009, '2024-01-06', 67.00,  'ewallet',       'success'),
(8,  1010, '2024-01-12', 189.99, 'credit_card',   'success'),
(9,  1011, '2024-01-18', 84.99,  'bank_transfer', 'success'),
(10, 1013, '2024-02-03', 374.00, 'credit_card',   'success'),
(11, 1014, '2024-02-10', 138.00, 'ewallet',       'success'),
(12, 1015, '2024-02-14', 199.99, 'bank_transfer', 'failed'),
(13, 1017, '2024-02-27', 81.90,  'cod',           'success'),
(14, 1018, '2024-03-04', 69.98,  'ewallet',       'success'),
(15, 1019, '2024-03-11', 94.40,  'credit_card',   'success'),
(16, 1020, '2024-03-19', 62.50,  'cod',           'success'),
(17, 1021, '2024-03-26', 179.99, 'credit_card',   'success'),
(18, 1023, '2024-04-02', 102.00, 'ewallet',       'success'),
(19, 1024, '2024-04-09', 211.65, 'bank_transfer', 'success'),
(20, 1025, '2024-04-15', 45.00,  'cod',           'success'),
(21, 1026, '2024-04-22', 165.78, 'ewallet',       'success'),
(22, 1026, '2024-04-22', 165.77, 'ewallet',       'success'),
(23, 1028, '2024-05-05', 212.49, 'credit_card',   'success'),
(24, 1029, '2024-05-12', 79.99,  'ewallet',       'success'),
(25, 1030, '2024-05-19', 114.50, 'bank_transfer', 'success'),
(26, 1031, '2024-05-24', 94.40,  'credit_card',   'success'),
(27, 1033, '2024-06-03', 249.00, 'bank_transfer', 'success'),
(28, 1034, '2024-06-10', 199.99, 'ewallet',       'success'),
(29, 1035, '2024-06-16', 89.50,  'credit_card',   'success'),
(30, 1036, '2024-06-21', 84.00,  'cod',           'success'),
(31, 1038, '2024-06-29', 25.00,  'ewallet',       'success');

INSERT INTO employees (employee_id, first_name, last_name, manager_id, department, salary, hire_date) VALUES
(1,  'Minh',  'Nguyen', NULL, 'Management',  5000, '2019-03-01'),
(2,  'Lan',   'Tran',   1,    'Engineering', 3500, '2020-06-15'),
(3,  'Tuan',  'Le',     1,    'Data',        3200, '2020-09-01'),
(4,  'Huong', 'Pham',   2,    'Engineering', 2800, '2021-01-10'),
(5,  'Duc',   'Vo',     3,    'Data',        2400, '2021-05-20'),
(6,  'Mai',   'Do',     3,    'Data',        2400, '2022-02-01'),
(7,  'Son',   'Bui',    2,    'Engineering', 2600, '2022-03-15'),
(8,  'Thao',  'Hoang',  3,    'Analytics',   2200, '2022-07-01'),
(9,  'Huy',   'Dang',   4,    'Engineering', 2100, '2023-04-03'),
(10, 'Nga',   'Ly',     3,    'Analytics',   1900, '2023-08-21');

INSERT INTO user_events (event_id, user_id, event_type, event_time, page) VALUES
(1,  101, 'login',     '2024-05-01 09:00:00', '/home'),
(2,  101, 'page_view', '2024-05-01 09:01:00', '/products'),
(3,  101, 'click',     '2024-05-01 09:02:00', '/products'),
(4,  101, 'login',     '2024-05-02 08:55:00', '/home'),
(5,  101, 'page_view', '2024-05-02 09:01:00', '/products'),
(6,  101, 'page_view', '2024-05-02 09:05:00', '/cart'),
(7,  101, 'page_view', '2024-05-02 09:01:00', '/products'),
(8,  101, 'login',     '2024-05-03 09:10:00', '/home'),
(9,  101, 'login',     '2024-05-05 09:00:00', '/home'),
(10, 101, 'page_view', '2024-05-05 09:03:00', '/checkout'),
(11, 102, 'login',     '2024-05-02 10:00:00', '/home'),
(12, 102, 'click',     '2024-05-03 10:00:00', '/cart'),
(13, 102, 'click',     '2024-05-03 10:00:00', '/cart'),
(14, 102, 'login',     '2024-05-03 10:05:00', '/home'),
(15, 101, 'login',     '2024-05-06 09:00:00', '/home'),
(16, 102, 'page_view', '2024-05-05 11:00:00', '/products'),
(17, 102, 'login',     '2024-05-07 10:00:00', '/home'),
(18, 103, 'login',     '2024-05-01 14:00:00', '/home'),
(19, 103, 'page_view', '2024-05-01 14:01:00', '/products'),
(20, 101, 'page_view', '2024-05-06 09:02:00', '/checkout'),
(21, 101, 'login',     '2024-05-05 09:00:00', '/home'),
(22, 101, 'login',     '2024-05-10 09:00:00', '/home'),
(23, 102, 'page_view', '2024-05-07 10:02:00', '/products');
`;

  /* ============================================================
   *  META DỮ LIỆU (dùng cho tab Lược đồ)
   * ============================================================ */
  const TABLES = [
    {
      name: 'customers',
      desc: 'Khách hàng (12 dòng)',
      columns: [
        ['customer_id', 'INTEGER', 'Khóa chính'],
        ['first_name', 'TEXT', 'Tên'],
        ['last_name', 'TEXT', 'Họ'],
        ['email', 'TEXT', 'Email'],
        ['city', 'TEXT', 'Thành phố (có thể NULL)'],
        ['country', 'TEXT', 'Vietnam / Japan / Thailand'],
        ['signup_date', 'TEXT', 'Ngày đăng ký (YYYY-MM-DD)'],
        ['is_active', 'INTEGER', '1 = đang hoạt động, 0 = ngừng']
      ]
    },
    {
      name: 'products',
      desc: 'Sản phẩm (14 dòng)',
      columns: [
        ['product_id', 'INTEGER', 'Khóa chính'],
        ['product_name', 'TEXT', 'Tên sản phẩm'],
        ['category', 'TEXT', 'Electronics / Clothing / Books / Home'],
        ['unit_price', 'REAL', 'Giá bán lẻ'],
        ['stock_qty', 'INTEGER', 'Số lượng tồn kho'],
        ['is_active', 'INTEGER', '1 = đang bán, 0 = ngừng bán']
      ]
    },
    {
      name: 'orders',
      desc: 'Đơn hàng (38 dòng, có 1 đơn guest customer_id NULL)',
      columns: [
        ['order_id', 'INTEGER', 'Khóa chính'],
        ['customer_id', 'INTEGER', 'FK → customers (có thể NULL = khách vãng lai)'],
        ['order_date', 'TEXT', 'Ngày đặt (YYYY-MM-DD)'],
        ['status', 'TEXT', 'completed (30) / pending (2) / cancelled (3) / returned (3)'],
        ['shipping_fee', 'REAL', 'Phí ship (có thể NULL)']
      ]
    },
    {
      name: 'order_items',
      desc: 'Chi tiết đơn hàng (52 dòng)',
      columns: [
        ['order_item_id', 'INTEGER', 'Khóa chính'],
        ['order_id', 'INTEGER', 'FK → orders'],
        ['product_id', 'INTEGER', 'FK → products'],
        ['quantity', 'INTEGER', 'Số lượng'],
        ['unit_price', 'REAL', 'Giá tại thời điểm bán'],
        ['discount', 'REAL', 'Giảm giá theo % — chỉ có 0, 5, 10, 15']
      ]
    },
    {
      name: 'payments',
      desc: 'Thanh toán (31 dòng, 1 đơn có thể trả nhiều lần)',
      columns: [
        ['payment_id', 'INTEGER', 'Khóa chính'],
        ['order_id', 'INTEGER', 'FK → orders'],
        ['payment_date', 'TEXT', 'Ngày thanh toán'],
        ['amount', 'REAL', 'Số tiền'],
        ['method', 'TEXT', 'credit_card / bank_transfer / ewallet / cod'],
        ['status', 'TEXT', 'success / failed']
      ]
    },
    {
      name: 'employees',
      desc: 'Nhân viên (10 dòng, có phân cấp quản lý)',
      columns: [
        ['employee_id', 'INTEGER', 'Khóa chính'],
        ['first_name', 'TEXT', 'Tên'],
        ['last_name', 'TEXT', 'Họ'],
        ['manager_id', 'INTEGER', 'FK → employees.employee_id (NULL = CEO)'],
        ['department', 'TEXT', 'Management / Engineering / Data / Analytics'],
        ['salary', 'INTEGER', 'Lương tháng (USD)'],
        ['hire_date', 'TEXT', 'Ngày vào làm']
      ]
    },
    {
      name: 'user_events',
      desc: 'Log sự kiện người dùng (23 dòng, có bản ghi trùng)',
      columns: [
        ['event_id', 'INTEGER', 'Khóa chính'],
        ['user_id', 'INTEGER', 'Mã người dùng'],
        ['event_type', 'TEXT', 'login / page_view / click'],
        ['event_time', 'TEXT', 'Thời điểm (YYYY-MM-DD HH:MM:SS)'],
        ['page', 'TEXT', 'Trang được xem']
      ]
    }
  ];

  const LEVELS = [
    { id: 1, name: 'Nền tảng', desc: 'SELECT, WHERE, ORDER BY, GROUP BY, hàm tổng hợp' },
    { id: 2, name: 'JOIN & Tổng hợp', desc: 'INNER / LEFT JOIN, HAVING, tính doanh thu, anti-join' },
    { id: 3, name: 'Subquery, CTE & Set ops', desc: 'Subquery, CTE, INTERSECT / EXCEPT, CASE, EXISTS' },
    { id: 4, name: 'Window Functions & DE Patterns', desc: 'RANK, LAG, running total, dedup, gaps & islands, recursive CTE' },
    { id: 5, name: 'Pipeline Lab', desc: 'Idempotency, incremental load, late-arriving data — chạy nhiều lượt trên dữ liệu thay đổi' }
  ];

  /* Đoạn doanh thu lặp lại nhiều lần trong lời giải */
  const REV = 'oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)';

  /* ============================================================
   *  EXERCISES
   * ============================================================ */
  const EXERCISES = [
    /* ---------------- LEVEL 1 ---------------- */
    {
      id: 'l1-1',
      level: 1,
      title: 'Khách hàng đang hoạt động',
      topics: ['WHERE', 'ORDER BY'],
      ordered: true,
      description: `<p>Liệt kê các khách hàng <b>đang hoạt động</b> (<code>is_active = 1</code>).</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, email, signup_date</code>; sắp xếp theo <code>signup_date</code> giảm dần, nếu trùng thì <code>customer_id</code> tăng dần.</p>`,
      hint: 'Dùng <code>WHERE is_active = 1</code> để lọc. Sắp xếp: <code>ORDER BY signup_date DESC, customer_id ASC</code>.',
      solution: `SELECT customer_id, first_name, last_name, email, signup_date
FROM customers
WHERE is_active = 1
ORDER BY signup_date DESC, customer_id ASC;`
    },
    {
      id: 'l1-2',
      level: 1,
      title: 'Sản phẩm Electronics giá trên 100',
      topics: ['WHERE', 'AND', 'ORDER BY'],
      ordered: true,
      description: `<p>Tìm các sản phẩm thuộc danh mục <code>Electronics</code> có giá lớn hơn 100.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name, unit_price</code>; sắp xếp theo <code>unit_price</code> giảm dần.</p>`,
      hint: 'Kết hợp 2 điều kiện bằng <code>AND</code>. Chuỗi trong SQL đặt trong nháy đơn: <code>\'Electronics\'</code>.',
      solution: `SELECT product_id, product_name, unit_price
FROM products
WHERE category = 'Electronics' AND unit_price > 100
ORDER BY unit_price DESC;`
    },
    {
      id: 'l1-3',
      level: 1,
      title: 'Đơn hàng tháng 1/2024',
      topics: ['WHERE', 'date range'],
      ordered: true,
      description: `<p>Lấy các đơn hàng được đặt trong <b>tháng 1 năm 2024</b>.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>order_id, customer_id, order_date, status</code>; sắp xếp theo <code>order_date</code> tăng dần, rồi <code>order_id</code> tăng dần.</p>
<p class="note">Gợi ý nghề: lọc theo khoảng <code>&gt;= '2024-01-01' AND &lt; '2024-02-01'</code> an toàn hơn dùng <code>BETWEEN</code> với cột ngày.</p>`,
      hint: 'Dùng khoảng nửa mở: <code>order_date >= \'2024-01-01\' AND order_date < \'2024-02-01\'</code>.',
      solution: `SELECT order_id, customer_id, order_date, status
FROM orders
WHERE order_date >= '2024-01-01' AND order_date < '2024-02-01'
ORDER BY order_date ASC, order_id ASC;`
    },
    {
      id: 'l1-4',
      level: 1,
      title: 'Top 5 sản phẩm tồn kho thấp nhất',
      topics: ['ORDER BY', 'LIMIT'],
      ordered: true,
      description: `<p>Tìm 5 sản phẩm có số lượng tồn kho (<code>stock_qty</code>) thấp nhất.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name, stock_qty</code>; sắp xếp <code>stock_qty</code> tăng dần, nếu bằng nhau thì <code>product_id</code> tăng dần.</p>`,
      hint: 'Sắp xếp tăng dần rồi cắt bằng <code>LIMIT 5</code>. Luôn thêm cột tie-breaker để kết quả không "nhảy" giữa các lần chạy.',
      solution: `SELECT product_id, product_name, stock_qty
FROM products
ORDER BY stock_qty ASC, product_id ASC
LIMIT 5;`
    },
    {
      id: 'l1-5',
      level: 1,
      title: 'Số khách hàng theo quốc gia',
      topics: ['GROUP BY', 'COUNT'],
      ordered: true,
      description: `<p>Đếm số khách hàng ở mỗi quốc gia.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>country, customer_count</code>; sắp xếp theo <code>customer_count</code> giảm dần, nếu bằng thì <code>country</code> tăng dần.</p>`,
      hint: '<code>GROUP BY country</code> rồi dùng <code>COUNT(*)</code> (hoặc <code>COUNT(customer_id)</code>).',
      solution: `SELECT country, COUNT(*) AS customer_count
FROM customers
GROUP BY country
ORDER BY customer_count DESC, country ASC;`
    },
    {
      id: 'l1-6',
      level: 1,
      title: 'Khách hàng chưa có thành phố',
      topics: ['IS NULL'],
      ordered: false,
      description: `<p>Tìm khách hàng có <code>city</code> bị thiếu (NULL).</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, city</code>.</p>`,
      hint: 'Đừng dùng <code>city = NULL</code> — trong SQL phải viết <code>city IS NULL</code>.',
      solution: `SELECT customer_id, first_name, last_name, city
FROM customers
WHERE city IS NULL;`
    },
    {
      id: 'l1-7',
      level: 1,
      title: 'Số đơn hàng theo trạng thái',
      topics: ['GROUP BY', 'COUNT'],
      ordered: true,
      description: `<p>Đếm số đơn hàng theo từng <code>status</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>status, order_count</code>; sắp xếp theo <code>order_count</code> giảm dần, nếu bằng thì <code>status</code> tăng dần.</p>`,
      hint: '<code>GROUP BY status</code> + <code>COUNT(*)</code>.',
      solution: `SELECT status, COUNT(*) AS order_count
FROM orders
GROUP BY status
ORDER BY order_count DESC, status ASC;`
    },
    {
      id: 'l1-8',
      level: 1,
      title: 'Thống kê giá theo danh mục',
      topics: ['GROUP BY', 'MIN', 'MAX', 'AVG', 'ROUND'],
      ordered: true,
      description: `<p>Với mỗi danh mục sản phẩm, tính số sản phẩm và giá nhỏ nhất / trung bình / lớn nhất.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>category, product_count, min_price, avg_price, max_price</code>; <code>avg_price</code> làm tròn 2 chữ số (<code>ROUND(..., 2)</code>); sắp xếp theo <code>category</code> tăng dần.</p>`,
      hint: 'Dùng <code>MIN(unit_price)</code>, <code>AVG(unit_price)</code>, <code>MAX(unit_price)</code> và <code>ROUND(AVG(unit_price), 2)</code>.',
      solution: `SELECT category,
       COUNT(*) AS product_count,
       MIN(unit_price) AS min_price,
       ROUND(AVG(unit_price), 2) AS avg_price,
       MAX(unit_price) AS max_price
FROM products
GROUP BY category
ORDER BY category ASC;`
    },
    {
      id: 'l1-9',
      level: 1,
      title: 'Khách đăng ký trong năm 2024',
      topics: ['strftime', 'WHERE'],
      ordered: true,
      description: `<p>Liệt kê khách hàng có <code>signup_date</code> rơi vào năm 2024.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, signup_date</code>; sắp xếp theo <code>signup_date</code> tăng dần.</p>
<p class="note">Gợi ý nghề: nên lọc theo khoảng ngày (<code>&gt;= '2024-01-01' AND &lt; '2025-01-01'</code>) để tận dụng index; dùng <code>strftime</code> khi cần trích xuất tháng/năm.</p>`,
      hint: '<code>strftime(\'%Y\', signup_date) = \'2024\'</code> hoặc lọc theo khoảng ngày.',
      solution: `SELECT customer_id, first_name, last_name, signup_date
FROM customers
WHERE strftime('%Y', signup_date) = '2024'
ORDER BY signup_date ASC;`
    },

    /* ---------------- LEVEL 2 ---------------- */
    {
      id: 'l2-1',
      level: 2,
      title: '10 đơn hàng mới nhất kèm tên khách',
      topics: ['INNER JOIN', 'LIMIT', 'string concat'],
      ordered: true,
      description: `<p>Lấy 10 đơn hàng mới nhất, kèm họ tên khách hàng. Lưu ý: đơn của khách vãng lai (<code>customer_id</code> NULL) sẽ không xuất hiện vì không join được với bảng <code>customers</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>order_id, order_date, customer_name, status</code> — trong đó <code>customer_name</code> = <code>first_name || ' ' || last_name</code>; sắp xếp <code>order_date</code> giảm dần, rồi <code>order_id</code> giảm dần.</p>`,
      hint: 'Đặt alias cho bảng (<code>orders o</code>, <code>customers c</code>) và nối: <code>JOIN customers c ON c.customer_id = o.customer_id</code>. Nối chuỗi bằng <code>||</code>.',
      solution: `SELECT o.order_id,
       o.order_date,
       c.first_name || ' ' || c.last_name AS customer_name,
       o.status
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
ORDER BY o.order_date DESC, o.order_id DESC
LIMIT 10;`
    },
    {
      id: 'l2-2',
      level: 2,
      title: 'Mỗi khách hàng có bao nhiêu đơn (kể cả 0 đơn)',
      topics: ['LEFT JOIN', 'COUNT', 'GROUP BY'],
      ordered: true,
      description: `<p>Đếm số đơn hàng của <b>mọi</b> khách hàng — khách chưa từng mua thì vẫn phải xuất hiện với số đơn = 0.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, order_count</code>; sắp xếp <code>order_count</code> giảm dần, rồi <code>customer_id</code> tăng dần.</p>`,
      hint: 'Dùng <code>LEFT JOIN</code>. Quan trọng: đếm <code>COUNT(o.order_id)</code> chứ không phải <code>COUNT(*)</code> — <code>COUNT(*) </code> sẽ đếm cả dòng NULL của khách không có đơn.',
      solution: `SELECT c.customer_id, c.first_name, c.last_name,
       COUNT(o.order_id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY order_count DESC, c.customer_id ASC;`
    },
    {
      id: 'l2-3',
      level: 2,
      title: 'Doanh thu từng đơn hàng',
      topics: ['GROUP BY', 'SUM', 'ROUND'],
      ordered: true,
      description: `<p>Tính doanh thu của mỗi đơn hàng từ <code>order_items</code>:</p>
<p class="note"><b>Bảng dùng:</b> <code>order_items</code></p>
<p class="formula">doanh thu = quantity × unit_price × (1 − discount / 100)</p>
<p class="req"><b>Đầu ra:</b> <code>order_id, revenue</code> — <code>revenue</code> làm tròn 2 chữ số. Sắp xếp <code>revenue</code> giảm dần, rồi <code>order_id</code> tăng dần. Tính trên tất cả đơn (mọi trạng thái).</p>`,
      hint: 'Chú ý chia cho <code>100.0</code> (số thực) thay vì <code>100</code> để tránh chia số nguyên. Bọc công thức trong <code>SUM(...)</code> và <code>ROUND(..., 2)</code>.',
      solution: `SELECT order_id,
       ROUND(SUM(quantity * unit_price * (1 - discount / 100.0)), 2) AS revenue
FROM order_items
GROUP BY order_id
ORDER BY revenue DESC, order_id ASC;`
    },
    {
      id: 'l2-4',
      level: 2,
      title: 'Top 5 sản phẩm bán chạy nhất',
      topics: ['JOIN', 'SUM', 'ORDER BY', 'LIMIT'],
      ordered: true,
      description: `<p>Tìm 5 sản phẩm có tổng số lượng bán ra lớn nhất (tính trên mọi <code>order_items</code>, mọi trạng thái đơn).</p>
<p class="note"><b>Bảng dùng:</b> <code>order_items</code>, <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name, total_quantity</code>; sắp xếp <code>total_quantity</code> giảm dần, nếu bằng nhau thì <code>product_id</code> tăng dần.</p>`,
      hint: 'Join <code>order_items</code> với <code>products</code> để lấy tên, <code>GROUP BY</code> theo sản phẩm, dùng <code>SUM(oi.quantity)</code>.',
      solution: `SELECT p.product_id, p.product_name, SUM(oi.quantity) AS total_quantity
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
GROUP BY p.product_id, p.product_name
ORDER BY total_quantity DESC, p.product_id ASC
LIMIT 5;`
    },
    {
      id: 'l2-5',
      level: 2,
      title: 'Doanh thu theo danh mục (chỉ đơn completed)',
      topics: ['multi JOIN', 'filter before aggregate'],
      ordered: true,
      description: `<p>Tính tổng doanh thu hàng hóa theo từng danh mục sản phẩm, <b>chỉ tính các đơn có status = 'completed'</b>.</p>
<p class="note"><b>Bảng dùng:</b> <code>order_items</code>, <code>orders</code>, <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>category, total_revenue</code> (làm tròn 2 chữ số); sắp xếp <code>total_revenue</code> giảm dần, rồi <code>category</code> tăng dần.</p>`,
      hint: 'Nối 3 bảng: <code>order_items → orders → products</code>. Lọc <code>WHERE o.status = \'completed\'</code> TRƯỚC khi <code>GROUP BY</code>.',
      solution: `SELECT p.category,
       ROUND(SUM(${REV}), 2) AS total_revenue
FROM order_items oi
JOIN orders o ON o.order_id = oi.order_id
JOIN products p ON p.product_id = oi.product_id
WHERE o.status = 'completed'
GROUP BY p.category
ORDER BY total_revenue DESC, p.category ASC;`
    },
    {
      id: 'l2-6',
      level: 2,
      title: 'Khách hàng chưa từng đặt hàng',
      topics: ['LEFT JOIN', 'anti-join', 'IS NULL'],
      ordered: true,
      description: `<p>Tìm những khách hàng <b>chưa từng có đơn hàng nào</b>.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name</code>; sắp xếp <code>customer_id</code> tăng dần.</p>`,
      hint: 'Kỹ thuật anti-join: <code>LEFT JOIN orders</code> rồi lọc <code>WHERE o.order_id IS NULL</code>. (Cũng có thể dùng <code>NOT EXISTS</code>.)',
      solution: `SELECT c.customer_id, c.first_name, c.last_name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC;`
    },
    {
      id: 'l2-7',
      level: 2,
      title: 'Khách VIP: từ 3 đơn completed trở lên',
      topics: ['HAVING', 'GROUP BY'],
      ordered: true,
      description: `<p>Tìm những khách hàng có <b>từ 3 đơn completed trở lên</b>.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, completed_orders</code>; sắp xếp <code>completed_orders</code> giảm dần, rồi <code>customer_id</code> tăng dần.</p>`,
      hint: 'Lọc trạng thái trong <code>WHERE</code>, gom nhóm bằng <code>GROUP BY</code>, rồi lọc nhóm bằng <code>HAVING COUNT(*) >= 3</code>.',
      solution: `SELECT c.customer_id, c.first_name, c.last_name,
       COUNT(*) AS completed_orders
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING COUNT(*) >= 3
ORDER BY completed_orders DESC, c.customer_id ASC;`
    },
    {
      id: 'l2-8',
      level: 2,
      title: 'Doanh thu theo tháng năm 2024',
      topics: ['strftime', 'GROUP BY', 'JOIN'],
      ordered: true,
      description: `<p>Tính doanh thu hàng hóa theo từng tháng trong năm 2024, chỉ tính đơn <code>completed</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>order_items</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>month</code> (định dạng <code>'YYYY-MM'</code>), <code>revenue</code> (làm tròn 2 chữ số); sắp xếp <code>month</code> tăng dần.</p>`,
      hint: 'Dùng <code>strftime(\'%Y-%m\', o.order_date) AS month</code> và <code>GROUP BY month</code>.',
      solution: `SELECT strftime('%Y-%m', o.order_date) AS month,
       ROUND(SUM(${REV}), 2) AS revenue
FROM order_items oi
JOIN orders o ON o.order_id = oi.order_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-01-01'
  AND o.order_date < '2025-01-01'
GROUP BY month
ORDER BY month ASC;`
    },
    {
      id: 'l2-9',
      level: 2,
      title: 'Sản phẩm chưa từng bán được',
      topics: ['LEFT JOIN', 'anti-join'],
      ordered: false,
      description: `<p>Tìm các sản phẩm <b>chưa từng xuất hiện</b> trong bất kỳ <code>order_items</code> nào.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name</code>.</p>`,
      hint: 'Lại là anti-join: <code>products LEFT JOIN order_items</code> rồi lọc <code>WHERE oi.order_item_id IS NULL</code>.',
      solution: `SELECT p.product_id, p.product_name
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.product_id
WHERE oi.order_item_id IS NULL;`
    },
    {
      id: 'l2-10',
      level: 2,
      title: 'Khách hàng đã mua sản phẩm Books',
      topics: ['multi JOIN', 'DISTINCT'],
      ordered: true,
      description: `<p>Liệt kê (không trùng) những khách hàng đã từng mua ít nhất 1 sản phẩm thuộc danh mục <code>Books</code> — tính cả mọi trạng thái đơn hàng.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code>, <code>order_items</code>, <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name</code>; sắp xếp <code>customer_id</code> tăng dần, mỗi khách chỉ xuất hiện 1 lần.</p>`,
      hint: 'Nối <code>customers → orders → order_items → products</code>. Vì một khách có thể mua nhiều sách, cần <code>DISTINCT</code> (hoặc <code>EXISTS</code>).',
      solution: `SELECT DISTINCT c.customer_id, c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
JOIN order_items oi ON oi.order_id = o.order_id
JOIN products p ON p.product_id = oi.product_id
WHERE p.category = 'Books'
ORDER BY c.customer_id ASC;`
    },
    {
      id: 'l2-11',
      level: 2,
      title: 'Tổng tiền thanh toán thành công theo phương thức',
      topics: ['WHERE', 'GROUP BY', 'SUM'],
      ordered: true,
      description: `<p>Với các giao dịch thanh toán <b>thành công</b> (<code>status = 'success'</code>), thống kê theo phương thức thanh toán.</p>
<p class="note"><b>Bảng dùng:</b> <code>payments</code></p>
<p class="req"><b>Đầu ra:</b> <code>method, payment_count, total_amount</code> (làm tròn 2 chữ số); sắp xếp <code>total_amount</code> giảm dần, nếu bằng thì <code>method</code> tăng dần.</p>`,
      hint: 'Lọc <code>WHERE status = \'success\'</code> rồi <code>GROUP BY method</code>. Đừng quên <code>COUNT(*)</code> đếm số giao dịch.',
      solution: `SELECT method,
       COUNT(*) AS payment_count,
       ROUND(SUM(amount), 2) AS total_amount
FROM payments
WHERE status = 'success'
GROUP BY method
ORDER BY total_amount DESC, method ASC;`
    },
    {
      id: 'l2-12',
      level: 2,
      title: 'Đơn hàng thanh toán nhiều lần',
      topics: ['GROUP BY', 'HAVING'],
      ordered: true,
      description: `<p>Tìm các đơn hàng được thanh toán thành nhiều lần (có nhiều hơn 1 bản ghi trong bảng <code>payments</code>).</p>
<p class="note"><b>Bảng dùng:</b> <code>payments</code></p>
<p class="req"><b>Đầu ra:</b> <code>order_id, payment_count, total_paid</code> (làm tròn 2 chữ số); sắp xếp <code>order_id</code> tăng dần.</p>`,
      hint: '<code>GROUP BY order_id HAVING COUNT(*) > 1</code>.',
      solution: `SELECT order_id,
       COUNT(*) AS payment_count,
       ROUND(SUM(amount), 2) AS total_paid
FROM payments
GROUP BY order_id
HAVING COUNT(*) > 1
ORDER BY order_id ASC;`
    },
    {
      id: 'l2-13',
      level: 2,
      title: 'Kiểm tra log trùng lặp (data quality)',
      topics: ['GROUP BY', 'HAVING', 'data quality'],
      ordered: true,
      description: `<p>Một việc làm hằng ngày của Data Engineer: <b>phát hiện bản ghi trùng</b> trước khi đưa dữ liệu vào báo cáo. Hãy tìm các bản ghi <code>user_events</code> bị trùng hoàn toàn — trùng trên cả 4 cột <code>user_id, event_type, event_time, page</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>user_events</code></p>
<p class="req"><b>Đầu ra:</b> <code>user_id, event_type, event_time, page, duplicate_count</code> (số lần xuất hiện); sắp xếp <code>duplicate_count</code> giảm dần, rồi <code>user_id</code> tăng dần, rồi <code>event_time</code> tăng dần.</p>
<p class="note">Đây chính là câu kiểm tra "khóa có bị trùng không" mà dbt <code>unique</code> test và Airflow sensor dùng: <code>GROUP BY khóa HAVING COUNT(*) &gt; 1</code>. Nếu trả về 0 dòng nghĩa là dữ liệu sạch.</p>`,
      hint: 'Gom nhóm theo cả 4 cột định danh bản ghi rồi lọc nhóm có nhiều hơn 1 dòng: <code>GROUP BY user_id, event_type, event_time, page HAVING COUNT(*) &gt; 1</code>.',
      solution: `SELECT user_id,
       event_type,
       event_time,
       page,
       COUNT(*) AS duplicate_count
FROM user_events
GROUP BY user_id, event_type, event_time, page
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC, user_id ASC, event_time ASC;`
    },

    /* ---------------- LEVEL 3 ---------------- */
    {
      id: 'l3-1',
      level: 3,
      title: 'Khách chi tiêu nhiều hơn mức trung bình',
      topics: ['CTE', 'subquery', 'AVG'],
      ordered: true,
      description: `<p>Tìm những khách hàng có tổng chi tiêu (tính trên các đơn <code>completed</code>) <b>lớn hơn mức trung bình</b> của tất cả khách hàng có phát sinh chi tiêu.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name, total_spent</code> (làm tròn 2 chữ số); sắp xếp <code>total_spent</code> giảm dần, rồi <code>customer_id</code> tăng dần.</p>
<p class="note">Chỉ xét các khách hàng có trong bảng <code>customers</code> (bỏ qua đơn guest có <code>customer_id</code> NULL).</p>`,
      hint: 'Bước 1: CTE tính tổng chi tiêu mỗi khách. Bước 2: lọc <code>WHERE total_spent > (SELECT AVG(total_spent) FROM ...)</code>.',
      solution: `WITH customer_spend AS (
  SELECT c.customer_id, c.first_name, c.last_name,
         SUM(${REV}) AS total_spent
  FROM customers c
  JOIN orders o ON o.customer_id = c.customer_id
  JOIN order_items oi ON oi.order_id = o.order_id
  WHERE o.status = 'completed'
  GROUP BY c.customer_id, c.first_name, c.last_name
)
SELECT customer_id, first_name, last_name,
       ROUND(total_spent, 2) AS total_spent
FROM customer_spend
WHERE total_spent > (SELECT AVG(total_spent) FROM customer_spend)
ORDER BY total_spent DESC, customer_id ASC;`
    },
    {
      id: 'l3-2',
      level: 3,
      title: 'Sản phẩm đắt hơn mức trung bình của danh mục',
      topics: ['correlated subquery', 'window alt'],
      ordered: true,
      description: `<p>Tìm các sản phẩm có <code>unit_price</code> lớn hơn giá trung bình <b>của chính danh mục đó</b>, kèm giá trung bình của danh mục.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name, category, unit_price, category_avg</code> (<code>category_avg</code> làm tròn 2 chữ số); sắp xếp <code>category</code> tăng dần, rồi <code>unit_price</code> giảm dần.</p>`,
      hint: 'Dùng correlated subquery: <code>(SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category)</code> — vừa để lọc vừa để hiển thị. Cách khác: <code>AVG(unit_price) OVER (PARTITION BY category)</code> trong CTE.',
      solution: `SELECT p.product_id, p.product_name, p.category, p.unit_price,
       ROUND((SELECT AVG(p2.unit_price) FROM products p2
              WHERE p2.category = p.category), 2) AS category_avg
FROM products p
WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2
                      WHERE p2.category = p.category)
ORDER BY p.category ASC, p.unit_price DESC;`
    },
    {
      id: 'l3-3',
      level: 3,
      title: 'Khách mua cả Q1 và Q2/2024 (INTERSECT)',
      topics: ['INTERSECT'],
      ordered: true,
      description: `<p>Tìm những khách hàng có ít nhất 1 đơn <code>completed</code> ở <b>cả quý 1 và quý 2 năm 2024</b>.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name</code>; sắp xếp <code>customer_id</code> tăng dần.</p>`,
      hint: 'Viết 2 truy vấn giống nhau (mỗi quý 1 truy vấn) rồi nối bằng <code>INTERSECT</code>. Q1: <code>&gt;= \'2024-01-01\' AND &lt; \'2024-04-01\'</code>.',
      solution: `SELECT c.customer_id AS customer_id, c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-01-01' AND o.order_date < '2024-04-01'
INTERSECT
SELECT c.customer_id, c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-04-01' AND o.order_date < '2024-07-01'
ORDER BY customer_id ASC;`
    },
    {
      id: 'l3-4',
      level: 3,
      title: 'Khách mua Q1 nhưng không mua Q2 (EXCEPT)',
      topics: ['EXCEPT'],
      ordered: true,
      description: `<p>Tìm những khách hàng có đơn <code>completed</code> ở <b>quý 1/2024 nhưng KHÔNG có</b> đơn <code>completed</code> nào ở quý 2/2024.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name</code>; sắp xếp <code>customer_id</code> tăng dần.</p>`,
      hint: 'Dùng <code>EXCEPT</code> giữa tập khách Q1 và tập khách Q2 (hoặc <code>NOT EXISTS</code>).',
      solution: `SELECT c.customer_id AS customer_id, c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-01-01' AND o.order_date < '2024-04-01'
EXCEPT
SELECT c.customer_id, c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-04-01' AND o.order_date < '2024-07-01'
ORDER BY customer_id ASC;`
    },
    {
      id: 'l3-5',
      level: 3,
      title: 'Phân khúc giá sản phẩm (CASE WHEN)',
      topics: ['CASE WHEN', 'GROUP BY'],
      ordered: true,
      description: `<p>Phân loại sản phẩm theo khoảng giá và đếm số sản phẩm mỗi nhóm:</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<ul><li><code>Budget</code>: <code>unit_price &lt; 50</code></li><li><code>Mid</code>: <code>50 &lt;= unit_price &lt; 150</code></li><li><code>Premium</code>: <code>unit_price &gt;= 150</code></li></ul>
<p class="req"><b>Đầu ra:</b> <code>price_tier, product_count</code>; sắp xếp <code>price_tier</code> tăng dần (theo alphabet).</p>`,
      hint: 'Tạo cột phân loại bằng <code>CASE WHEN ... THEN ... ELSE ... END</code>, rồi <code>GROUP BY</code> theo alias đó (SQLite cho phép).',
      solution: `SELECT CASE
         WHEN unit_price < 50 THEN 'Budget'
         WHEN unit_price < 150 THEN 'Mid'
         ELSE 'Premium'
       END AS price_tier,
       COUNT(*) AS product_count
FROM products
GROUP BY price_tier
ORDER BY price_tier ASC;`
    },
    {
      id: 'l3-6',
      level: 3,
      title: 'Tỷ lệ đơn hoàn tất của từng khách',
      topics: ['CTE', 'CASE WHEN', 'conditional aggregate'],
      ordered: true,
      description: `<p>Với mỗi khách hàng có <b>từ 2 đơn trở lên</b>, tính tổng số đơn, số đơn <code>completed</code> và tỷ lệ hoàn tất.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, full_name, total_orders, completed_orders, completion_rate</code> — <code>full_name</code> = <code>first_name || ' ' || last_name</code>, <code>completion_rate</code> = completed_orders / total_orders làm tròn 2 chữ số; sắp xếp <code>completion_rate</code> giảm dần, rồi <code>customer_id</code> tăng dần.</p>
<p class="note">Bỏ qua đơn guest (<code>customer_id IS NULL</code>).</p>`,
      hint: 'Trong CTE: <code>SUM(CASE WHEN status = \'completed\' THEN 1 ELSE 0 END)</code>. Chú ý nhân tử số với <code>1.0</code> để có phép chia số thực: <code>ROUND(completed * 1.0 / total, 2)</code>.',
      solution: `WITH order_stats AS (
  SELECT customer_id,
         COUNT(*) AS total_orders,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders
  FROM orders
  WHERE customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS full_name,
       os.total_orders,
       os.completed_orders,
       ROUND(os.completed_orders * 1.0 / os.total_orders, 2) AS completion_rate
FROM order_stats os
JOIN customers c ON c.customer_id = os.customer_id
WHERE os.total_orders >= 2
ORDER BY completion_rate DESC, c.customer_id ASC;`
    },
    {
      id: 'l3-7',
      level: 3,
      title: 'Pivot doanh thu 2024 theo tháng và trạng thái',
      topics: ['CASE WHEN', 'pivot', 'strftime'],
      ordered: true,
      description: `<p>Với dữ liệu năm 2024, tạo báo cáo mỗi tháng gồm 3 cột doanh thu hàng hóa:</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code></p>
<ul><li><code>completed_revenue</code>: đơn <code>completed</code></li>
<li><code>pending_revenue</code>: đơn <code>pending</code></li>
<li><code>lost_revenue</code>: đơn <code>cancelled</code> hoặc <code>returned</code></li></ul>
<p class="req"><b>Đầu ra:</b> <code>month</code> ('YYYY-MM'), <code>completed_revenue, pending_revenue, lost_revenue</code> (đều làm tròn 2 chữ số, tháng không có thì = 0); sắp xếp <code>month</code> tăng dần.</p>`,
      hint: 'Pivot bằng conditional aggregation: <code>SUM(CASE WHEN o.status = \'completed\' THEN ... ELSE 0 END)</code>. Nhớ <code>ELSE 0</code> để tháng không có trạng thái đó ra 0 thay vì NULL.',
      solution: `SELECT strftime('%Y-%m', o.order_date) AS month,
       ROUND(SUM(CASE WHEN o.status = 'completed' THEN ${REV} ELSE 0 END), 2) AS completed_revenue,
       ROUND(SUM(CASE WHEN o.status = 'pending' THEN ${REV} ELSE 0 END), 2) AS pending_revenue,
       ROUND(SUM(CASE WHEN o.status IN ('cancelled', 'returned') THEN ${REV} ELSE 0 END), 2) AS lost_revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'
GROUP BY month
ORDER BY month ASC;`
    },
    {
      id: 'l3-8',
      level: 3,
      title: 'Khách từng có đơn bị hủy hoặc trả lại (EXISTS)',
      topics: ['EXISTS', 'subquery'],
      ordered: true,
      description: `<p>Tìm những khách hàng đã từng có ít nhất 1 đơn hàng ở trạng thái <code>cancelled</code> hoặc <code>returned</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>customers</code>, <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, first_name, last_name</code>; sắp xếp <code>customer_id</code> tăng dần.</p>`,
      hint: 'Dùng <code>WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id AND o.status IN (\'cancelled\', \'returned\'))</code>. So sánh: <code>EXISTS</code> tự dừng khi gặp dòng đầu tiên, hợp lý hơn <code>JOIN + DISTINCT</code> ở nhiều hệ quản trị.',
      solution: `SELECT c.customer_id, c.first_name, c.last_name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
    AND o.status IN ('cancelled', 'returned')
)
ORDER BY c.customer_id ASC;`
    },
    {
      id: 'l3-9',
      level: 3,
      title: 'Tổng phải trả mỗi đơn completed 2024 (COALESCE)',
      topics: ['JOIN', 'COALESCE', 'NULL handling'],
      ordered: true,
      description: `<p>Với các đơn <code>completed</code> năm 2024, tính: tiền hàng, phí ship (NULL coi là 0) và tổng cộng.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>order_id, goods_amount, shipping_fee, grand_total</code> — các cột tiền làm tròn 2 chữ số; <code>grand_total = goods_amount + shipping_fee</code>; sắp xếp <code>grand_total</code> giảm dần, rồi <code>order_id</code> tăng dần.</p>`,
      hint: 'Dùng <code>COALESCE(o.shipping_fee, 0)</code>. Nhớ đưa <code>o.shipping_fee</code> vào <code>GROUP BY</code> (hoặc bọc <code>COALESCE</code>) vì nó không nằm trong hàm tổng hợp.',
      solution: `SELECT o.order_id,
       ROUND(SUM(${REV}), 2) AS goods_amount,
       COALESCE(o.shipping_fee, 0) AS shipping_fee,
       ROUND(SUM(${REV}) + COALESCE(o.shipping_fee, 0), 2) AS grand_total
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status = 'completed'
  AND o.order_date >= '2024-01-01'
  AND o.order_date < '2025-01-01'
GROUP BY o.order_id, o.shipping_fee
ORDER BY grand_total DESC, o.order_id ASC;`
    },

    /* ---------------- LEVEL 4 ---------------- */
    {
      id: 'l4-1',
      level: 4,
      title: 'Sản phẩm đắt nhất trong mỗi danh mục (ROW_NUMBER)',
      topics: ['ROW_NUMBER', 'CTE', 'top-N per group'],
      ordered: true,
      description: `<p>Trong mỗi danh mục, lấy ra <b>1 sản phẩm có giá cao nhất</b>. Nếu trùng giá, chọn sản phẩm có <code>product_id</code> nhỏ hơn.</p>
<p class="note"><b>Bảng dùng:</b> <code>products</code></p>
<p class="req"><b>Đầu ra:</b> <code>product_id, product_name, category, unit_price</code>; sắp xếp <code>category</code> tăng dần.</p>`,
      hint: 'Đánh số trong từng nhóm: <code>ROW_NUMBER() OVER (PARTITION BY category ORDER BY unit_price DESC, product_id ASC)</code> trong CTE, sau đó lọc <code>WHERE rn = 1</code>.',
      solution: `WITH ranked AS (
  SELECT product_id, product_name, category, unit_price,
         ROW_NUMBER() OVER (PARTITION BY category
                            ORDER BY unit_price DESC, product_id ASC) AS rn
  FROM products
)
SELECT product_id, product_name, category, unit_price
FROM ranked
WHERE rn = 1
ORDER BY category ASC;`
    },
    {
      id: 'l4-2',
      level: 4,
      title: 'Xếp hạng lương trong phòng ban (DENSE_RANK)',
      topics: ['DENSE_RANK', 'window'],
      ordered: true,
      description: `<p>Xếp hạng nhân viên theo <code>salary</code> giảm dần <b>trong từng phòng ban</b>. Hai người cùng lương phải có cùng hạng, và hạng kế tiếp <b>không bị nhảy số</b> (dùng <code>DENSE_RANK</code>, không phải <code>RANK</code>).</p>
<p class="note"><b>Bảng dùng:</b> <code>employees</code></p>
<p class="req"><b>Đầu ra:</b> <code>employee_id, full_name, department, salary, salary_rank</code> (<code>full_name</code> = <code>first_name || ' ' || last_name</code>); sắp xếp <code>department</code> tăng dần, <code>salary_rank</code> tăng dần, <code>employee_id</code> tăng dần.</p>`,
      hint: '<code>DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC)</code>. Thử đổi sang <code>RANK()</code> để thấy sự khác biệt: phòng Data có 2 người cùng lương 2400.',
      solution: `SELECT employee_id,
       first_name || ' ' || last_name AS full_name,
       department,
       salary,
       DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank
FROM employees
ORDER BY department ASC, salary_rank ASC, employee_id ASC;`
    },
    {
      id: 'l4-3',
      level: 4,
      title: 'Bảng xếp hạng khách hàng theo tổng chi tiêu',
      topics: ['DENSE_RANK', 'CTE', 'window on aggregate'],
      ordered: true,
      description: `<p>Tính tổng chi tiêu của từng khách (chỉ đơn <code>completed</code>) và xếp hạng toàn bộ khách hàng theo tổng chi tiêu giảm dần bằng <code>DENSE_RANK</code>.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code>, <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, full_name, total_spent, spend_rank</code> (<code>total_spent</code> làm tròn 2 chữ số); sắp xếp <code>spend_rank</code> tăng dần, rồi <code>customer_id</code> tăng dần.</p>`,
      hint: 'CTE gom nhóm khách → join <code>customers</code> để lấy tên → áp <code>DENSE_RANK() OVER (ORDER BY total_spent DESC)</code> ở truy vấn ngoài.',
      solution: `WITH spend AS (
  SELECT o.customer_id,
         SUM(${REV}) AS total_spent
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  WHERE o.status = 'completed'
    AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
)
SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS full_name,
       ROUND(s.total_spent, 2) AS total_spent,
       DENSE_RANK() OVER (ORDER BY s.total_spent DESC) AS spend_rank
FROM spend s
JOIN customers c ON c.customer_id = s.customer_id
ORDER BY spend_rank ASC, c.customer_id ASC;`
    },
    {
      id: 'l4-4',
      level: 4,
      title: 'Tăng trưởng doanh thu theo tháng (LAG)',
      topics: ['LAG', 'CTE', 'growth %'],
      ordered: true,
      description: `<p>Tính tăng trưởng doanh thu tháng sau so với tháng trước (MoM) cho các đơn <code>completed</code> năm 2024.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>month</code> ('YYYY-MM'), <code>revenue</code>, <code>prev_month_revenue</code>, <code>mom_growth_pct</code> = (revenue − prev) / prev × 100. Các cột số làm tròn 2 chữ số; tháng đầu tiên không có tháng trước nên <code>prev_month_revenue</code> và <code>mom_growth_pct</code> để NULL. Sắp xếp <code>month</code> tăng dần.</p>`,
      hint: 'CTE tính doanh thu mỗi tháng; dùng <code>LAG(revenue) OVER (ORDER BY month)</code> để lấy tháng trước. Chú ý nhân <code>100.0</code> để tránh chia nguyên.',
      solution: `WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(${REV}) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  WHERE o.status = 'completed'
    AND o.order_date >= '2024-01-01'
    AND o.order_date < '2025-01-01'
  GROUP BY month
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(LAG(revenue) OVER (ORDER BY month), 2) AS prev_month_revenue,
       ROUND((revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0
             / LAG(revenue) OVER (ORDER BY month), 2) AS mom_growth_pct
FROM monthly
ORDER BY month ASC;`
    },
    {
      id: 'l4-5',
      level: 4,
      title: 'Doanh thu lũy kế theo tháng (running total)',
      topics: ['SUM OVER', 'window frame'],
      ordered: true,
      description: `<p>Tính doanh thu <code>completed</code> theo tháng năm 2024 và cột <b>doanh thu lũy kế</b> từ đầu năm đến hết tháng đó.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>month</code> ('YYYY-MM'), <code>revenue</code>, <code>cumulative_revenue</code> (làm tròn 2 chữ số); sắp xếp <code>month</code> tăng dần.</p>`,
      hint: '<code>SUM(revenue) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)</code>. Viết rõ frame cho an toàn — mặc định phụ thuộc hệ quản trị.',
      solution: `WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(${REV}) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  WHERE o.status = 'completed'
    AND o.order_date >= '2024-01-01'
    AND o.order_date < '2025-01-01'
  GROUP BY month
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(SUM(revenue) OVER (ORDER BY month
             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2) AS cumulative_revenue
FROM monthly
ORDER BY month ASC;`
    },
    {
      id: 'l4-6',
      level: 4,
      title: 'Trung bình động 3 tháng (moving average)',
      topics: ['AVG OVER', 'window frame'],
      ordered: true,
      description: `<p>Tính doanh thu <code>completed</code> theo tháng năm 2024 và <b>trung bình động 3 tháng</b>: trung bình doanh thu từ tháng hiện tại và 2 tháng liền trước (các tháng đầu năm chưa đủ 3 tháng thì lấy trung bình số tháng hiện có).</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>order_items</code></p>
<p class="req"><b>Đầu ra:</b> <code>month</code> ('YYYY-MM'), <code>revenue</code>, <code>moving_avg_3m</code> (làm tròn 2 chữ số); sắp xếp <code>month</code> tăng dần.</p>`,
      hint: '<code>AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code>.',
      solution: `WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month,
         SUM(${REV}) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  WHERE o.status = 'completed'
    AND o.order_date >= '2024-01-01'
    AND o.order_date < '2025-01-01'
  GROUP BY month
)
SELECT month,
       ROUND(revenue, 2) AS revenue,
       ROUND(AVG(revenue) OVER (ORDER BY month
             ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3m
FROM monthly
ORDER BY month ASC;`
    },
    {
      id: 'l4-7',
      level: 4,
      title: 'Đơn hàng đầu tiên của mỗi khách',
      topics: ['ROW_NUMBER', 'julianday', 'CTE'],
      ordered: true,
      description: `<p>Với mỗi khách hàng đã từng đặt hàng, tìm <b>đơn hàng đầu tiên</b> (mọi trạng thái) và số ngày từ lúc đăng ký đến ngày đặt đơn đầu tiên đó.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code>, <code>customers</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, full_name, first_order_id, first_order_date, days_since_signup</code> — <code>full_name</code> = <code>first_name || ' ' || last_name</code>; <code>days_since_signup</code> là số ngày nguyên; sắp xếp <code>customer_id</code> tăng dần. Khách chưa từng đặt hàng không xuất hiện.</p>`,
      hint: 'Trong CTE: <code>ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)</code>, lọc <code>rn = 1</code>. Tính ngày: <code>CAST(julianday(order_date) - julianday(signup_date) AS INTEGER)</code>.',
      solution: `WITH first_orders AS (
  SELECT o.customer_id,
         o.order_id AS first_order_id,
         o.order_date AS first_order_date,
         ROW_NUMBER() OVER (PARTITION BY o.customer_id
                            ORDER BY o.order_date ASC, o.order_id ASC) AS rn
  FROM orders o
  WHERE o.customer_id IS NOT NULL
)
SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS full_name,
       f.first_order_id,
       f.first_order_date,
       CAST(julianday(f.first_order_date) - julianday(c.signup_date) AS INTEGER) AS days_since_signup
FROM first_orders f
JOIN customers c ON c.customer_id = f.customer_id
WHERE f.rn = 1
ORDER BY c.customer_id ASC;`
    },
    {
      id: 'l4-8',
      level: 4,
      title: 'Số ngày kể từ đơn trước (LAG theo nhóm)',
      topics: ['LAG', 'PARTITION BY', 'date diff'],
      ordered: true,
      description: `<p>Với các đơn <code>completed</code> năm 2024 (có <code>customer_id</code>), tính số ngày kể từ đơn <code>completed</code> liền trước của cùng khách hàng (chỉ xét các đơn <code>completed</code> trong năm 2024). Đơn đầu tiên của khách sẽ có <code>prev_order_date</code> và <code>days_since_prev_order</code> là NULL.</p>
<p class="note"><b>Bảng dùng:</b> <code>orders</code></p>
<p class="req"><b>Đầu ra:</b> <code>customer_id, order_id, order_date, prev_order_date, days_since_prev_order</code>; sắp xếp <code>customer_id</code>, <code>order_date</code>, <code>order_id</code> tăng dần.</p>`,
      hint: '<code>LAG(o.order_date) OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id)</code>. Ngày: <code>CAST(julianday(order_date) - julianday(prev_order_date) AS INTEGER)</code>.',
      solution: `WITH completed_orders AS (
  SELECT o.customer_id, o.order_id, o.order_date,
         LAG(o.order_date) OVER (PARTITION BY o.customer_id
                                 ORDER BY o.order_date ASC, o.order_id ASC) AS prev_order_date
  FROM orders o
  WHERE o.status = 'completed'
    AND o.customer_id IS NOT NULL
    AND o.order_date >= '2024-01-01'
    AND o.order_date < '2025-01-01'
)
SELECT customer_id, order_id, order_date, prev_order_date,
       CAST(julianday(order_date) - julianday(prev_order_date) AS INTEGER) AS days_since_prev_order
FROM completed_orders
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`
    },
    {
      id: 'l4-9',
      level: 4,
      title: 'Dedup log sự kiện: giữ 1 bản ghi mỗi sự kiện',
      topics: ['ROW_NUMBER', 'dedup'],
      ordered: true,
      description: `<p>Bảng <code>user_events</code> bị trùng dữ liệu khi ingest: có những bản ghi cùng <code>(user_id, event_type, event_time)</code>. Viết truy vấn <b>khử trùng lặp</b>: mỗi bộ ba <code>(user_id, event_type, event_time)</code> chỉ giữ lại bản ghi có <code>event_id</code> nhỏ nhất.</p>
<p class="note"><b>Bảng dùng:</b> <code>user_events</code></p>
<p class="req"><b>Đầu ra:</b> <code>event_id, user_id, event_type, event_time, page</code>; sắp xếp <code>event_id</code> tăng dần.</p>`,
      hint: 'Đây là pattern kinh điển của DE: <code>ROW_NUMBER() OVER (PARTITION BY user_id, event_type, event_time ORDER BY event_id ASC)</code> rồi lọc <code>rn = 1</code>.',
      solution: `WITH dedup AS (
  SELECT event_id, user_id, event_type, event_time, page,
         ROW_NUMBER() OVER (PARTITION BY user_id, event_type, event_time
                            ORDER BY event_id ASC) AS rn
  FROM user_events
)
SELECT event_id, user_id, event_type, event_time, page
FROM dedup
WHERE rn = 1
ORDER BY event_id ASC;`
    },
    {
      id: 'l4-10',
      level: 4,
      title: 'Chuỗi ngày đăng nhập liên tiếp (Gaps & Islands)',
      topics: ['gaps and islands', 'ROW_NUMBER', 'CTE'],
      ordered: true,
      description: `<p>Cho user có <code>user_id = 101</code>, hãy tìm các <b>chuỗi ngày đăng nhập liên tiếp</b> (<code>event_type = 'login'</code>), tính cả chuỗi dài 1 ngày. Chú ý: bảng có bản ghi login trùng cùng ngày.</p>
<p class="note"><b>Bảng dùng:</b> <code>user_events</code></p>
<p class="req"><b>Đầu ra:</b> <code>island_start, island_end, streak_length</code> (ngày dạng 'YYYY-MM-DD'); sắp xếp <code>island_start</code> tăng dần.</p>`,
      hint: 'Kỹ thuật gaps & islands: (1) lấy các ngày login khác nhau bằng <code>SELECT DISTINCT date(event_time)</code>; (2) gán <code>ROW_NUMBER()</code> theo ngày; (3) trừ <code>julianday(ngày)</code> cho số thứ hạng — các ngày liên tiếp sẽ ra cùng một giá trị "nhóm"; (4) <code>GROUP BY</code> nhóm đó, lấy <code>MIN</code>/<code>MAX</code>/<code>COUNT</code>.',
      solution: `WITH login_days AS (
  SELECT DISTINCT date(event_time) AS login_date
  FROM user_events
  WHERE user_id = 101 AND event_type = 'login'
),
groups AS (
  SELECT login_date,
         CAST(julianday(login_date) AS INTEGER)
           - ROW_NUMBER() OVER (ORDER BY login_date) AS grp
  FROM login_days
)
SELECT MIN(login_date) AS island_start,
       MAX(login_date) AS island_end,
       COUNT(*) AS streak_length
FROM groups
GROUP BY grp
ORDER BY island_start ASC;`
    },
    {
      id: 'l4-11',
      level: 4,
      title: 'Cây nhân viên dưới quyền Lan (Recursive CTE)',
      topics: ['recursive CTE', 'hierarchy'],
      ordered: true,
      description: `<p>Dùng <b>Recursive CTE</b> liệt kê toàn bộ nhân viên thuộc cấp dưới của <b>Lan (<code>employee_id = 2</code>)</b> ở mọi cấp, kể cả cấp dưới gián tiếp. Mức 1 = báo cáo trực tiếp cho Lan (<code>manager_id = 2</code>), mức 2 = báo cáo cho người ở mức 1, ...</p>
<p class="note"><b>Bảng dùng:</b> <code>employees</code></p>
<p class="req"><b>Đầu ra:</b> <code>employee_id, full_name, department, level</code> — <code>full_name</code> = <code>first_name || ' ' || last_name</code>; <b>không</b> bao gồm bản thân Lan; sắp xếp <code>level</code> tăng dần, rồi <code>employee_id</code> tăng dần.</p>`,
      hint: 'Cấu trúc: <code>WITH RECURSIVE org AS (anchor UNION ALL recursive member)</code>. Anchor: <code>WHERE manager_id = 2</code>, <code>1 AS level</code>. Recursive: join <code>employees e ON e.manager_id = org.employee_id</code>, <code>org.level + 1</code>.',
      solution: `WITH RECURSIVE org AS (
  SELECT employee_id,
         first_name || ' ' || last_name AS full_name,
         department,
         1 AS level
  FROM employees
  WHERE manager_id = 2
  UNION ALL
  SELECT e.employee_id,
         e.first_name || ' ' || e.last_name,
         e.department,
         org.level + 1
  FROM employees e
  JOIN org ON e.manager_id = org.employee_id
)
SELECT employee_id, full_name, department, level
FROM org
ORDER BY level ASC, employee_id ASC;`
    },

    /* ---------------- LEVEL 5: PIPELINE LAB ----------------
     * Bài pipeline KHÔNG so result set mà so STATE của bảng sau khi chạy
     * lặp script của người học. Dùng khoá `pipeline` thay cho `solution`:
     *   setup       — SQL dựng bảng + dữ liệu ban đầu (chạy 1 lần)
     *   repeat      — script của người học chạy bao nhiêu lượt
     *   between     — SQL chèn giữa các lượt (mô phỏng dữ liệu về muộn)
     *   checkTables — bảng cần so state
     * Đáp án là script idempotent; nhiều cách viết đúng đều được.
     */
    {
      id: 'l5-1',
      level: 5,
      title: 'Chạy lại pipeline: idempotency',
      topics: ['pipeline', 'idempotency', 'DELETE + INSERT'],
      ordered: true,
      pipeline: {
        setup: `CREATE TABLE raw_orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date  TEXT NOT NULL,
  amount      REAL NOT NULL
);
INSERT INTO raw_orders VALUES
  (1, 1, '2024-05-01', 100.0),
  (2, 2, '2024-05-01',  75.5),
  (3, 1, '2024-05-02', 220.0);
CREATE TABLE daily_revenue (
  revenue_date TEXT NOT NULL,
  total_amount REAL NOT NULL
);`,
        repeat: 2,
        checkTables: ['daily_revenue']
      },
      description: `<p>Đây là bài <b>pipeline</b> đầu tiên — khác 42 bài trước ở chỗ dữ liệu <b>thay đổi</b> và script của bạn chạy <b>nhiều lượt</b>.</p>
<p>Bối cảnh: bảng <code>raw_orders</code> chứa đơn hàng thô. Nhiệm vụ: viết script nạp tổng doanh thu mỗi ngày vào <code>daily_revenue</code> (cột <code>revenue_date</code>, <code>total_amount</code>).</p>
<p><b>Nhưng</b> script của bạn sẽ được chạy <b>hai lần</b> — đúng như pipeline thật chạy lại khi retry hoặc backfill. Sau cả hai lượt, <code>daily_revenue</code> phải giống hệt kết quả của một lượt duy nhất: mỗi ngày đúng <b>một</b> dòng.</p>
<p class="req"><b>Kết quả đúng:</b> <code>daily_revenue</code> có đúng 2 dòng — <code>2024-05-01 | 175.5</code> và <code>2024-05-02 | 220.0</code> — <b>sau khi script chạy 2 lần</b>.</p>
<p class="note">Bảng dùng: <code>raw_orders</code> (nguồn), <code>daily_revenue</code> (đích). Không cần SELECT — bài này chấm <b>nội dung bảng đích</b>, không chấm kết quả truy vấn.</p>`,
      hint: 'Cách đơn giản nhất: <code>DELETE FROM daily_revenue;</code> rồi <code>INSERT ... SELECT ... GROUP BY order_date</code>. Xoá sạch trước khi nạp là chiến lược "full refresh" — chạy bao nhiêu lần cũng ra cùng kết quả.',
      solution: `DELETE FROM daily_revenue;
INSERT INTO daily_revenue (revenue_date, total_amount)
SELECT order_date, SUM(amount)
FROM raw_orders
GROUP BY order_date;`
    },
    {
      id: 'l5-2',
      level: 5,
      title: 'Dữ liệu về muộn: incremental hay full reload?',
      topics: ['pipeline', 'late-arriving data', 'incremental load'],
      ordered: true,
      pipeline: {
        setup: `CREATE TABLE raw_orders (
  order_id    INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date  TEXT NOT NULL,
  amount      REAL NOT NULL
);
INSERT INTO raw_orders VALUES
  (1, 1, '2024-05-01', 100.0),
  (2, 2, '2024-05-01',  75.5);
CREATE TABLE daily_revenue (
  revenue_date TEXT NOT NULL,
  total_amount REAL NOT NULL
);`,
        repeat: 2,
        between: `INSERT INTO raw_orders VALUES (3, 3, '2024-05-01', 50.0);`,
        checkTables: ['daily_revenue']
      },
      description: `<p>Cùng bài toán nạp <code>daily_revenue</code> từ <code>raw_orders</code>, nhưng lần này có <b>bẫy thực tế nhất</b> của nghề DE: <b>dữ liệu về muộn</b>.</p>
<p>Giữa hai lượt chạy, một đơn hàng mới của ngày <code>2024-05-01</code> xuất hiện (đơn <code>order_id = 3</code>, <code>50.0</code>). Đây là <i>late-arriving data</i>: nó thuộc về một ngày <b>đã nạp xong</b> từ lượt trước.</p>
<p class="req"><b>Kết quả đúng:</b> <code>daily_revenue</code> phải có <code>2024-05-01 | 225.5</code> — tổng của cả 3 đơn (100.0 + 75.5 + 50.0).</p>
<p class="note">Bảng dùng: <code>raw_orders</code>, <code>daily_revenue</code>. Chấm theo <b>state bảng đích</b> sau lượt chạy thứ hai.</p>`,
      hint: 'Cẩn thận với chiến lược incremental kiểu "chỉ nạp ngày lớn hơn ngày lớn nhất đã có" (<code>WHERE order_date &gt; (SELECT MAX(revenue_date) ...)</code>): nó sẽ <b>bỏ sót</b> đơn về muộn, vì <code>2024-05-01</code> không lớn hơn ngày lớn nhất. Full refresh (<code>DELETE</code> + <code>INSERT</code>) xử lý đúng trường hợp này.',
      solution: `DELETE FROM daily_revenue;
INSERT INTO daily_revenue (revenue_date, total_amount)
SELECT order_date, SUM(amount)
FROM raw_orders
GROUP BY order_date;`
    }
  ];

  /* ============================================================
   *  LECTURES — bài giảng lý thuyết
   *  block: { t: 'p', h } | { t: 'h', h } | { t: 'list', items: [html...] }
   *         | { t: 'code', sql } | { t: 'tip', h } | { t: 'warn', h }
   * ============================================================ */
  const LECTURES = [
    {
      id: 'l1',
      level: 1,
      short: 'Nền tảng',
      title: 'Nền tảng truy vấn: SELECT, WHERE, GROUP BY & thứ tự thực thi',
      summary: 'Nắm chắc các mệnh đề đầu tiên và cách SQL "đọc" câu lệnh — nền tảng cho mọi truy vấn phân tích phía sau.',
      sections: [
        {
          id: 'l1-basics',
          title: 'Bắt đầu: bảng, cột, dòng & cách đọc Lược đồ',
          blocks: [
            { t: 'p', h: 'Dữ liệu trong lab này nằm trong một <b>cơ sở dữ liệu</b> (database) gồm nhiều <b>bảng</b> (table). Mỗi bảng giống một trang tính: có các <b>cột</b> (column) là tên thông tin, và các <b>dòng</b> (row) là từng bản ghi cụ thể. Ví dụ bảng <code>customers</code> có cột <code>first_name</code>, <code>country</code>, <code>signup_date</code>…; mỗi dòng là một khách hàng.' },
            { t: 'p', h: 'Trước khi viết bất kỳ truy vấn nào, hãy mở tab <b>Lược đồ</b> ở sidebar: bấm vào tên bảng để xem bảng có những cột nào và 5 dòng dữ liệu mẫu. Đây là bước "đọc đề" của người làm dữ liệu — biết tên bảng và tên cột rồi mới viết được SQL.' },
            { t: 'p', h: 'Mỗi bảng có một <b>khóa chính</b> (primary key) — cột định danh duy nhất từng dòng, không bao giờ trùng: <code>customers.customer_id</code>, <code>orders.order_id</code>, <code>products.product_id</code>. Một bảng trỏ sang bảng khác bằng <b>khóa ngoại</b> (foreign key) — cột mang giá trị của khóa chính bảng kia: <code>orders.customer_id</code> trỏ tới <code>customers.customer_id</code>, <code>order_items.order_id</code> trỏ tới <code>orders.order_id</code>.' },
            { t: 'p', h: 'Chính cặp khóa này quyết định cách nối bảng: điều kiện <code>ON a.khóa_ngoại = b.khóa_chính</code>. Đọc tab <b>Lược đồ</b>, dòng mô tả có ghi <code>FK →</code> là khóa ngoại và trỏ về đâu — đó chính là đường nối bạn cần viết.' },
            { t: 'p', h: 'Mỗi cột có một <b>kiểu dữ liệu</b>, quyết định cách viết giá trị trong câu lệnh:' },
            { t: 'list', items: [
              '<code>INTEGER</code> — số nguyên, viết trần: <code>12</code>. Cột <code>is_active</code> dùng 1 = đang hoạt động, 0 = đã ngừng.',
              '<code>REAL</code> — số thực: <code>129.99</code>. Trong SQLite chia hai số nguyên vẫn ra số nguyên, nên muốn chia lấy phần lẻ phải viết <code>/ 100.0</code>.',
              '<code>TEXT</code> — chuỗi, luôn đặt trong <b>nháy đơn</b>: <code>\'Electronics\'</code>. Dùng nháy kép sẽ bị hiểu là tên cột và báo lỗi.',
              '<code>NULL</code> — "không biết giá trị", khác hoàn toàn số 0 và chuỗi rỗng; kiểm tra bằng <code>IS NULL</code>, không dùng <code>= NULL</code>.'
            ] },
            { t: 'p', h: 'Tên bảng và tên cột trong lab đều là tiếng Anh, viết thường, nối bằng dấu gạch dưới: <code>customers</code>, <code>order_items</code>, <code>signup_date</code>. Câu lệnh SQL không phân biệt hoa thường ở từ khóa (<code>select</code> và <code>SELECT</code> như nhau), nhưng quy ước là viết từ khóa bằng chữ HOA cho dễ đọc.' },
            { t: 'code', sql: "SELECT * FROM customers LIMIT 5;" },
            { t: 'p', h: 'Câu lệnh trên đọc là: "lấy mọi cột (<code>*</code>) từ bảng <code>customers</code>, chỉ 5 dòng đầu". Đây là truy vấn đầu tiên nên chạy — dùng <code>SELECT *</code> để xem dữ liệu trông thế nào. Khi đã biết mình cần cột gì thì mới liệt kê tường minh (bài sau sẽ nói vì sao).' },
            { t: 'tip', h: 'Câu lệnh kết thúc bằng dấu chấm phẩy <code>;</code>. Trong lab này bấm <b>Chạy</b> (hoặc <code>⌘/Ctrl + Enter</code>) là chạy được — nếu quên <code>;</code> thì SQLite vẫn nhận, nhưng hãy tập thói quen viết, vì công cụ thật (psql, DataGrip…) bắt buộc có.' },
            { t: 'warn', h: 'Ba lỗi hay gặp nhất khi mới bắt đầu: (1) gõ sai tên bảng hoặc tên cột — SQL không tự sửa, hãy copy đúng từ tab Lược đồ; (2) dùng nháy kép cho chuỗi: <code>"Electronics"</code> thay vì <code>\'Electronics\'</code>; (3) quên <code>FROM</code> — SQL luôn cần biết lấy dữ liệu từ bảng nào.' }
          ]
        },
        {
          id: 'l1-select',
          title: 'SELECT, WHERE, ORDER BY & LIMIT',
          blocks: [
            { t: 'p', h: '<code>SELECT</code> chọn cột, <code>WHERE</code> lọc <b>từng dòng</b>, <code>ORDER BY</code> sắp xếp và <code>LIMIT</code> cắt bớt số dòng. Đây là 4 mệnh đề xuất hiện trong gần như mọi truy vấn phân tích.' },
            { t: 'code', sql: "SELECT product_id, product_name, unit_price\nFROM products\nWHERE category = 'Electronics' AND unit_price > 100\nORDER BY unit_price DESC, product_id ASC\nLIMIT 5;" },
            { t: 'p', h: '<code>ORDER BY</code> nhận nhiều cột: khi cột đầu bằng nhau, cột sau quyết định (tie-breaker). Đặc biệt khi dùng <code>LIMIT</code>, luôn thêm tie-breaker để kết quả ổn định giữa các lần chạy — nếu không, các dòng "đồng hạng" có thể đổi chỗ ngẫu nhiên.' },
            { t: 'tip', h: 'Quy ước nghề: danh sách cột trong <code>SELECT</code> luôn viết tường minh, đúng thứ tự đề yêu cầu. Chỉ dùng <code>SELECT *</code> khi đang khám phá dữ liệu.' },
            { t: 'warn', h: 'Lỗi thường gặp: chuỗi trong SQL dùng <b>nháy đơn</b> (<code>\'Electronics\'</code>); quên <code>DESC</code> khi đề yêu cầu giảm dần; thiếu cột tie-breaker nên kết quả top-N bị lệch thứ tự.' }
          ]
        },
        {
          id: 'l1-null',
          title: 'NULL và phép so sánh ba giá trị',
          blocks: [
            { t: 'p', h: '<code>NULL</code> nghĩa là "không biết giá trị" — không phải chuỗi rỗng hay số 0. Mọi so sánh với NULL bằng <code>=</code>, <code>&lt;&gt;</code>, <code>&gt;</code> đều trả về <code>UNKNOWN</code> (không phải TRUE), nên <code>WHERE city = NULL</code> không trả dòng nào.' },
            { t: 'code', sql: "SELECT customer_id, first_name, city\nFROM customers\nWHERE city IS NULL;" },
            { t: 'p', h: 'Vì vậy hãy dùng <code>IS NULL</code> / <code>IS NOT NULL</code>. Khi tính toán, NULL "lây lan": <code>NULL + 10</code> ra NULL — xử lý bằng <code>COALESCE(col, 0)</code>. Khi đếm: <code>COUNT(*)</code> đếm mọi dòng, còn <code>COUNT(col)</code> bỏ qua NULL.' },
            { t: 'tip', h: 'SQLite sắp xếp NULL nhỏ hơn mọi giá trị khác: <code>ORDER BY col ASC</code> đưa NULL lên đầu, <code>DESC</code> đẩy xuống cuối. Các hệ quản trị khác (PostgreSQL, Oracle) có quy ước khác — luôn cẩn thận khi sắp xếp cột có NULL.' },
            { t: 'de', h: 'Trước khi viết báo cáo, luôn hỏi: <b>"NULL ở cột này nghĩa là gì?"</b> — chưa có dữ liệu, chưa cập nhật, hay lỗi từ nguồn? Ba nghĩa đó ra ba con số khác nhau. Đây là câu hỏi phải hỏi <i>người làm nghiệp vụ</i>, không tự suy ra được từ dữ liệu.' }
          ]
        },
        {
          id: 'l1-group',
          title: 'GROUP BY & hàm tổng hợp',
          blocks: [
            { t: 'p', h: '<code>GROUP BY</code> gom các dòng có cùng giá trị ở cột gom nhóm thành một nhóm, sau đó hàm tổng hợp (<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>) tính cho từng nhóm. Quy tắc: cột nào xuất hiện trong <code>SELECT</code> mà không nằm trong hàm tổng hợp thì phải có trong <code>GROUP BY</code>.' },
            { t: 'code', sql: "SELECT category,\n       COUNT(*) AS product_count,\n       ROUND(AVG(unit_price), 2) AS avg_price,\n       MIN(unit_price) AS min_price,\n       MAX(unit_price) AS max_price\nFROM products\nGROUP BY category\nORDER BY category;" },
            { t: 'p', h: '<code>ROUND(x, 2)</code> làm tròn 2 chữ số thập phân. <code>COUNT(DISTINCT col)</code> đếm số giá trị khác nhau. <code>DISTINCT</code> ở tầng <code>SELECT</code> khử dòng trùng sau khi đã tính toán — nó là việc khác với <code>GROUP BY</code>.' },
            { t: 'warn', h: 'Lỗi hay gặp: <code>COUNT(*)</code> sau <code>LEFT JOIN</code> sẽ đếm cả dòng "trống" sinh ra từ bảng phải (khách không có đơn bị tính thành 1). Muốn đếm số đơn phải viết <code>COUNT(o.order_id)</code>.' }
          ]
        },
        {
          id: 'l1-date',
          title: 'Ngày tháng & strftime',
          blocks: [
            { t: 'p', h: 'Trong SQLite, ngày được lưu dạng TEXT <code>\'YYYY-MM-DD\'</code> (hoặc <code>\'YYYY-MM-DD HH:MM:SS\'</code>) nên so sánh trực tiếp bằng <code>&lt;</code>, <code>&gt;=</code> là chính xác. Cách lọc theo tháng an toàn nhất là dùng <b>khoảng nửa mở</b> — không cần biết tháng có 28, 30 hay 31 ngày.' },
            { t: 'code', sql: "SELECT order_id, customer_id, order_date, status\nFROM orders\nWHERE order_date >= '2024-01-01'\n  AND order_date < '2024-02-01'\nORDER BY order_date, order_id;" },
            { t: 'p', h: 'Cần trích xuất tháng/năm thì dùng <code>strftime</code>: <code>strftime(\'%Y-%m\', order_date)</code> trả về <code>\'2024-01\'</code>; <code>strftime(\'%Y\', signup_date) = \'2024\'</code> lọc theo năm. Muốn cộng trừ ngày: <code>date(order_date, \'+7 days\')</code>.' },
            { t: 'tip', h: 'Với bảng lớn, lọc theo khoảng ngày (<code>&gt;= \'2024-01-01\' AND &lt; \'2025-01-01\'</code>) thân thiện với index hơn là bọc cột trong <code>strftime(...)</code> vì biểu thức trên cột làm index không dùng được.' }
          ]
        },
        {
          id: 'l1-exec',
          title: 'Thứ tự thực thi của một câu lệnh SQL',
          blocks: [
            { t: 'p', h: 'SQL không chạy theo thứ tự bạn viết. Trình tự thực thi là: <b>FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT</b>. Hiểu thứ tự này sẽ biết cái gì được dùng ở đâu:' },
            { t: 'list', items: [
              'Alias đặt trong <code>SELECT</code> (ví dụ <code>AS customers</code>) chỉ dùng được từ <code>ORDER BY</code> trở về sau — không dùng được trong <code>WHERE</code> vì WHERE chạy trước SELECT. (SQLite nới lỏng cho phép alias ở <code>GROUP BY</code>/<code>HAVING</code>.)',
              '<code>WHERE</code> lọc từng dòng trước khi gom nhóm; <code>HAVING</code> lọc theo <b>kết quả nhóm</b>. Điều kiện dùng hàm tổng hợp (<code>COUNT</code>, <code>SUM</code>…) bắt buộc nằm ở <code>HAVING</code>.',
              '<code>LIMIT</code> chạy sau cùng nên chỉ có ý nghĩa "top N" khi đi kèm <code>ORDER BY</code>.'
            ] },
            { t: 'code', sql: "SELECT country, COUNT(*) AS customers\nFROM customers\nWHERE is_active = 1        -- lọc dòng trước khi gom nhóm\nGROUP BY country\nHAVING COUNT(*) >= 2       -- lọc nhóm sau khi đếm\nORDER BY customers DESC    -- alias dùng được ở đây\nLIMIT 3;" }
          ]
        },
        {
          id: 'l1-skeleton',
          title: 'Khung mẫu một câu SELECT & cách viết comment',
          blocks: [
            { t: 'p', h: 'Mọi truy vấn phân tích đều lắp từ một khung cố định. Thứ tự <b>viết ra</b> khác thứ tự <b>thực thi</b> (mục trước đã nói về thứ tự chạy) — dưới đây là thứ tự bạn gõ:' },
            { t: 'code', sql: "-- khung mẫu: dòng nào không cần thì bỏ hẳn cả dòng\nSELECT   c.country,                    -- 1. cột muốn lấy (kèm alias)\n         COUNT(*) AS customer_count\nFROM     customers c                   -- 2. bảng nguồn + alias ngắn\nJOIN     orders o ON o.customer_id = c.customer_id   -- 3. nối thêm bảng nếu cần\nWHERE    c.is_active = 1                -- 4. lọc DÒNG (chạy trước khi gom nhóm)\nGROUP BY c.country                      -- 5. gom nhóm (nếu có hàm tổng hợp)\nHAVING   COUNT(*) >= 2                  -- 6. lọc NHÓM (dùng hàm tổng hợp)\nORDER BY customer_count DESC, c.country -- 7. sắp xếp + tie-breaker\nLIMIT    10;                            -- 8. cắt số dòng (luôn đi với ORDER BY)" },
            { t: 'p', h: '<code>-- </code> hai dấu gạch nối bắt đầu một <b>comment</b>: phần còn lại của dòng đó bị SQL bỏ qua hoàn toàn, chỉ để người đọc hiểu. Dùng để ghi <i>vì sao</i> lọc điều kiện này, hoặc tạm tắt một dòng khi đang dò lỗi. Có thể comment cả khối bằng <code>/* ... */</code>.' },
            { t: 'code', sql: "-- Câu này chỉ lấy đơn hoàn tất vì doanh thu chỉ tính khi đã giao xong\nSELECT o.order_id, o.order_date\nFROM orders o\nWHERE o.status = 'completed'\n-- AND o.order_date >= '2024-01-01'   -- tạm tắt để xem dữ liệu mọi năm\nORDER BY o.order_date DESC, o.order_id;" },
            { t: 'tip', h: 'Thứ tự viết này là lý do bạn phải quen thuộc nó: <b>FROM trước SELECT</b>. Nghĩa là hãy bắt đầu bằng câu hỏi "dữ liệu nằm ở bảng nào" rồi mới tới "tôi cần cột nào" — đúng ngược với cảm giác tự nhiên khi mới học.' },
            { t: 'warn', h: 'Sai thứ tự là lỗi cú pháp. <code>WHERE</code> phải đứng sau <code>FROM</code>/<code>JOIN</code> và trước <code>GROUP BY</code>; <code>ORDER BY</code> luôn gần cuối; <code>LIMIT</code> là mệnh đề cuối cùng. SQLite báo <code>near "WHERE": syntax error</code> khi bạn đặt sai chỗ — xem mục "Đọc lỗi và tự sửa truy vấn" ngay sau đây.' }
          ]
        },
        {
          id: 'l1-debug',
          title: 'Đọc lỗi và tự sửa truy vấn',
          blocks: [
            { t: 'p', h: 'Người mới hay bỏ cuộc ngay ở bước đầu tiên: gặp chữ đỏ là hoảng. Thực ra SQLite chỉ báo <b>một câu lỗi ngắn</b> và gần như luôn nói đúng nó không hiểu chỗ nào. Đọc kỹ phần sau dấu hai chấm là ra manh mối.' },
            { t: 'p', h: 'Bốn lỗi chiếm phần lớn trường hợp khi mới học:' },
            { t: 'list', items: [
              '<code>no such table: customer</code> — gõ sai <b>tên bảng</b> (thiếu <code>s</code>). Mở tab Lược đồ, copy đúng tên. Tên đúng là <code>customers</code>.',
              '<code>no such column: cutomer_id</code> — gõ sai <b>tên cột</b>, hoặc dùng cột không có trong bảng đang chọn. Câu lỗi chỉ đúng tên bạn gõ sai, nên so lại với Lược đồ.',
              '<code>near "FROM": syntax error</code> — đặt sai <b>thứ tự mệnh đề</b> hoặc quên dấu phẩy giữa hai cột. Lỗi "<code>near</code> X" nghĩa là ngay <i>trước</i> X có gì đó sai.',
              '<code>misuse of aggregate function COUNT()</code> — dùng hàm tổng hợp ở <code>WHERE</code>. Điều kiện trên <code>COUNT</code>/<code>SUM</code> phải nằm ở <code>HAVING</code>.'
            ] },
            { t: 'p', h: 'Quy trình 3 bước khi truy vấn sai mà không rõ vì sao:' },
            { t: 'list', items: [
              '<b>Khoanh vùng:</b> xoá dần các mệnh đề từ dưới lên (<code>ORDER BY</code>, <code>HAVING</code>, <code>GROUP BY</code>) rồi chạy lại. Lỗi biến mất ở đâu thì thủ phạm ở đó.',
              '<b>Tách nhỏ:</b> chạy riêng phần <code>FROM ... JOIN ...</code> với <code>SELECT *</code> để xem dữ liệu thô trông thế nào trước khi gom nhóm. Rất nhiều lỗi "sai số" thực ra là sai ở bước nối bảng.',
              '<b>Kiểm tra số dòng:</b> bọc truy vấn vào <code>SELECT COUNT(*) FROM ( ... )</code> để biết mình có bị nhân dòng (fan-out) hay không.'
            ] },
            { t: 'code', sql: "/* Khoanh vùng: bỏ dần mệnh đề để tìm chỗ gây lỗi */\n\n-- Bước 1: chỉ FROM + JOIN, xem dữ liệu thô\nSELECT *\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nLIMIT 5;" },
            { t: 'code', sql: "/* Bước 2: đếm số dòng để phát hiện fan-out */\nSELECT COUNT(*) AS so_dong\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id;" },
            { t: 'tip', h: 'Kết quả <b>không lỗi nhưng sai</b> (chạy được mà số liệu không khớp) khó hơn lỗi cú pháp. Khi đó dùng chính công cụ của lab: bảng <b>Kết quả mong đợi</b> để đối chiếu số dòng, và phần <b>Gợi ý chỗ lệch</b> sau khi chạy — nó chỉ ra dòng thiếu/dòng thừa/giá trị lệch cụ thể.' },
            { t: 'warn', h: 'Đừng sửa nhiều thứ một lúc. Mỗi lần chạy chỉ đổi <b>một</b> chỗ rồi xem kết quả — nếu đổi 3 chỗ cùng lúc mà vẫn sai thì bạn không biết chỗ nào gây ra. Đây là thói quen tách biệt người mới với người làm nghề.' }
          ]
        }
      ]
    },
    {
      id: 'l2',
      level: 2,
      short: 'JOIN & Tổng hợp',
      title: 'JOIN & tổng hợp trên nhiều bảng',
      summary: 'Ghép bảng đúng cách (INNER/LEFT JOIN, anti-join), tính doanh thu và kiểm soát fan-out khi tổng hợp.',
      sections: [
        {
          id: 'l2-join',
          title: 'INNER JOIN vs LEFT JOIN',
          blocks: [
            { t: 'p', h: '<code>INNER JOIN</code> chỉ giữ các dòng khớp ở <b>cả hai</b> bảng. <code>LEFT JOIN</code> giữ toàn bộ dòng bảng trái; chỗ không khớp sẽ được điền <code>NULL</code> từ bảng phải. Luôn viết điều kiện nối ở <code>ON</code> và đặt alias ngắn để truy vấn dễ đọc.' },
            { t: 'code', sql: "-- INNER JOIN: chỉ giữ khách CÓ đơn (đơn không có khách cũng bị loại)\nSELECT c.customer_id, c.first_name, c.last_name, o.order_id, o.order_date\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nORDER BY c.customer_id, o.order_id\nLIMIT 10;" },
            { t: 'p', h: 'Viết <code>JOIN</code> trơn cũng chính là <code>INNER JOIN</code> — SQL hiểu hai cách như nhau. Nhưng khi trong cùng một truy vấn có cả hai loại, viết rõ <code>INNER JOIN</code> / <code>LEFT JOIN</code> giúp người đọc biết ngay bảng nào có thể mất dòng.' },
            { t: 'de', h: 'Lỗi nghề hay làm hỏng báo cáo mà <b>không hề báo lỗi</b>: viết <code>LEFT JOIN</code> rồi lọc điều kiện của bảng phải ở <code>WHERE</code>. Ví dụ <code>LEFT JOIN orders o ... WHERE o.status = \'completed\'</code> — điều kiện này loại bỏ mọi dòng có <code>o.status</code> NULL, nên LEFT JOIN âm thầm thành INNER JOIN và <b>mất các khách chưa có đơn</b>. Muốn giữ chúng thì đưa điều kiện vào <code>ON</code>: <code>LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = \'completed\'</code>.' },
            { t: 'code', sql: "SELECT c.customer_id, c.first_name, c.last_name, COUNT(o.order_id) AS order_count\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.first_name, c.last_name\nORDER BY order_count DESC, c.customer_id;" },
            { t: 'p', h: 'Vì khách không có đơn vẫn được giữ lại, phải đếm <code>COUNT(o.order_id)</code> (bỏ NULL) — viết <code>COUNT(*)</code> sẽ tính khách chưa mua thành 1 đơn. Lưu ý: đơn có <code>customer_id NULL</code> (khách vãng lai) sẽ biến mất khi INNER JOIN với <code>customers</code> — muốn giữ thì LEFT JOIN ngược từ bảng <code>orders</code>.' },
            { t: 'p', h: 'Ghép tên khách từ hai cột bằng toán tử nối chuỗi <code>||</code>: <code>first_name || \' \' || last_name</code> ra <code>\'An Nguyen\'</code>. Trong SQLite đây là phép nối chuỗi chuẩn (không phải <code>+</code>), và <code>NULL || \'x\'</code> vẫn ra <code>NULL</code> — cần <code>COALESCE(first_name, \'\')</code> nếu cột có thể NULL.' },
            { t: 'code', sql: "SELECT o.order_id, o.order_date,\n       c.first_name || ' ' || c.last_name AS customer_name,\n       o.status\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nORDER BY o.order_date DESC, o.order_id DESC\nLIMIT 10;" },
            { t: 'warn', h: 'Đừng nối bảng bằng kiểu cũ <code>FROM a, b WHERE a.id = b.id</code>: quên điều kiện sẽ thành CROSS JOIN (tích Descartes) làm số dòng nhân lên hàng nghìn lần. Luôn dùng cú pháp <code>JOIN ... ON</code>.' }
          ]
        },
        {
          id: 'l2-antijoin',
          title: 'Anti-join: tìm những thứ "chưa từng"',
          blocks: [
            { t: 'p', h: 'Câu hỏi "khách chưa từng đặt hàng", "sản phẩm chưa từng bán" được giải bằng <b>anti-join</b>: <code>LEFT JOIN</code> rồi lọc <code>IS NULL</code> ở cột khóa của bảng phải.' },
            { t: 'code', sql: "SELECT c.customer_id, c.first_name, c.last_name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL\nORDER BY c.customer_id;" },
            { t: 'p', h: 'Cách tương đương là <code>NOT EXISTS</code> (xem bài giảng cấp 3) — thường rõ nghĩa và an toàn hơn. Hãy tránh <code>NOT IN (SELECT ...)</code>: nếu subquery trả về bất kỳ NULL nào, <code>x NOT IN (...)</code> luôn UNKNOWN và kết quả rỗng.' },
            { t: 'tip', h: 'Quy tắc nhớ: "chưa từng" = anti-join; "từng có" = semi-join (<code>EXISTS</code> hoặc <code>JOIN + DISTINCT</code>).' }
          ]
        },
        {
          id: 'l2-multijoin',
          title: 'JOIN nhiều bảng & công thức doanh thu',
          blocks: [
            { t: 'p', h: 'Dữ liệu bán hàng thường đi theo chuỗi <code>orders → order_items → products</code>. Doanh thu một dòng hàng = <code>quantity × unit_price × (1 − discount / 100)</code>. Trong SQLite (và nhiều hệ quản trị), chia hai số nguyên ra số nguyên (cắt phần lẻ) — nên phải chia <code>100.0</code> hoặc nhân <code>1.0</code> để có số thực.' },
            { t: 'code', sql: "SELECT p.category,\n       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS total_revenue\nFROM order_items oi\nJOIN orders o   ON o.order_id = oi.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category\nORDER BY total_revenue DESC, p.category;" },
            { t: 'p', h: 'Lọc điều kiện trạng thái trong <code>WHERE</code> <b>trước khi</b> <code>SUM</code> để chỉ cộng đơn hoàn tất. Giá phải lấy từ <code>order_items.unit_price</code> (giá tại thời điểm bán), không phải <code>products.unit_price</code> (giá hiện tại).' },
            { t: 'p', h: 'Nhìn kỹ thứ tự: <code>WHERE o.status = \'completed\'</code> chạy <b>trước</b> <code>GROUP BY</code>, nên dòng của đơn <code>pending</code>/<code>cancelled</code> bị loại hẳn trước khi cộng — <code>SUM</code> không bao giờ nhìn thấy chúng. Nếu chuyển điều kiện đó xuống <code>HAVING SUM(...) ...</code> thì đã quá muộn: nhóm được gom trên toàn bộ đơn rồi mới bị lọc, và điều kiện <code>SUM</code> áp lên cả danh mục chứ không phải từng dòng.' },
            { t: 'warn', h: 'Lỗi kinh điển <b>fan-out</b>: JOIN thêm bảng ở quan hệ 1-n (ví dụ <code>payments</code> — một đơn trả nhiều lần) làm mỗi dòng hàng bị lặp theo số lần thanh toán, doanh thu bị nhân lên. Cách chống: tổng hợp từng bảng về mức 1 dòng/khóa trong CTE rồi mới JOIN, hoặc kiểm tra số dòng sau mỗi lần JOIN.' },
            { t: 'de', h: 'Fan-out là lỗi <b>nguy hiểm nhất</b> trong nghề vì câu SQL vẫn chạy, vẫn trả số, chỉ là số sai — và thường sai theo hướng phóng đại. Thói quen bắt buộc: sau mỗi lần thêm một JOIN, chạy <code>SELECT COUNT(*)</code> để so với trước. Nếu số dòng tăng vượt dự đoán, dừng lại và tìm hiểu quan hệ bảng trước khi viết tiếp.' }
          ]
        },
        {
          id: 'l2-having',
          title: 'WHERE, GROUP BY, HAVING: lọc dòng vs lọc nhóm',
          blocks: [
            { t: 'p', h: '<code>WHERE</code> chọn dòng <b>trước</b> khi gom nhóm; <code>HAVING</code> chọn nhóm <b>sau</b> khi đã tính tổng hợp. Đề kiểu "khách có từ 3 đơn trở lên" bắt buộc dùng <code>HAVING COUNT(*) &gt;= 3</code>.' },
            { t: 'code', sql: "SELECT c.customer_id, c.first_name, c.last_name, COUNT(*) AS completed_orders\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\nGROUP BY c.customer_id, c.first_name, c.last_name\nHAVING COUNT(*) >= 3\nORDER BY completed_orders DESC, c.customer_id;" },
            { t: 'p', h: 'Nên lọc điều kiện thường (<code>status = \'completed\'</code>) ở <code>WHERE</code> để giảm số dòng phải gom nhóm, thay vì nhét vào <code>HAVING</code>. Với điều kiện trên số tổng hợp (<code>SUM(...) &gt; 100</code>, <code>COUNT(...) &gt;= 3</code>) thì mới đặt ở <code>HAVING</code>.' },
            { t: 'p', h: 'Điều kiện trên <b>tổng tiền</b> thay vì số dòng cũng vậy — vẫn là <code>HAVING</code>:' },
            { t: 'code', sql: "SELECT p.category,\n       COUNT(DISTINCT o.order_id) AS so_don,\n       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS revenue\nFROM order_items oi\nJOIN orders o   ON o.order_id = oi.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category\nHAVING SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)) > 1000\nORDER BY revenue DESC;" },
            { t: 'p', h: 'Cách đọc dễ hơn: <code>WHERE</code> trả lời "dòng nào được tính?", <code>HAVING</code> trả lời "nhóm nào được giữ lại trong kết quả?". Khi câu hỏi có dạng "chỉ những nhóm mà tổng / đếm / trung bình… thỏa điều kiện" thì đó là <code>HAVING</code>.' },
            { t: 'tip', h: 'Đặt alias ngắn gọn cho kết quả tổng hợp (<code>AS completed_orders</code>) rồi dùng lại trong <code>ORDER BY</code> cho dễ đọc.' },
            { t: 'warn', h: 'SQLite cho phép dùng alias của cột tổng hợp trong <code>HAVING</code>, nhưng PostgreSQL và nhiều hệ khác <b>không</b> — ở đó phải lặp lại cả biểu thức (<code>HAVING SUM(...) &gt; 1000</code>). Viết lặp biểu thức là cách an toàn khi làm việc giữa nhiều hệ quản trị.' },
            { t: 'de', h: 'Trong nghề, dạng <code>HAVING</code> dùng nhiều nhất không phải lọc nhóm kinh doanh mà là <b>data-quality check</b>: <code>GROUP BY khóa HAVING COUNT(*) &gt; 1</code> để phát hiện khóa trùng. dbt <code>unique</code> test và Airflow sensor đều dùng đúng cấu trúc này. Luyện ngay ở bài <b>l2-13</b>.' }
          ]
        },
        {
          id: 'l2-agg',
          title: 'Tổng hợp theo thời gian',
          blocks: [
            { t: 'p', h: 'Gom nhóm theo tháng bằng <code>strftime(\'%Y-%m\', order_date)</code> — kết quả là chuỗi <code>\'YYYY-MM\'</code> nên <code>ORDER BY month</code> đúng thứ tự thời gian. Đây là mẫu báo cáo doanh thu theo tháng phổ biến nhất.' },
            { t: 'code', sql: "SELECT strftime('%Y-%m', o.order_date) AS month,\n       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS revenue\nFROM order_items oi\nJOIN orders o ON o.order_id = oi.order_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\nGROUP BY month\nORDER BY month;" },
            { t: 'p', h: 'Áp dụng tương tự cho bất kỳ chiều gom nhóm nào: theo phương thức thanh toán (<code>GROUP BY method</code>), theo quốc gia, theo danh mục… Nhớ lọc trạng thái trong <code>WHERE</code> và làm tròn tiền bằng <code>ROUND(..., 2)</code>.' }
          ]
        }
      ]
    },
    {
      id: 'l3',
      level: 3,
      short: 'Subquery, CTE & Set ops',
      title: 'Subquery, CTE, set operations & CASE',
      summary: 'Chia bài toán thành nhiều bước, so sánh với trung bình nhóm, lọc bằng EXISTS và xoay báo cáo bằng CASE.',
      sections: [
        {
          id: 'l3-subquery',
          title: 'Subquery & correlated subquery',
          blocks: [
            { t: 'p', h: 'Subquery là một câu <code>SELECT</code> lồng bên trong câu khác. Dạng đơn giản nhất trả về <b>một giá trị</b> (scalar subquery) — ví dụ mức trung bình chung — rồi truy vấn ngoài so sánh với nó.' },
            { t: 'code', sql: "SELECT product_name, unit_price\nFROM products\nWHERE unit_price > (SELECT AVG(unit_price) FROM products)\nORDER BY unit_price DESC;" },
            { t: 'p', h: '<b>Correlated subquery</b> tham chiếu cột của truy vấn ngoài nên được tính lại cho từng dòng — rất hợp cho câu hỏi "so với trung bình của chính nhóm mình":' },
            { t: 'code', sql: "SELECT p.product_id, p.product_name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2\n                      WHERE p2.category = p.category)\nORDER BY p.category, p.unit_price DESC;" },
            { t: 'tip', h: 'Nếu cần dùng lại cùng một kết quả trung gian nhiều lần (vừa để lọc vừa để hiển thị), hãy chuyển sang CTE hoặc window function — vừa gọn vừa không tính lại nhiều lần.' }
          ]
        },
        {
          id: 'l3-cte',
          title: 'CTE — WITH chia bài toán thành từng bước',
          blocks: [
            { t: 'p', h: '<code>WITH ten_cte AS (SELECT ...)</code> đặt tên cho một bước trung gian, sau đó truy vấn ngoài dùng như một bảng. CTE giúp "kể chuyện" theo từng bước: gom nhóm trước → lọc/tính toán sau, thay vì lồng subquery nhiều tầng khó đọc.' },
            { t: 'code', sql: "WITH customer_spend AS (\n  SELECT c.customer_id, c.first_name, c.last_name,\n         SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)) AS total_spent\n  FROM customers c\n  JOIN orders o ON o.customer_id = c.customer_id\n  JOIN order_items oi ON oi.order_id = o.order_id\n  WHERE o.status = 'completed'\n  GROUP BY c.customer_id, c.first_name, c.last_name\n)\nSELECT customer_id, first_name, last_name, ROUND(total_spent, 2) AS total_spent\nFROM customer_spend\nWHERE total_spent > (SELECT AVG(total_spent) FROM customer_spend)\nORDER BY total_spent DESC, customer_id;" },
            { t: 'p', h: 'Trong CTE, mọi cột không nằm trong hàm tổng hợp phải có trong <code>GROUP BY</code>. Ở truy vấn ngoài bạn có thể tính tỷ lệ, so với <code>AVG</code> của cả CTE, hoặc JOIN thêm bảng khác — những việc không làm được trong cùng một bước gom nhóm.' },
            { t: 'tip', h: 'Có thể khai báo nhiều CTE nối bằng dấu phẩy (<code>WITH a AS (...), b AS (SELECT ... FROM a)</code>). CTE sau tham chiếu được CTE trước.' }
          ]
        },
        {
          id: 'l3-exists',
          title: 'EXISTS & NOT EXISTS',
          blocks: [
            { t: 'p', h: '<code>EXISTS (SELECT 1 FROM ...)</code> trả về TRUE ngay khi tìm được dòng đầu tiên khớp — không quan tâm subquery chọn cột gì. Rất hợp cho câu hỏi "có ít nhất một…".' },
            { t: 'code', sql: "SELECT c.customer_id, c.first_name, c.last_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.status IN ('cancelled', 'returned')\n)\nORDER BY c.customer_id;" },
            { t: 'p', h: 'So sánh các cách: <code>JOIN + DISTINCT</code> phải sinh dòng rồi khử trùng; <code>IN (subquery)</code> gọn nhưng dễ dính bẫy NULL nếu dùng <code>NOT IN</code>; <code>EXISTS</code> thường dừng sớm và giữ đúng "1 dòng ngoài = tối đa 1 kết quả".' },
            { t: 'tip', h: '<code>NOT EXISTS (SELECT 1 ...)</code> là cách viết anti-join an toàn chuẩn mực — tương đương <code>LEFT JOIN ... WHERE ... IS NULL</code> nhưng không cần cột khóa phải NOT NULL.' }
          ]
        },
        {
          id: 'l3-setops',
          title: 'UNION, INTERSECT, EXCEPT',
          blocks: [
            { t: 'p', h: 'Các phép tập hợp xếp chồng hai kết quả có <b>cùng số cột</b> (thứ tự cột phải khớp): <code>UNION</code> hợp và khử trùng (<code>UNION ALL</code> giữ cả trùng), <code>INTERSECT</code> lấy phần chung, <code>EXCEPT</code> lấy phần có ở truy vấn trên mà không có ở truy vấn dưới.' },
            { t: 'code', sql: "SELECT c.customer_id AS customer_id, c.first_name, c.last_name\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-01-01' AND o.order_date < '2024-04-01'\nINTERSECT\nSELECT c.customer_id, c.first_name, c.last_name\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-04-01' AND o.order_date < '2024-07-01'\nORDER BY customer_id;" },
            { t: 'p', h: '<code>ORDER BY</code> đặt một lần ở cuối, áp dụng cho toàn bộ kết quả ghép — và phải dùng tên cột <b>không có tiền tố bảng</b> (đặt alias ở truy vấn đầu, ví dụ <code>AS customer_id</code>, vì SQLite không nhận <code>c.customer_id</code> trong ORDER BY của câu ghép).' },
            { t: 'p', h: '<code>EXCEPT</code> trả về phần <b>chỉ có ở truy vấn trên</b>. Đọc thành lời: "khách mua Q1 trừ đi khách mua Q2" = khách mua Q1 mà không mua Q2 — đúng bài toán khách rời bỏ, sản phẩm chưa từng bán.' },
            { t: 'code', sql: "SELECT c.customer_id AS customer_id, c.first_name, c.last_name\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-01-01' AND o.order_date < '2024-04-01'\nEXCEPT\nSELECT c.customer_id, c.first_name, c.last_name\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-04-01' AND o.order_date < '2024-07-01'\nORDER BY customer_id;" },
            { t: 'p', h: '<code>UNION ALL</code> xếp hai kết quả <b>nối tiếp</b> mà không khử trùng — đây là dạng bạn dùng nhiều nhất khi dựng bảng tổng hợp từ nhiều nguồn, vì <code>UNION</code> (khử trùng) phải sắp xếp toàn bộ kết quả nên chậm hơn hẳn. Chỉ cần khử trùng khi thực sự có thể có dòng lặp.' },
            { t: 'code', sql: "SELECT 'completed' AS status, COUNT(*) AS order_count FROM orders WHERE status = 'completed'\nUNION ALL\nSELECT 'cancelled', COUNT(*) FROM orders WHERE status = 'cancelled'\nUNION ALL\nSELECT 'pending', COUNT(*) FROM orders WHERE status = 'pending'\nORDER BY order_count DESC, status;" },
            { t: 'warn', h: '<code>INTERSECT/EXCEPT</code> so khớp trọn cả dòng (mọi cột). Nếu SELECT kèm cột dễ khác nhau (tên, địa chỉ…) kết quả có thể rỗng ngoài ý muốn — hãy chỉ chọn cột khóa định danh như <code>customer_id</code>.' }
          ]
        },
        {
          id: 'l3-case',
          title: 'CASE WHEN, pivot & conditional aggregation',
          blocks: [
            { t: 'p', h: '<code>CASE WHEN điều_kiện THEN giá_trị ... ELSE ... END</code> tạo cột phân loại hoặc biến đổi giá trị. Kết hợp với hàm tổng hợp tạo <b>conditional aggregation</b>: <code>SUM(CASE WHEN ... THEN ... ELSE 0 END)</code> tách doanh thu theo trạng thái thành các cột riêng (pivot).' },
            { t: 'code', sql: "SELECT strftime('%Y-%m', o.order_date) AS month,\n       ROUND(SUM(CASE WHEN o.status = 'completed' THEN oi.quantity * oi.unit_price * (1 - oi.discount / 100.0) ELSE 0 END), 2) AS completed_revenue,\n       ROUND(SUM(CASE WHEN o.status IN ('cancelled', 'returned') THEN oi.quantity * oi.unit_price * (1 - oi.discount / 100.0) ELSE 0 END), 2) AS lost_revenue\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\nGROUP BY month\nORDER BY month;" },
            { t: 'p', h: 'Nhớ <code>ELSE 0</code>: thiếu nó thì tháng không có trạng thái đó sẽ ra NULL thay vì 0, làm hỏng phép cộng/so sánh. Tính tỷ lệ thì nhân <code>1.0</code> để tránh chia số nguyên: <code>ROUND(completed * 1.0 / total, 2)</code>.' },
            { t: 'tip', h: 'SQLite cho phép <code>GROUP BY</code> theo alias của biểu thức CASE (<code>GROUP BY price_tier</code>). PostgreSQL/MySQL cũ hơn thì nên lặp lại biểu thức CASE trong GROUP BY.' }
          ]
        },
        {
          id: 'l3-null-coalesce',
          title: 'COALESCE & cột có thể NULL khi tính toán',
          blocks: [
            { t: 'p', h: '<code>COALESCE(a, b, ...)</code> trả về giá trị khác NULL đầu tiên — thường dùng để biến NULL thành 0 khi cộng tiền hàng với phí ship. <code>IFNULL(a, 0)</code> là dạng 2 tham số của SQLite.' },
            { t: 'code', sql: "SELECT o.order_id,\n       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS goods_amount,\n       COALESCE(o.shipping_fee, 0) AS shipping_fee,\n       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)) + COALESCE(o.shipping_fee, 0), 2) AS grand_total\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.status = 'completed'\n  AND o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\nGROUP BY o.order_id, o.shipping_fee\nORDER BY grand_total DESC, o.order_id;" },
            { t: 'warn', h: 'Cột không nằm trong hàm tổng hợp (<code>shipping_fee</code>) phải có trong <code>GROUP BY</code> — kể cả khi đã bọc <code>COALESCE</code>. Nếu không, SQLite có thể trả về giá trị tuỳ ý của nhóm.' }
          ]
        }
      ]
    },
    {
      id: 'l4',
      level: 4,
      short: 'Window & DE Patterns',
      title: 'Window Functions & các pattern kinh điển của Data Engineer',
      summary: 'Xếp hạng, so sánh theo thời gian, lũy kế, dedup log, gaps & islands và cây phân cấp — những câu hỏi phỏng vấn và công việc hằng ngày của DE.',
      sections: [
        {
          id: 'l4-window',
          title: 'Window functions: OVER là gì?',
          blocks: [
            { t: 'p', h: 'Hàm cửa sổ tính toán trên một "cửa sổ" dòng liên quan tới dòng hiện tại nhưng <b>không gộp dòng</b> như <code>GROUP BY</code>: mỗi dòng giữ nguyên và nhận thêm giá trị tính toán. Cú pháp chung: <code>ham(...) OVER (PARTITION BY nhóm ORDER BY ...)</code> — <code>PARTITION BY</code> chia nhóm, <code>ORDER BY</code> quyết định thứ tự trong nhóm.' },
            { t: 'code', sql: "SELECT employee_id,\n       first_name || ' ' || last_name AS full_name,\n       department,\n       salary,\n       DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank\nFROM employees\nORDER BY department, salary_rank, employee_id;" },
            { t: 'p', h: 'Các hàm tổng hợp cũng dùng được dạng cửa sổ: <code>AVG(salary) OVER (PARTITION BY department)</code> cho trung bình phòng ban lặp trên từng dòng — so sánh lương từng người với trung bình phòng mình trong một truy vấn duy nhất.' },
            { t: 'tip', h: 'Window function chạy <b>sau WHERE/GROUP BY</b> nên không lọc trực tiếp <code>WHERE rn = 1</code> trong cùng câu SELECT — hãy đặt vào CTE rồi lọc ở truy vấn ngoài.' },
            { t: 'de', h: 'Window function là kỹ năng <b>được hỏi nhiều nhất</b> khi phỏng vấn DE và cũng là chỗ hay bị lẫn với <code>GROUP BY</code> nhất. Khác biệt cốt lõi: <code>GROUP BY</code> <b>gộp</b> nhiều dòng thành một; window function <b>giữ nguyên số dòng</b> và thêm cột tính theo nhóm. Vì thế "top 1 mỗi nhóm" dùng window, còn "tổng doanh thu theo nhóm" dùng GROUP BY. Luyện thêm ở <code>l4-1</code> đến <code>l4-10</code>.' }
          ]
        },
        {
          id: 'l4-rank',
          title: 'ROW_NUMBER / RANK / DENSE_RANK & top-N mỗi nhóm',
          blocks: [
            { t: 'list', items: [
              '<code>ROW_NUMBER()</code>: luôn ra 1, 2, 3… khác nhau — dùng khi cần chọn đúng 1 dòng mỗi nhóm.',
              '<code>RANK()</code>: đồng hạng bằng nhau nhưng sau đó <b>nhảy số</b> (1, 1, 3).',
              '<code>DENSE_RANK()</code>: đồng hạng bằng nhau và số sau <b>liền kề</b> (1, 1, 2).'
            ] },
            { t: 'code', sql: "WITH ranked AS (\n  SELECT product_id, product_name, category, unit_price,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY unit_price DESC, product_id) AS rn\n  FROM products\n)\nSELECT product_id, product_name, category, unit_price\nFROM ranked\nWHERE rn = 1\nORDER BY category;" },
            { t: 'p', h: 'Pattern "top-N mỗi nhóm": đánh số trong CTE → lọc <code>rn &lt;= N</code> ở truy vấn ngoài. Nếu đề yêu cầu giữ mọi dòng đồng hạng thì dùng <code>RANK()</code>/<code>DENSE_RANK()</code> và lọc <code>&lt;= N</code> thay vì ROW_NUMBER.' },
            { t: 'p', h: 'Vì sao phải bọc CTE rồi lọc ở ngoài mà không lọc thẳng bằng <code>HAVING</code>? <code>HAVING</code> chạy <b>trước</b> <code>SELECT</code>, còn window function được tính <b>trong</b> <code>SELECT</code> — nên ở thời điểm <code>HAVING</code> chạy, <code>rn</code> chưa tồn tại. Viết <code>HAVING ROW_NUMBER() OVER (...) = 1</code> sẽ báo lỗi.' },
            { t: 'warn', h: 'Trong <code>ORDER BY</code> của ROW_NUMBER luôn thêm cột tie-breaker (<code>product_id</code>): khi nhiều dòng có cùng giá trị sắp xếp, "ai được chọn" là không xác định — kết quả sẽ lúc đúng lúc sai.' },
            { t: 'tip', h: 'BigQuery, Snowflake và Databricks có mệnh đề <code>QUALIFY</code> lọc được window function mà không cần CTE: <code>SELECT * FROM products QUALIFY ROW_NUMBER() OVER (PARTITION BY category ORDER BY unit_price DESC) = 1</code>. Ngắn hơn, nhưng <b>không chạy trong SQLite</b> nên lab này không dùng — hãy nhớ nó tồn tại khi đi làm với warehouse.' }
          ]
        },
        {
          id: 'l4-lag',
          title: 'LAG / LEAD: so sánh với dòng trước và sau',
          blocks: [
            { t: 'p', h: '<code>LAG(col)</code> lấy giá trị ở dòng trước đó (trong cùng partition), <code>LEAD(col)</code> lấy dòng sau. Dòng đầu nhóm không có dòng trước nên nhận <code>NULL</code>. Ứng dụng kinh điển: tăng trưởng so với kỳ trước (MoM growth).' },
            { t: 'code', sql: "WITH monthly AS (\n  SELECT strftime('%Y-%m', o.order_date) AS month,\n         SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)) AS revenue\n  FROM order_items oi\n  JOIN orders o ON o.order_id = oi.order_id\n  WHERE o.status = 'completed'\n    AND o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\n  GROUP BY month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(LAG(revenue) OVER (ORDER BY month), 2) AS prev_month_revenue,\n       ROUND((revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0\n             / LAG(revenue) OVER (ORDER BY month), 2) AS mom_growth_pct\nFROM monthly\nORDER BY month;" },
            { t: 'p', h: 'Nhân <code>100.0</code> trước khi chia để tránh phép chia nguyên. Tháng đầu tiên <code>mom_growth_pct</code> ra NULL là đúng (không có kỳ trước để so). Cùng cách này, <code>LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)</code> cho ngày đơn liền trước của từng khách.' }
          ]
        },
        {
          id: 'l4-frame',
          title: 'Running total & moving average (window frame)',
          blocks: [
            { t: 'p', h: 'Khi có <code>ORDER BY</code>, cửa sổ mặc định là "từ đầu đến dòng hiện tại" — nhưng hãy viết rõ bằng <code>ROWS BETWEEN</code> để không phụ thuộc mặc định của từng hệ quản trị. <code>UNBOUNDED PRECEDING</code> = từ đầu partition, <code>CURRENT ROW</code> = dòng hiện tại, <code>2 PRECEDING</code> = 2 dòng liền trước.' },
            { t: 'code', sql: "WITH monthly AS (\n  SELECT strftime('%Y-%m', o.order_date) AS month,\n         SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)) AS revenue\n  FROM order_items oi\n  JOIN orders o ON o.order_id = oi.order_id\n  WHERE o.status = 'completed'\n    AND o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'\n  GROUP BY month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(SUM(revenue) OVER (ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2) AS cumulative_revenue,\n       ROUND(AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3m\nFROM monthly\nORDER BY month;" },
            { t: 'p', h: '<code>SUM</code> với frame từ đầu partition → doanh thu lũy kế (running total). <code>AVG</code> với 2 dòng trước + hiện tại → trung bình động 3 tháng; các tháng đầu chưa đủ 3 dòng thì trung bình trên số dòng hiện có — đó là hành vi chuẩn.' }
          ]
        },
        {
          id: 'l4-dedup',
          title: 'Dedup: khử bản ghi trùng lặp',
          blocks: [
            { t: 'p', h: 'Khi ingest log/CDC, một sự kiện có thể xuất hiện 2 lần với <code>event_id</code> khác nhau. Cách chuẩn: xác định "khóa nghiệp vụ" (ví dụ <code>user_id, event_type, event_time</code>), dùng <code>ROW_NUMBER()</code> đánh số trong mỗi nhóm rồi giữ bản ghi số 1.' },
            { t: 'code', sql: "WITH dedup AS (\n  SELECT event_id, user_id, event_type, event_time, page,\n         ROW_NUMBER() OVER (PARTITION BY user_id, event_type, event_time\n                            ORDER BY event_id) AS rn\n  FROM user_events\n)\nSELECT event_id, user_id, event_type, event_time, page\nFROM dedup\nWHERE rn = 1\nORDER BY event_id;" },
            { t: 'p', h: 'Quy tắc chọn bản ghi giữ lại (<code>ORDER BY event_id</code> tăng dần = bản ghi sớm nhất) nên được nêu rõ trong đề bài/yêu cầu nghiệp vụ. Trong hệ thống thật, thường sắp theo <code>ingested_at DESC</code> để giữ bản ghi mới nhất — "last write wins".' },
            { t: 'tip', h: '<code>SELECT DISTINCT</code> chỉ khử dòng giống nhau trên <b>mọi</b> cột; <code>ROW_NUMBER</code> kiểm soát được trùng theo khóa nghiệp vụ và chọn được bản ghi nào giữ lại.' }
          ]
        },
        {
          id: 'l4-islands',
          title: 'Gaps & Islands: chuỗi ngày liên tiếp',
          blocks: [
            { t: 'p', h: 'Bài toán "tìm các chuỗi ngày đăng nhập/giao dịch liên tiếp" (gaps & islands). Ý tưởng chìa khóa: các ngày liên tiếp sẽ có hiệu <code>julianday(ngày) − ROW_NUMBER()</code> không đổi → chúng cùng một "nhóm". Sau đó gom nhóm để lấy ngày đầu, ngày cuối, độ dài chuỗi.' },
            { t: 'code', sql: "WITH login_days AS (\n  SELECT DISTINCT date(event_time) AS login_date\n  FROM user_events\n  WHERE user_id = 101 AND event_type = 'login'\n),\ngroups AS (\n  SELECT login_date,\n         CAST(julianday(login_date) AS INTEGER)\n           - ROW_NUMBER() OVER (ORDER BY login_date) AS grp\n  FROM login_days\n)\nSELECT MIN(login_date) AS island_start,\n       MAX(login_date) AS island_end,\n       COUNT(*) AS streak_length\nFROM groups\nGROUP BY grp\nORDER BY island_start;" },
            { t: 'p', h: 'Bước 1 phải <code>DISTINCT</code> ngày vì một user có thể login nhiều lần trong ngày (dữ liệu còn có bản ghi trùng). Sau khi có nhóm, <code>MIN</code>/<code>MAX</code>/<code>COUNT</code> cho ngày đầu, ngày cuối và độ dài chuỗi. Pattern này tái dùng cho chuỗi ngày có giao dịch, chuỗi tháng hoạt động...' },
            { t: 'tip', h: 'Vì sao trừ bằng <code>julianday</code> chứ không phải chuỗi: <code>julianday</code> biến ngày thành số thực tăng đúng 1 đơn vị mỗi ngày, nên phép trừ mới "đếm" được ngày liên tiếp.' }
          ]
        },
        {
          id: 'l4-dates',
          title: 'Tính toán ngày với julianday',
          blocks: [
            { t: 'p', h: 'SQLite không có kiểu DATE riêng — ngày là chuỗi. Để trừ hai ngày: <code>julianday(ngày1) - julianday(ngày2)</code> cho số ngày (kèm phần lẻ); bọc <code>CAST(... AS INTEGER)</code> để cắt thành số ngày nguyên.' },
            { t: 'code', sql: "WITH first_orders AS (\n  SELECT o.customer_id, o.order_date AS first_order_date,\n         ROW_NUMBER() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id) AS rn\n  FROM orders o\n  WHERE o.customer_id IS NOT NULL\n)\nSELECT c.customer_id, c.first_name || ' ' || c.last_name AS full_name,\n       f.first_order_date,\n       CAST(julianday(f.first_order_date) - julianday(c.signup_date) AS INTEGER) AS days_since_signup\nFROM first_orders f\nJOIN customers c ON c.customer_id = f.customer_id\nWHERE f.rn = 1\nORDER BY c.customer_id;" },
            { t: 'p', h: 'Kết hợp với <code>LAG</code> để tính số ngày kể từ đơn trước. Ngoài ra SQLite có hàm <code>date</code> rất tiện: <code>date(\'2024-05-10\', \'-7 days\')</code>, <code>date(\'2024-05-10\', \'start of month\')</code>, <code>date(\'2024-05-10\', \'+1 month\')</code>.' }
          ]
        },
        {
          id: 'l4-recursive',
          title: 'Recursive CTE & cây phân cấp',
          blocks: [
            { t: 'p', h: 'Bảng nhân viên có <code>manager_id</code> tự tham chiếu chính nó → cấu trúc cây. <code>WITH RECURSIVE</code> gồm 2 phần nối bằng <code>UNION ALL</code>: <b>anchor</b> (điểm bắt đầu, ví dụ nhân viên báo cáo trực tiếp) và <b>recursive member</b> (join từ kết quả bước trước để đi xuống cấp tiếp theo).' },
            { t: 'code', sql: "WITH RECURSIVE org AS (\n  SELECT employee_id, first_name || ' ' || last_name AS full_name, department, 1 AS level\n  FROM employees\n  WHERE manager_id = 2\n  UNION ALL\n  SELECT e.employee_id, e.first_name || ' ' || e.last_name, e.department, org.level + 1\n  FROM employees e\n  JOIN org ON e.manager_id = org.employee_id\n)\nSELECT employee_id, full_name, department, level\nFROM org\nORDER BY level, employee_id;" },
            { t: 'p', h: 'Anchor không được chứa <code>UNION</code>, và recursive member chỉ được tham chiếu bảng CTE đúng một lần (không dùng ở mệnh đề phụ). Kết quả có thêm cột <code>level</code> để biết độ sâu từng cấp.' },
            { t: 'warn', h: 'Nếu dữ liệu có vòng lặp (A quản lý B và B quản lý A), truy vấn đệ quy sẽ chạy vô hạn. Trong hệ thống thật hãy thêm điều kiện chặn <code>AND org.level &lt; 10</code> hoặc cột path để phát hiện chu trình.' }
          ]
        },
        {
          id: 'l4-de-readiness',
          title: 'Học kỹ gì để sẵn sàng cho role Data Engineer',
          blocks: [
            { t: 'p', h: 'SQL chỉ là <b>một</b> kỹ năng của Data Engineer. Mục này tổng hợp những gì trong lab cần học <b>kỹ hơn mức "biết viết"</b> — vì đi làm sẽ phải chịu trách nhiệm về số liệu người khác dùng để ra quyết định. Đọc hết rồi quay lại luyện đúng những bài tương ứng.' },
            { t: 'h', h: '1. Đúng ngữ nghĩa JOIN — sai ở đây là sai toàn bộ báo cáo' },
            { t: 'p', h: 'Đây là nhóm lỗi gây thiệt hại nhiều nhất trong nghề, vì câu SQL vẫn chạy và vẫn ra số — chỉ là số sai. Khi làm thật, không ai nhìn ra ngay.' },
            { t: 'list', items: [
              '<b>Fan-out</b> — JOIN bảng 1-n làm nhân dòng, doanh thu bị nhân lên. Luyện: <code>l2-5</code>, <code>l2-12</code>. Mẹo kiểm tra: luôn <code>COUNT(*)</code> trước và sau mỗi lần JOIN thêm bảng.',
              '<b>LEFT JOIN rồi lọc ở WHERE</b> — biến LEFT JOIN thành INNER JOIN mà không biết. Điều kiện trên bảng phải phải đặt ở <code>ON</code>, không phải <code>WHERE</code>. Luyện: <code>l2-2</code>, <code>l2-6</code>.',
              '<b>COUNT(*) sau LEFT JOIN</b> — khách không có đơn bị đếm thành 1. Phải dùng <code>COUNT(col_của_bảng_phải)</code>. Luyện: <code>l2-2</code>.',
              '<b>NOT IN với NULL</b> — subquery có NULL làm kết quả rỗng. Dùng <code>NOT EXISTS</code>. Luyện: <code>l2-6</code>, <code>l3-8</code>.'
            ] },
            { t: 'de', h: 'Trong nghề, người ta kiểm tra fan-out bằng <b>assertion tự động</b>: một câu <code>SELECT key, COUNT(*) FROM bảng GROUP BY key HAVING COUNT(*) &gt; 1</code> chạy sau mỗi lần build. Nếu có dòng trả về, pipeline dừng. Đây là lý do bài <code>l2-13</code> quan trọng hơn vẻ ngoài của nó — nó chính là hình dạng của mọi data-quality test.' },
            { t: 'h', h: '2. Hiểu NULL ở mọi tầng — nguồn gốc của phần lớn số liệu "lệch mà không biết vì sao"' },
            { t: 'list', items: [
              '<code>NULL</code> không bằng chính nó; mọi so sánh với NULL ra UNKNOWN. Luyện: <code>l1-6</code>.',
              'NULL "lây": <code>NULL + 10</code> là NULL — dùng <code>COALESCE</code>. Luyện: <code>l3-9</code>.',
              '<code>COUNT(*)</code> vs <code>COUNT(col)</code> vs <code>SUM(col)</code> xử lý NULL khác nhau. Luyện: <code>l1-8</code>.',
              'Aggregate bỏ qua NULL: <code>AVG(col)</code> chia cho số dòng <b>có giá trị</b>, không phải tổng số dòng.'
            ] },
            { t: 'de', h: 'Câu hỏi phải hỏi trước khi viết bất kỳ báo cáo nào: <b>"NULL ở cột này nghĩa là gì?"</b> — chưa có dữ liệu? chưa cập nhật? hay bị lỗi nguồn? Ba nghĩa đó ra ba con số khác nhau, và stakeholder sẽ không nói cho bạn biết.' },
            { t: 'h', h: '3. Phân biệt "dữ liệu nào" với "dữ liệu lúc nào" — phần DE thuần không có trong SQL thuần' },
            { t: 'list', items: [
              '<b>Idempotency</b>: chạy lại pipeline 1 lần hay 10 lần phải ra cùng kết quả. Đây là lý do <code>DELETE</code> rồi <code>INSERT</code> theo phân vùng an toàn hơn <code>INSERT</code> nối tiếp.',
              '<b>Incremental load</b>: chỉ xử lý dữ liệu mới thay vì quét cả bảng. Cần cột mốc tin cậy (<code>updated_at</code>) — và cột đó thường <b>không</b> đáng tin bằng bạn tưởng.',
              '<b>Partition</b>: chia dữ liệu theo ngày/tháng để giảm lượng quét. Lọc trên cột partition là điều kiện sống còn với bảng lớn.',
              '<b>Late-arriving data</b>: dữ liệu về muộn làm báo cáo hôm qua sai. Thiết kế phải cho phép chạy lại quá khứ.'
            ] },
            { t: 'de', h: 'Bốn điểm trên <b>không thể</b> luyện được trong lab này vì lab chỉ có dữ liệu tĩnh một snapshot. Nhưng biết chúng tồn tại sẽ đổi cách bạn viết SQL ngay từ bây giờ: thay vì nghĩ "làm sao ra số đúng", bắt đầu nghĩ "làm sao ra số đúng <i>lần nào cũng vậy</i>".' },
            { t: 'h', h: '4. Đọc được SQL của người khác — kỹ năng bị đánh giá thấp nhất' },
            { t: 'p', h: 'Ngày đi làm bạn sẽ đọc SQL nhiều hơn viết. Một CTE 200 dòng không comment là chuyện thường. Học cách <b>đọc từ trong ra</b>: bắt đầu từ CTE gần nhất với bảng gốc, chạy từng CTE một, xem số dòng thay đổi thế nào sau mỗi bước.' },
            { t: 'list', items: [
              'Tập thói quen comment <i>vì sao</i> lọc điều kiện đó — xem mục <b>Khung mẫu &amp; comment</b>.',
              'Đặt tên CTE theo nghĩa nghiệp vụ (<code>completed_orders</code>) chứ không theo kỹ thuật (<code>cte2</code>).',
              'Mỗi bước biến đổi một việc, đặt tên được — nếu không đặt được tên thì bước đó đang làm quá nhiều.'
            ] },
            { t: 'h', h: '5. Ngoài SQL — những thứ sẽ bị hỏi trong phỏng vấn DE' },
            { t: 'list', items: [
              '<b>Mô hình dữ liệu</b>: chuẩn hóa (OLTP) vs star schema (OLAP), fact/dimension, slowly changing dimension.',
              '<b>Storage &amp; file format</b>: Parquet vs CSV, nén, vì sao columnar nhanh hơn cho phân tích.',
              '<b>Orchestration</b>: Airflow/dbt — DAG, dependency, retry, backfill.',
              '<b>Chất lượng dữ liệu</b>: test, monitoring, alert khi pipeline ra 0 dòng bất thường.',
              '<b>Python</b>: pandas/PySpark cho phần biến đổi mà SQL làm không tiện.'
            ] },
            { t: 'de', h: 'Đừng học hết cùng lúc. Thứ tự hiệu quả nhất: <b>SQL đúng ngữ nghĩa (lab này)</b> → một orchestration tool → một warehouse thật (BigQuery/Snowflake miễn phí đều có tier) → phần còn lại. Người viết SQL sai ngữ nghĩa mà biết Airflow vẫn tạo ra báo cáo sai, chỉ là tự động hơn.' },
            { t: 'tip', h: 'Tự đánh giá: nếu bạn giải thích được <b>vì sao</b> lời giải đúng (không chỉ là nó chạy ra số khớp) cho một người khác, và chỉ ra được 2 cách viết sai vẫn cho kết quả "trông hợp lý" — bạn đã sẵn sàng cho phần SQL của công việc DE.' }
          ]
        },
        {
          id: 'l4-cheatsheet',
          title: 'Cheatsheet: bảng tra cứu nhanh',
          blocks: [
            { t: 'p', h: 'Trang gom lại những gì đã học, để mở ra khi làm việc thật thay vì đọc lại từ đầu. Mỗi dòng là một pattern hoàn chỉnh — copy rồi thay tên bảng/cột.' },
            { t: 'h', h: 'Nền tảng' },
            { t: 'list', items: [
              'Lọc dòng: <code>WHERE col = \'x\' AND col2 &gt;= 5</code> · khoảng nửa mở cho ngày: <code>&gt;= \'2024-01-01\' AND &lt; \'2025-01-01\'</code>',
              'Xử lý NULL: <code>IS NULL</code> / <code>IS NOT NULL</code> · thay giá trị: <code>COALESCE(col, 0)</code>',
              'Đếm: <code>COUNT(*)</code> đếm dòng · <code>COUNT(col)</code> bỏ NULL · <code>COUNT(DISTINCT col)</code> đếm giá trị khác nhau',
              'Thứ tự viết: <code>SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT</code>; thực thi: <code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</code>'
            ] },
            { t: 'h', h: 'Nối bảng' },
            { t: 'list', items: [
              '<code>INNER JOIN b ON b.fk = a.pk</code> — chỉ giữ dòng khớp · <code>LEFT JOIN</code> — giữ hết bảng trái, điền NULL bên phải',
              'Anti-join (chưa từng): <code>LEFT JOIN ... WHERE b.pk IS NULL</code> · semi-join (từng có): <code>WHERE EXISTS (SELECT 1 FROM ...)</code>',
              'Fan-out: JOIN bảng 1-n (vd <code>payments</code>) làm nhân dòng → tổng hợp về 1 dòng/khóa trong CTE trước khi JOIN',
              'Tránh <code>NOT IN (subquery)</code> khi cột có thể NULL — dùng <code>NOT EXISTS</code>'
            ] },
            { t: 'h', h: 'Tổng hợp & pivot' },
            { t: 'list', items: [
              'Gom nhóm: <code>GROUP BY col</code> · lọc nhóm: <code>HAVING COUNT(*) &gt;= 3</code>',
              'Pivot (mỗi trạng thái một cột): <code>SUM(CASE WHEN status = \'completed\' THEN 1 ELSE 0 END)</code>',
              'Tỷ lệ %: <code>ROUND(SUM(CASE WHEN ok THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2)</code>',
              'Theo tháng/năm: <code>strftime(\'%Y-%m\', date_col)</code>'
            ] },
            { t: 'h', h: 'Window functions' },
            { t: 'list', items: [
              'Xếp hạng: <code>ROW_NUMBER()</code> (không trùng) · <code>RANK()</code> (đồng hạng, có lỗ) · <code>DENSE_RANK()</code> (đồng hạng, không lỗ)',
              'Top-N mỗi nhóm: <code>ROW_NUMBER() OVER (PARTITION BY grp ORDER BY val DESC)</code> trong CTE rồi lọc <code>WHERE rn &lt;= N</code>',
              'So với dòng trước/sau: <code>LAG(val, 1) OVER (PARTITION BY grp ORDER BY d)</code> · <code>LEAD(...)</code>',
              'Lũy kế: <code>SUM(val) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)</code>',
              'Trung bình động: <code>AVG(val) OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code>',
              'Dedup: <code>ROW_NUMBER() OVER (PARTITION BY khóa ORDER BY thời_gian DESC)</code> rồi lọc <code>rn = 1</code>'
            ] },
            { t: 'h', h: 'Pattern tổng hợp' },
            { t: 'list', items: [
              'Gaps & islands (chuỗi ngày liền): <code>julianday(ngày) − ROW_NUMBER()</code> không đổi → <code>GROUP BY</code> nhóm đó, lấy <code>MIN</code>/<code>MAX</code>/<code>COUNT</code>',
              'Cây phân cấp: <code>WITH RECURSIVE</code> + anchor <code>UNION ALL</code> recursive member join lại chính CTE',
              'Chênh lệch ngày: <code>CAST(julianday(a) - julianday(b) AS INTEGER)</code>',
              'Thứ tự ổn định: luôn có tie-breaker — <code>ORDER BY score DESC, id ASC</code>'
            ] },
            { t: 'tip', h: 'Khi gặp bài toán mới: (1) xác định dữ liệu ở bảng nào, (2) cần gom nhóm theo gì, (3) có cần so sánh trong nhóm không (→ window function), (4) viết từ <code>FROM</code> lên. Đa số câu hỏi phỏng vấn SQL đều rơi vào một trong các pattern trên.' }
          ]
        }
      ]
    }
  ];

  /* Bài giảng nên đọc lại cho từng bài tập (danh sách section id) */
  const READING = {
    'l1-1': ['l1-basics', 'l1-select', 'l1-skeleton', 'l1-debug'],
    'l1-2': ['l1-basics', 'l1-select', 'l1-skeleton', 'l1-debug'],
    'l1-3': ['l1-basics', 'l1-date', 'l1-skeleton', 'l1-debug'],
    'l1-4': ['l1-basics', 'l1-select', 'l1-skeleton', 'l1-debug'],
    'l1-5': ['l1-basics', 'l1-group', 'l1-skeleton', 'l1-debug'],
    'l1-6': ['l1-basics', 'l1-null', 'l1-skeleton', 'l1-debug'],
    'l1-7': ['l1-basics', 'l1-group', 'l1-skeleton', 'l1-debug'],
    'l1-8': ['l1-basics', 'l1-group', 'l1-exec', 'l1-skeleton', 'l1-debug'],
    'l1-9': ['l1-basics', 'l1-date', 'l1-select', 'l1-skeleton', 'l1-debug'],

    'l2-1': ['l2-join'],
    'l2-2': ['l2-join'],
    'l2-3': ['l2-multijoin'],
    'l2-4': ['l2-multijoin', 'l1-group'],
    'l2-5': ['l2-multijoin', 'l2-having'],
    'l2-6': ['l2-antijoin'],
    'l2-7': ['l2-having'],
    'l2-8': ['l2-agg'],
    'l2-9': ['l2-antijoin'],
    'l2-10': ['l2-multijoin', 'l3-exists'],
    'l2-11': ['l1-group', 'l2-having'],
    'l2-12': ['l2-having'],
    'l2-13': ['l2-having', 'l4-dedup'],

    'l3-1': ['l3-cte', 'l3-subquery'],
    'l3-2': ['l3-subquery'],
    'l3-3': ['l3-setops'],
    'l3-4': ['l3-setops'],
    'l3-5': ['l3-case'],
    'l3-6': ['l3-cte', 'l3-case'],
    'l3-7': ['l3-case'],
    'l3-8': ['l3-exists'],
    'l3-9': ['l3-null-coalesce', 'l2-multijoin'],

    'l4-1': ['l4-rank', 'l4-de-readiness'],
    'l4-2': ['l4-rank', 'l4-window'],
    'l4-3': ['l4-rank', 'l3-cte'],
    'l4-4': ['l4-lag'],
    'l4-5': ['l4-frame'],
    'l4-6': ['l4-frame'],
    'l4-7': ['l4-rank', 'l4-dates'],
    'l4-8': ['l4-lag', 'l4-dates'],
    'l4-9': ['l4-dedup', 'l4-de-readiness'],
    'l4-10': ['l4-islands', 'l4-cheatsheet'],
    'l4-11': ['l4-recursive', 'l4-cheatsheet', 'l4-de-readiness'],

    'l5-1': ['l4-de-readiness'],
    'l5-2': ['l4-de-readiness']
  };

  /* Vài query mẫu cho tab Sandbox */
  const SANDBOX_SNIPPETS = [
    { name: 'Xem tất cả bảng & số dòng', sql: `SELECT 'customers' AS table_name, COUNT(*) AS rows FROM customers
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'orders', COUNT(*) FROM orders
UNION ALL SELECT 'order_items', COUNT(*) FROM order_items
UNION ALL SELECT 'payments', COUNT(*) FROM payments
UNION ALL SELECT 'employees', COUNT(*) FROM employees
UNION ALL SELECT 'user_events', COUNT(*) FROM user_events;` },
    { name: 'Doanh thu completed theo danh mục', sql: `SELECT p.category,
       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS revenue
FROM order_items oi
JOIN orders o   ON o.order_id = oi.order_id
JOIN products p ON p.product_id = oi.product_id
WHERE o.status = 'completed'
GROUP BY p.category
ORDER BY revenue DESC;` },
    { name: 'Top 5 khách chi tiêu nhiều nhất', sql: `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS full_name,
       ROUND(SUM(oi.quantity * oi.unit_price * (1 - oi.discount / 100.0)), 2) AS total_spent
FROM customers c
JOIN orders o      ON o.customer_id = c.customer_id
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status = 'completed'
GROUP BY c.customer_id
ORDER BY total_spent DESC
LIMIT 5;` },
    { name: 'Sơ đồ quản lý nhân viên', sql: `SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.department,
       m.first_name || ' ' || m.last_name AS manager
FROM employees e
LEFT JOIN employees m ON m.employee_id = e.manager_id
ORDER BY e.employee_id;` }
  ];

  const DATA = {
    SCHEMA_SQL,
    SEED_SQL,
    TABLES,
    LEVELS,
    EXERCISES,
    LECTURES,
    READING,
    SANDBOX_SNIPPETS
  };

  root.SQLPracticeData = DATA;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
