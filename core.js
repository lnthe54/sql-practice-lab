/*
 * SQL Practice Lab — logic thuần (không phụ thuộc DOM):
 * tạo DB từ snapshot, chạy truy vấn, so khớp kết quả với đáp án.
 */
(function (root) {
  'use strict';

  /** Tạo DB mới từ schema + seed, trả về snapshot bytes (Uint8Array). */
  function createSnapshot(SQL, data) {
    const db = new SQL.Database();
    try {
      db.run(data.SCHEMA_SQL);
      db.run(data.SEED_SQL);
      return db.export();
    } finally {
      db.close();
    }
  }

  /**
   * Chạy SQL trên một DB tạm tạo từ snapshot (không ảnh hưởng dữ liệu gốc).
   * Trả về { columns, rows } của result set cuối cùng, hoặc ném Error nếu SQL sai.
   */
  function runQuery(SQL, snapshot, sql) {
    const db = new SQL.Database(snapshot);
    try {
      const results = db.exec(sql);
      let last = null;
      for (const r of results) {
        if (r && r.columns && r.columns.length > 0) last = r;
      }
      if (!last) {
        return { columns: [], rows: [] };
      }
      return { columns: last.columns, rows: last.values };
    } finally {
      db.close();
    }
  }

  /* ---------------- so khớp kết quả ---------------- */

  function round6(n) {
    const r = Math.round(n * 1e6) / 1e6;
    return Object.is(r, -0) ? 0 : r;
  }

  function isNumericString(s) {
    if (typeof s !== 'string') return false;
    const t = s.trim();
    if (t === '') return false;
    return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t);
  }

  function toNumber(v) {
    if (typeof v === 'number') return v;
    if (isNumericString(v)) return Number(v.trim());
    return null;
  }

  function cellsEqual(a, b) {
    if (a === null || a === undefined || b === null || b === undefined) {
      return (a === null || a === undefined) && (b === null || b === undefined);
    }
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) && Number.isNaN(b)) return true;
      const tol = 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
      return Math.abs(a - b) <= tol;
    }
    if (typeof a === 'number' || typeof b === 'number' || isNumericString(a) || isNumericString(b)) {
      const na = toNumber(a);
      const nb = toNumber(b);
      if (na !== null && nb !== null) {
        if (Number.isNaN(na) && Number.isNaN(nb)) return true;
        const tol = 1e-6 * Math.max(1, Math.abs(na), Math.abs(nb));
        return Math.abs(na - nb) <= tol;
      }
      return false;
    }
    if (typeof a !== typeof b) return String(a) === String(b);
    return a === b;
  }

  function cellKey(v) {
    if (v === null || v === undefined) return 'z';
    if (typeof v === 'number') return 'n' + round6(v);
    if (isNumericString(v)) return 'n' + round6(Number(v.trim()));
    return 's' + String(v);
  }

  function rowKey(row) {
    return row.map(cellKey).join('\u0001');
  }

  /**
   * So khớp multiset 2 tập dòng: trả về các dòng có trong expected nhưng thiếu
   * ở actual (missing) và các dòng actual thừa so với expected (extra).
   */
  function multisetDiff(expRows, actRows) {
    const actMap = new Map();
    for (const row of actRows) {
      const k = rowKey(row);
      actMap.set(k, (actMap.get(k) || 0) + 1);
    }
    const missing = [];
    for (const row of expRows) {
      const k = rowKey(row);
      const n = actMap.get(k) || 0;
      if (n > 0) actMap.set(k, n - 1);
      else missing.push(row);
    }

    const expMap = new Map();
    for (const row of expRows) {
      const k = rowKey(row);
      expMap.set(k, (expMap.get(k) || 0) + 1);
    }
    const extra = [];
    for (const row of actRows) {
      const k = rowKey(row);
      const n = expMap.get(k) || 0;
      if (n > 0) expMap.set(k, n - 1);
      else extra.push(row);
    }
    return { missing, extra };
  }

  /**
   * So sánh kết quả người dùng với đáp án.
   * ordered = true: phải đúng thứ tự từng dòng.
   * ordered = false: chỉ cần đúng tập (multiset) dòng, thứ tự tuỳ ý.
   * Trả về { equal, reason?, details? }.
   *   reason: 'columns' | 'rowcount' | 'order' | 'value' | 'rows'
   *   'order' = nội dung đúng nhưng lệch thứ tự (chỉ xảy ra với bài ordered)
   */
  function compareResults(expected, actual, ordered) {
    const expRows = expected.rows;
    const actRows = actual.rows;

    if (expected.columns.length !== actual.columns.length) {
      return {
        equal: false,
        reason: 'columns',
        details: { expectedCols: expected.columns.length, actualCols: actual.columns.length }
      };
    }

    const diff = multisetDiff(expRows, actRows);
    const sameContent = diff.missing.length === 0 && diff.extra.length === 0;

    if (ordered) {
      if (expRows.length !== actRows.length) {
        return {
          equal: false,
          reason: 'rowcount',
          details: {
            expectedRows: expRows.length,
            actualRows: actRows.length,
            missing: diff.missing,
            extra: diff.extra
          }
        };
      }
      let firstDiff = null;
      for (let r = 0; r < expRows.length && !firstDiff; r++) {
        for (let c = 0; c < expRows[r].length; c++) {
          if (!cellsEqual(expRows[r][c], actRows[r][c])) {
            firstDiff = { row: r, col: c, expectedValue: expRows[r][c], actualValue: actRows[r][c] };
            break;
          }
        }
      }
      if (!firstDiff) return { equal: true };

      if (sameContent) {
        return {
          equal: false,
          reason: 'order',
          details: {
            row: firstDiff.row,
            col: firstDiff.col,
            expectedRow: expRows[firstDiff.row],
            actualRow: actRows[firstDiff.row]
          }
        };
      }
      return {
        equal: false,
        reason: 'value',
        details: Object.assign({}, firstDiff, { missing: diff.missing, extra: diff.extra })
      };
    }

    // unordered: chỉ cần đúng multiset dòng
    if (sameContent) return { equal: true };
    return {
      equal: false,
      reason: 'rows',
      details: {
        expectedRows: expRows.length,
        actualRows: actRows.length,
        missing: diff.missing,
        extra: diff.extra
      }
    };
  }

  /* ---------------- pipeline lab: nhiều lượt trên một DB sống ---------------- */

  /**
   * Chạy một chuỗi script trên CÙNG một DB sống, theo đúng thứ tự.
   * scripts: mảng SQL — mỗi phần tử là một "lượt chạy" (một lần pipeline chạy).
   * Trả về DB đã biến đổi (caller phải close) để đọc state tiếp.
   *
   * Khác runQuery: runQuery luôn tạo DB mới từ snapshot nên mọi thay đổi bị huỷ.
   * Hàm này giữ thay đổi lại — chính là thứ cần để mô phỏng "chạy lại pipeline".
   */
  function runOnLiveDb(SQL, snapshot, scripts) {
    const db = new SQL.Database(snapshot);
    try {
      for (const sql of scripts) db.run(sql);
      return db;
    } catch (err) {
      db.close();
      throw err;
    }
  }

  /**
   * Đọc toàn bộ nội dung các bảng cần kiểm tra, dạng { bảng: {columns, rows} }.
   * Dùng để so state thay vì so result set.
   */
  function readTables(db, tableNames) {
    const out = {};
    for (const name of tableNames) {
      const res = db.exec('SELECT * FROM ' + name + ' ORDER BY 1');
      out[name] = res.length
        ? { columns: res[0].columns, rows: res[0].values }
        : { columns: [], rows: [] };
    }
    return out;
  }

  /**
   * Chạy một bài pipeline: setup một lần, rồi lặp `repeat` lần script của
   * người học — giữa các lần có thể chèn `between` (mô phỏng dữ liệu về muộn,
   * sang ngày mới…). Trả về state các bảng cần kiểm tra.
   */
  function runPipeline(SQL, snapshot, pipeline, script) {
    const db = new SQL.Database(snapshot);
    try {
      if (pipeline.setup) db.run(pipeline.setup);
      const repeat = pipeline.repeat || 1;
      for (let i = 0; i < repeat; i++) {
        if (i > 0 && pipeline.between) db.run(pipeline.between);
        db.run(script);
      }
      return readTables(db, pipeline.checkTables);
    } finally {
      db.close();
    }
  }

  /**
   * Chạy lời giải của mọi bài để tạo đáp án mong đợi (tính lúc khởi động).
   *
   * Bài thường: so result set của ex.solution.
   * Bài pipeline (có ex.pipeline): so state các bảng sau khi chạy lặp.
   */
  function computeExpectations(SQL, snapshot, exercises) {
    const map = {};
    for (const ex of exercises) {
      try {
        map[ex.id] = ex.pipeline
          ? runPipeline(SQL, snapshot, ex.pipeline, ex.solution)
          : runQuery(SQL, snapshot, ex.solution);
      } catch (err) {
        throw new Error('Lời giải của bài ' + ex.id + ' lỗi: ' + err.message);
      }
    }
    return map;
  }

  const CORE = {
    createSnapshot,
    runQuery,
    runOnLiveDb,
    readTables,
    runPipeline,
    cellsEqual,
    compareResults,
    computeExpectations
  };

  root.SQLPracticeCore = CORE;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CORE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
