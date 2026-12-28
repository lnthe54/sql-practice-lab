/* ============================================================
 * SQL Practice Lab — UI controller
 * ============================================================ */
(function () {
  'use strict';

  const DATA = window.SQLPracticeData;
  const Core = window.SQLPracticeCore;
  const PREFIX = 'sqlpractice:';
  const MAX_DISPLAY_ROWS = 500;

  const state = {
    SQL: null,
    snapshot: null,
    expectations: {},
    done: new Set(),
    currentId: null,
    activeTab: 'exercises',
    mainView: 'welcome',
    currentLecture: null,
    lectureSection: null,
    sectionIndex: {},
    sectionToExercises: {}
  };

  /* ---------------- helpers ---------------- */
  function $(id) { return document.getElementById(id); }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function saveString(key, val) {
    try { localStorage.setItem(PREFIX + key, val); } catch (e) { /* ignore */ }
  }
  function loadString(key) {
    try { return localStorage.getItem(PREFIX + key); } catch (e) { return null; }
  }
  function removeKey(key) {
    try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
  }
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function fmtVal(v) {
    if (v === null || v === undefined) return 'NULL';
    if (typeof v === 'string') return '"' + v + '"';
    return String(v);
  }

  function exerciseIndex(id) {
    return DATA.EXERCISES.findIndex(function (e) { return e.id === id; });
  }

  function currentExercise() {
    return DATA.EXERCISES[exerciseIndex(state.currentId)];
  }

  /* ---------------- SQL syntax highlighting ---------------- */
  const SQL_KEYWORDS = new Set((
    'SELECT FROM WHERE GROUP BY HAVING ORDER LIMIT OFFSET JOIN INNER LEFT RIGHT FULL OUTER CROSS ' +
    'NATURAL ON USING AS AND OR NOT IN IS NULL LIKE GLOB REGEXP MATCH ESCAPE BETWEEN EXISTS CASE WHEN ' +
    'THEN ELSE END DISTINCT ALL UNION INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE ' +
    'TABLE TEMP TEMPORARY VIEW INDEX TRIGGER DROP ALTER ADD COLUMN PRIMARY KEY FOREIGN REFERENCES ' +
    'UNIQUE CHECK DEFAULT CONSTRAINT WITH RECURSIVE OVER PARTITION ROWS RANGE PRECEDING FOLLOWING ' +
    'UNBOUNDED CURRENT ROW ASC DESC NULLS FIRST LAST TRUE FALSE IF REPLACE PRAGMA EXPLAIN QUERY PLAN ' +
    'BEGIN COMMIT ROLLBACK TRANSACTION BEFORE AFTER INSTEAD OF EACH FOR RETURNING CONFLICT DO NOTHING ' +
    'ABORT FAIL IGNORE FILTER GROUPS EXCLUDE TIES NO OTHERS COLLATE AUTOINCREMENT VACUUM ANALYZE ' +
    'ATTACH DETACH DATABASE CAST ISNULL NOTNULL'
  ).split(' '));

  const SQL_FUNCTIONS = new Set((
    'COUNT SUM AVG MIN MAX TOTAL GROUP_CONCAT ROUND ABS COALESCE IFNULL NULLIF LENGTH LOWER UPPER ' +
    'SUBSTR SUBSTRING TRIM LTRIM RTRIM INSTR PRINTF FORMAT STRFTIME DATE TIME DATETIME JULIANDAY ' +
    'UNIXEPOCH TYPEOF IIF HEX UNICODE CHAR QUOTE ZEROBLOB RANDOM RANDOMBLOB SQLITE_VERSION ' +
    'ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE NTH_VALUE CUME_DIST PERCENT_RANK ' +
    'LAST_INSERT_ROWID CHANGES'
  ).split(' '));

  function escapeSqlHtml(s) {
    return s.replace(/[&<>]/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;';
    });
  }

  function highlightSQL(sql) {
    let out = '';
    let plain = '';
    const n = sql.length;
    let i = 0;

    function flushPlain() {
      if (plain) { out += escapeSqlHtml(plain); plain = ''; }
    }
    function emit(cls, text) {
      flushPlain();
      out += '<span class="tok-' + cls + '">' + escapeSqlHtml(text) + '</span>';
    }

    while (i < n) {
      const ch = sql[i];
      const next = sql[i + 1];

      // comment dòng -- ...
      if (ch === '-' && next === '-') {
        let j = sql.indexOf('\n', i);
        if (j === -1) j = n;
        emit('com', sql.slice(i, j));
        i = j;
        continue;
      }
      // comment khối /* ... */
      if (ch === '/' && next === '*') {
        let j = sql.indexOf('*/', i + 2);
        j = j === -1 ? n : j + 2;
        emit('com', sql.slice(i, j));
        i = j;
        continue;
      }
      // chuỗi '...' (escape bằng '')
      if (ch === "'") {
        let j = i + 1;
        while (j < n) {
          if (sql[j] === "'") {
            if (sql[j + 1] === "'") { j += 2; continue; }
            j++;
            break;
          }
          j++;
        }
        emit('str', sql.slice(i, j));
        i = j;
        continue;
      }
      // định danh trong ngoặc kép / backtick / [ ]
      if (ch === '"' || ch === '`') {
        let j = i + 1;
        while (j < n) {
          if (sql[j] === ch) {
            if (sql[j + 1] === ch) { j += 2; continue; }
            j++;
            break;
          }
          j++;
        }
        emit('idq', sql.slice(i, j));
        i = j;
        continue;
      }
      if (ch === '[') {
        let j = sql.indexOf(']', i + 1);
        j = j === -1 ? n : j + 1;
        emit('idq', sql.slice(i, j));
        i = j;
        continue;
      }
      // số
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(next || ''))) {
        const m = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(sql.slice(i));
        if (m) {
          emit('num', m[0]);
          i += m[0].length;
          continue;
        }
      }
      // từ khóa / hàm / định danh
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_$]/.test(sql[j])) j++;
        const word = sql.slice(i, j);
        const upper = word.toUpperCase();
        let k = j;
        while (k < n && /\s/.test(sql[k])) k++;
        if (SQL_KEYWORDS.has(upper)) emit('kw', word);
        else if (SQL_FUNCTIONS.has(upper) || sql[k] === '(') emit('fn', word);
        else emit('id', word);
        i = j;
        continue;
      }
      // toán tử
      if ('+-*/%=<>!|&~'.indexOf(ch) !== -1) {
        let j = i + 1;
        while (j < n && j - i < 2 && '+-*/%=<>!|&~'.indexOf(sql[j]) !== -1) j++;
        emit('op', sql.slice(i, j));
        i = j;
        continue;
      }
      // dấu câu
      if ('(),;.'.indexOf(ch) !== -1) {
        emit('punct', ch);
        i++;
        continue;
      }
      plain += ch;
      i++;
    }
    flushPlain();
    return out;
  }

  // textarea -> lớp <pre> hiển thị highlight tương ứng
  const editorOverlays = new WeakMap();

  /* ---------------- DOM refs ---------------- */
  const els = {
    loading: $('loading'),
    welcomeView: $('welcomeView'),
    exerciseView: $('exerciseView'),
    sandboxView: $('sandboxView'),
    lectureView: $('lectureView'),

    exerciseList: $('exerciseList'),
    lectureList: $('lectureList'),
    schemaList: $('schemaList'),
    snippetList: $('snippetList'),

    lectureBadges: $('lectureBadges'),
    lectureTitle: $('lectureTitle'),
    lectureSummary: $('lectureSummary'),
    lectureToc: $('lectureToc'),
    lectureContent: $('lectureContent'),
    lectureBackBtn: $('lectureBackBtn'),

    exReading: $('exReading'),
    lessonBtn: $('lessonBtn'),

    progressText: $('progressText'),
    progressPct: $('progressPct'),
    progressFill: $('progressFill'),
    resetProgressBtn: $('resetProgressBtn'),

    exBadges: $('exBadges'),
    exTitle: $('exTitle'),
    exDesc: $('exDesc'),
    prevBtn: $('prevBtn'),
    nextBtn: $('nextBtn'),

    expectedDetails: $('expectedDetails'),
    expectedMeta: $('expectedMeta'),
    expectedTable: $('expectedTable'),

    gutter: $('gutter'),
    editor: $('sqlEditor'),
    editorHighlight: $('editorHighlight'),
    runBtn: $('runBtn'),
    hintBtn: $('hintBtn'),
    solutionBtn: $('solutionBtn'),
    clearBtn: $('clearBtn'),
    hintBox: $('hintBox'),
    solutionBox: $('solutionBox'),
    solutionCode: $('solutionCode'),
    useSolutionBtn: $('useSolutionBtn'),

    resultBox: $('resultBox'),
    resultStatus: $('resultStatus'),
    resultDiff: $('resultDiff'),
    resultMeta: $('resultMeta'),
    resultTable: $('resultTable'),

    sandboxGutter: $('sandboxGutter'),
    sandboxEditor: $('sandboxEditor'),
    sandboxHighlight: $('sandboxHighlight'),
    sandboxRunBtn: $('sandboxRunBtn'),
    sandboxClearBtn: $('sandboxClearBtn'),
    sandboxResultBox: $('sandboxResultBox'),
    sandboxStatus: $('sandboxStatus'),
    sandboxMeta: $('sandboxMeta'),
    sandboxTable: $('sandboxTable')
  };

  /* ---------------- table rendering ---------------- */
  function renderTable(container, result, highlight) {
    container.innerHTML = '';
    if (!result.columns || result.columns.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'table-empty';
      empty.textContent = 'Truy vấn không trả về dòng kết quả nào.';
      container.appendChild(empty);
      return;
    }

    const table = document.createElement('table');
    table.className = 'data-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const col of result.columns) {
      const th = document.createElement('th');
      th.textContent = col;
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    const total = result.rows.length;
    const limit = Math.min(total, MAX_DISPLAY_ROWS);
    for (let r = 0; r < limit; r++) {
      const tr = document.createElement('tr');
      const row = result.rows[r];
      for (let c = 0; c < row.length; c++) {
        const td = document.createElement('td');
        const v = row[c];
        if (v === null || v === undefined) {
          td.className = 'null';
          td.textContent = 'NULL';
        } else if (typeof v === 'number') {
          td.className = 'num';
          td.textContent = String(v);
        } else {
          td.className = 'str';
          td.textContent = String(v);
        }
        if (highlight && highlight.row === r && highlight.col === c) {
          td.classList.add('mismatch');
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    container.appendChild(table);

    if (total > limit) {
      const note = document.createElement('div');
      note.className = 'table-empty';
      note.textContent = '… đang hiển thị ' + limit + ' / ' + total + ' dòng.';
      container.appendChild(note);
    }
  }

  /* ---------------- sidebar ---------------- */
  function renderSidebar() {
    const pane = document.getElementById('pane-exercises');
    const scrollTop = pane ? pane.scrollTop : 0;
    els.exerciseList.innerHTML = '';
    const globalIdx = {};
    DATA.EXERCISES.forEach(function (e, i) { globalIdx[e.id] = i + 1; });

    for (const lvl of DATA.LEVELS) {
      const exs = DATA.EXERCISES.filter(function (e) { return e.level === lvl.id; });
      if (!exs.length) continue;
      const doneCount = exs.filter(function (e) { return state.done.has(e.id); }).length;

      const group = document.createElement('div');
      group.className = 'lvl-group';

      const head = document.createElement('div');
      head.className = 'lvl-head';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = 'Cấp ' + lvl.id + ' · ' + lvl.name;
      const countSpan = document.createElement('span');
      countSpan.className = 'lvl-count';
      countSpan.textContent = doneCount + '/' + exs.length;
      head.appendChild(nameSpan);
      head.appendChild(countSpan);
      group.appendChild(head);

      for (const ex of exs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ex-item' + (ex.id === state.currentId ? ' active' : '') +
          (state.done.has(ex.id) ? ' done' : '');
        btn.dataset.id = ex.id;

        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.textContent = '✓';
        btn.appendChild(dot);

        const num = document.createElement('span');
        num.className = 'ex-item-num';
        num.textContent = String(globalIdx[ex.id]).padStart(2, '0');
        btn.appendChild(num);

        const title = document.createElement('span');
        title.className = 'ex-item-title';
        title.textContent = ex.title;
        btn.appendChild(title);

        group.appendChild(btn);
      }
      els.exerciseList.appendChild(group);
    }
    if (pane) pane.scrollTop = scrollTop;
  }

  function updateSidebarActive() {
    const items = els.exerciseList.querySelectorAll('.ex-item');
    items.forEach(function (item) {
      item.classList.toggle('active', item.dataset.id === state.currentId);
    });
  }

  function updateProgress() {
    const total = DATA.EXERCISES.length;
    const done = DATA.EXERCISES.filter(function (e) { return state.done.has(e.id); }).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    els.progressText.textContent = done + ' / ' + total + ' bài';
    els.progressPct.textContent = pct + '%';
    els.progressFill.style.width = pct + '%';
  }

  /* ---------------- schema pane ---------------- */
  function renderSchemaPane() {
    els.schemaList.innerHTML = '';
    const hint = document.createElement('p');
    hint.className = 'pane-hint';
    hint.innerHTML = 'Bấm vào tên bảng để mở/đóng. Cột <b>Mô tả</b> cho biết ý nghĩa và các giá trị hợp lệ — cột nào có thể NULL cũng ghi rõ.';
    els.schemaList.appendChild(hint);
    for (const t of DATA.TABLES) {
      const card = document.createElement('details');
      card.className = 'schema-card';
      card.open = t === DATA.TABLES[0];

      const summary = document.createElement('summary');
      const name = document.createElement('span');
      name.className = 'schema-name';
      name.textContent = t.name;
      const desc = document.createElement('span');
      desc.className = 'schema-desc';
      desc.textContent = t.desc;
      summary.appendChild(name);
      summary.appendChild(desc);
      card.appendChild(summary);

      const body = document.createElement('div');
      body.className = 'schema-body';

      const colTable = document.createElement('table');
      colTable.className = 'schema-cols';
      for (const c of t.columns) {
        const tr = document.createElement('tr');
        const tdName = document.createElement('td'); tdName.textContent = c[0];
        const tdType = document.createElement('td'); tdType.textContent = c[1];
        const tdDesc = document.createElement('td'); tdDesc.textContent = c[2];
        tr.appendChild(tdName); tr.appendChild(tdType); tr.appendChild(tdDesc);
        colTable.appendChild(tr);
      }
      body.appendChild(colTable);

      const sampleLabel = document.createElement('div');
      sampleLabel.className = 'schema-sample-label';
      sampleLabel.textContent = '5 dòng mẫu';
      body.appendChild(sampleLabel);
      const sampleWrap = document.createElement('div');
      sampleWrap.className = 'table-wrap';
      try {
        const sample = Core.runQuery(state.SQL, state.snapshot,
          'SELECT * FROM ' + t.name + ' LIMIT 5');
        renderTable(sampleWrap, sample);
      } catch (e) {
        sampleWrap.textContent = 'Lỗi: ' + e.message;
      }
      body.appendChild(sampleWrap);

      card.appendChild(body);
      els.schemaList.appendChild(card);
    }
  }

  function renderSnippets() {
    els.snippetList.innerHTML = '';
    for (const sn of DATA.SANDBOX_SNIPPETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'snippet-btn';
      btn.textContent = sn.name;
      btn.addEventListener('click', function () {
        els.sandboxEditor.value = sn.sql;
        saveString('sandboxDraft', sn.sql);
        setTab('sandbox');
        syncEditor(els.sandboxEditor, els.sandboxGutter);
        els.sandboxEditor.focus();
      });
      els.snippetList.appendChild(btn);
    }
  }

  /* ---------------- tabs & views ---------------- */
  function activateTabUI(name) {
    state.activeTab = name;
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    document.getElementById('pane-exercises').classList.toggle('hidden', name !== 'exercises');
    document.getElementById('pane-lectures').classList.toggle('hidden', name !== 'lectures');
    document.getElementById('pane-schema').classList.toggle('hidden', name !== 'schema');
    document.getElementById('pane-sandbox').classList.toggle('hidden', name !== 'sandbox');
  }

  function showMainView(view) {
    state.mainView = view;
    els.welcomeView.classList.toggle('hidden', view !== 'welcome');
    els.exerciseView.classList.toggle('hidden', view !== 'exercise');
    els.lectureView.classList.toggle('hidden', view !== 'lecture');
    els.sandboxView.classList.toggle('hidden', view !== 'sandbox');
  }

  function setTab(name) {
    activateTabUI(name);
    if (name === 'sandbox') {
      showMainView('sandbox');
      syncEditor(els.sandboxEditor, els.sandboxGutter);
      els.sandboxEditor.focus();
    } else if (name === 'lectures') {
      let lectureId = state.currentLecture;
      if (!lectureId) {
        const cur = currentExercise();
        const r = cur ? readingFor(cur) : [];
        lectureId = r.length ? r[0].lectureId : DATA.LECTURES[0].id;
      }
      openLecture(lectureId, null);
    } else if (name === 'exercises') {
      if (state.currentId) {
        showMainView('exercise');
        syncEditor(els.editor, els.gutter);
      }
    }
    // tab 'schema': chỉ đổi pane bên trái, giữ nguyên màn hình chính
  }

  /* ---------------- bài giảng (lectures) ---------------- */
  function buildSectionIndex() {
    for (const lec of DATA.LECTURES) {
      lec.sections.forEach(function (sec, idx) {
        state.sectionIndex[sec.id] = {
          lectureId: lec.id,
          sectionId: sec.id,
          title: sec.title,
          lectureTitle: lec.title,
          level: lec.level,
          index: idx + 1
        };
        state.sectionToExercises[sec.id] = [];
      });
    }
    for (const ex of DATA.EXERCISES) {
      const refs = DATA.READING[ex.id] || [];
      for (const sid of refs) {
        if (state.sectionToExercises[sid]) state.sectionToExercises[sid].push(ex.id);
      }
    }
  }

  function readingFor(ex) {
    const ids = (DATA.READING && DATA.READING[ex.id]) || [];
    const out = [];
    for (const sid of ids) {
      if (state.sectionIndex[sid]) out.push(state.sectionIndex[sid]);
    }
    return out;
  }

  function renderLecturePane() {
    const pane = document.getElementById('pane-lectures');
    const scrollTop = pane ? pane.scrollTop : 0;
    els.lectureList.innerHTML = '';
    for (const lec of DATA.LECTURES) {
      const group = document.createElement('div');
      group.className = 'lecture-group';
      const head = document.createElement('div');
      head.className = 'lecture-head';
      head.textContent = 'Cấp ' + lec.level + ' · ' + lec.short;
      group.appendChild(head);
      lec.sections.forEach(function (sec, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lecture-sec' +
          (state.currentLecture === lec.id && state.lectureSection === sec.id ? ' active' : '');
        btn.dataset.lecture = lec.id;
        btn.dataset.section = sec.id;
        const num = document.createElement('span');
        num.className = 'sec-num';
        num.textContent = lec.level + '.' + (idx + 1);
        const t = document.createElement('span');
        t.textContent = sec.title;
        btn.appendChild(num);
        btn.appendChild(t);
        group.appendChild(btn);
      });
      els.lectureList.appendChild(group);
    }
    if (pane) pane.scrollTop = scrollTop;
  }

  function renderLectureBlock(parent, b) {
    if (b.t === 'p') {
      const p = document.createElement('p');
      p.className = 'lesson-p';
      p.innerHTML = b.h;
      parent.appendChild(p);
    } else if (b.t === 'h') {
      const h = document.createElement('h4');
      h.textContent = b.h;
      parent.appendChild(h);
    } else if (b.t === 'list') {
      const ul = document.createElement('ul');
      ul.className = 'lesson-list';
      for (const item of b.items) {
        const li = document.createElement('li');
        li.innerHTML = item;
        ul.appendChild(li);
      }
      parent.appendChild(ul);
    } else if (b.t === 'tip' || b.t === 'warn') {
      const div = document.createElement('div');
      div.className = b.t === 'tip' ? 'lesson-tip' : 'lesson-warn';
      div.innerHTML = b.h;
      parent.appendChild(div);
    } else if (b.t === 'de') {
      const div = document.createElement('div');
      div.className = 'lesson-de';
      const label = document.createElement('span');
      label.className = 'lesson-de-label';
      label.textContent = 'Ghi chú nghề · Data Engineer';
      div.appendChild(label);
      const body = document.createElement('div');
      body.className = 'lesson-de-body';
      body.innerHTML = b.h;
      div.appendChild(body);
      parent.appendChild(div);
    } else if (b.t === 'code') {
      const wrap = document.createElement('div');
      wrap.className = 'lesson-code';
      const bar = document.createElement('div');
      bar.className = 'lesson-code-bar';
      const lab = document.createElement('span');
      lab.textContent = 'SQL · ví dụ';
      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.className = 'lesson-run';
      runBtn.textContent = '▶ Chạy thử trong Sandbox';
      runBtn.addEventListener('click', function () { playInSandbox(b.sql); });
      bar.appendChild(lab);
      bar.appendChild(runBtn);
      const pre = document.createElement('pre');
      pre.innerHTML = highlightSQL(b.sql) + ' ';
      wrap.appendChild(bar);
      wrap.appendChild(pre);
      parent.appendChild(wrap);
    }
  }

  function renderLecture(lec) {
    const lvl = DATA.LEVELS.find(function (l) { return l.id === lec.level; });
    els.lectureBadges.innerHTML = '';
    const levelChip = document.createElement('span');
    levelChip.className = 'chip level';
    levelChip.dataset.level = String(lec.level);
    levelChip.textContent = 'Cấp ' + lec.level + ' · ' + (lvl ? lvl.name : lec.short);
    els.lectureBadges.appendChild(levelChip);
    const typeChip = document.createElement('span');
    typeChip.className = 'chip topic';
    typeChip.textContent = 'Bài giảng';
    els.lectureBadges.appendChild(typeChip);

    els.lectureTitle.textContent = lec.title;
    els.lectureSummary.textContent = lec.summary;

    els.lectureToc.innerHTML = '';
    lec.sections.forEach(function (sec, idx) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = (idx + 1) + '. ' + sec.title;
      b.addEventListener('click', function () { openLecture(lec.id, sec.id); });
      els.lectureToc.appendChild(b);
    });

    els.lectureContent.innerHTML = '';
    lec.sections.forEach(function (sec, idx) {
      const sectionEl = document.createElement('section');
      sectionEl.className = 'lecture-section';
      sectionEl.id = 'sec-' + sec.id;

      const h3 = document.createElement('h3');
      const idxSpan = document.createElement('span');
      idxSpan.className = 'sec-idx';
      idxSpan.textContent = lec.level + '.' + (idx + 1);
      const tSpan = document.createElement('span');
      tSpan.textContent = sec.title;
      h3.appendChild(idxSpan);
      h3.appendChild(tSpan);
      sectionEl.appendChild(h3);

      for (const b of sec.blocks) renderLectureBlock(sectionEl, b);

      const related = state.sectionToExercises[sec.id] || [];
      if (related.length) {
        const rel = document.createElement('div');
        rel.className = 'section-related';
        const label = document.createElement('span');
        label.textContent = '🏋️ Luyện tập:';
        rel.appendChild(label);
        for (const exId of related) {
          const ex = DATA.EXERCISES.find(function (e) { return e.id === exId; });
          if (!ex) continue;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ex-chip';
          b.textContent = ex.title;
          b.addEventListener('click', function () { selectExercise(ex.id); });
          rel.appendChild(b);
        }
        sectionEl.appendChild(rel);
      }
      els.lectureContent.appendChild(sectionEl);
    });
  }

  function openLecture(lectureId, sectionId) {
    const lec = DATA.LECTURES.find(function (l) { return l.id === lectureId; });
    if (!lec) return;
    state.currentLecture = lec.id;
    state.lectureSection = sectionId || null;
    activateTabUI('lectures');
    showMainView('lecture');
    renderLecture(lec);
    renderLecturePane();
    if (sectionId) {
      const target = document.getElementById('sec-' + sectionId);
      if (target) {
        window.scrollTo({ top: 0 });
        requestAnimationFrame(function () {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }

  function playInSandbox(sql) {
    els.sandboxEditor.value = sql;
    saveString('sandboxDraft', sql);
    activateTabUI('sandbox');
    showMainView('sandbox');
    syncEditor(els.sandboxEditor, els.sandboxGutter);
    runSandbox();
    window.scrollTo({ top: 0 });
  }

  /* ---------------- editor ---------------- */
  function syncEditor(textarea, gutter) {
    // dòng số
    const lines = textarea.value.split('\n').length;
    let nums = '';
    for (let i = 1; i <= lines; i++) nums += i + (i < lines ? '\n' : '');
    gutter.textContent = nums;

    // tự giãn chiều cao
    textarea.style.height = 'auto';
    const h = Math.min(Math.max(textarea.scrollHeight + 2, 168), 420);
    textarea.style.height = h + 'px';

    // lớp highlight nằm dưới textarea
    const overlay = editorOverlays.get(textarea);
    if (overlay) {
      overlay.innerHTML = highlightSQL(textarea.value) + ' ';
      overlay.scrollTop = textarea.scrollTop;
      overlay.scrollLeft = textarea.scrollLeft;
    }

    gutter.scrollTop = textarea.scrollTop;
  }

  function attachEditorBehavior(textarea, gutter, onRun) {
    textarea.addEventListener('input', function () {
      syncEditor(textarea, gutter);
      if (textarea === els.editor) scheduleDraftSave();
      else saveString('sandboxDraft', textarea.value);
    });
    textarea.addEventListener('scroll', function () {
      gutter.scrollTop = textarea.scrollTop;
      const overlay = editorOverlays.get(textarea);
      if (overlay) {
        overlay.scrollTop = textarea.scrollTop;
        overlay.scrollLeft = textarea.scrollLeft;
      }
    });
    textarea.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.slice(0, start) + '  ' + textarea.value.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        textarea.dispatchEvent(new Event('input'));
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        onRun();
      }
    });
  }

  let draftTimer = null;
  function scheduleDraftSave() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
      draftTimer = null;
      if (state.currentId) saveString('draft:' + state.currentId, els.editor.value);
    }, 300);
  }
  function flushDraft() {
    if (draftTimer) { clearTimeout(draftTimer); draftTimer = null; }
    if (state.currentId) saveString('draft:' + state.currentId, els.editor.value);
  }

  /* ---------------- exercise rendering ---------------- */
  function renderBadges(ex) {
    els.exBadges.innerHTML = '';
    const lvl = DATA.LEVELS.find(function (l) { return l.id === ex.level; });
    const levelChip = document.createElement('span');
    levelChip.className = 'chip level';
    levelChip.dataset.level = String(ex.level);
    levelChip.textContent = 'Cấp ' + ex.level + ' · ' + (lvl ? lvl.name : '');
    els.exBadges.appendChild(levelChip);

    for (const topic of ex.topics) {
      const chip = document.createElement('span');
      chip.className = 'chip topic';
      chip.textContent = topic;
      els.exBadges.appendChild(chip);
    }
    if (state.done.has(ex.id)) {
      const doneChip = document.createElement('span');
      doneChip.className = 'chip done-chip';
      doneChip.textContent = '✓ Đã hoàn thành';
      els.exBadges.appendChild(doneChip);
    }
  }

  function renderExReading(ex) {
    els.exReading.innerHTML = '';
    const items = readingFor(ex);
    if (!items.length) return;
    const label = document.createElement('span');
    label.textContent = '📖 Bài giảng liên quan:';
    els.exReading.appendChild(label);
    for (const it of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'reading-link';
      b.textContent = it.title;
      b.addEventListener('click', function () { openLecture(it.lectureId, it.sectionId); });
      els.exReading.appendChild(b);
    }
  }

  function renderExercise(ex) {
    els.exTitle.textContent = ex.title;
    renderBadges(ex);
    els.exDesc.innerHTML = ex.description;
    renderExReading(ex);

    const exp = state.expectations[ex.id];
    if (ex.pipeline) {
      // Bài pipeline: "kết quả mong đợi" là state của bảng đích, không phải result set
      const firstTable = ex.pipeline.checkTables[0];
      const st = exp[firstTable];
      els.expectedDetails.querySelector('summary').innerHTML =
        'Bảng đích mong đợi <code>' + escapeHtml(firstTable) + '</code> <span class="expected-meta" id="expectedMeta">' +
        st.rows.length + ' dòng × ' + st.columns.length + ' cột</span>';
      els.expectedMeta = $('expectedMeta');
      renderTable(els.expectedTable, st);
    } else {
      els.expectedMeta.textContent = exp.rows.length + ' dòng × ' + exp.columns.length + ' cột';
      renderTable(els.expectedTable, exp);
    }
    els.expectedDetails.open = false;

    els.hintBox.innerHTML = ex.hint;
    els.hintBox.classList.add('hidden');
    els.hintBtn.classList.remove('on');
    els.solutionCode.textContent = ex.solution;
    els.solutionBox.classList.add('hidden');
    els.solutionBtn.classList.remove('on');

    els.editor.value = loadString('draft:' + ex.id) || '';
    els.editor.scrollTop = 0;
    syncEditor(els.editor, els.gutter);

    els.resultBox.classList.add('hidden');
    els.resultStatus.className = 'status';
    els.resultStatus.innerHTML = '';
    els.resultDiff.classList.add('hidden');
    els.resultDiff.innerHTML = '';
    els.resultMeta.innerHTML = '';
    els.resultTable.innerHTML = '';

    const idx = exerciseIndex(ex.id);
    els.prevBtn.disabled = idx <= 0;
    els.nextBtn.disabled = idx >= DATA.EXERCISES.length - 1;
  }

  function selectExercise(id) {
    if (!DATA.EXERCISES.some(function (e) { return e.id === id; })) return;
    if (state.currentId === id && state.mainView === 'exercise') return;
    flushDraft();
    state.currentId = id;
    saveString('last', id);
    setTab('exercises');
    const ex = currentExercise();
    renderExercise(ex);
    updateSidebarActive();
    window.scrollTo({ top: 0 });
  }

  function markDone(id) {
    if (state.done.has(id)) {
      renderBadges(currentExercise());
      return;
    }
    state.done.add(id);
    saveJSON('done', Array.from(state.done));
    updateProgress();
    renderSidebar();
    updateSidebarActive();
    if (state.currentId === id) renderBadges(currentExercise());
  }

  /* ---------------- exercise run ---------------- */
  function showExerciseError(message) {
    els.resultBox.classList.remove('hidden');
    els.resultStatus.className = 'status err';
    els.resultStatus.innerHTML = '<span>⚠️ Không chạy được truy vấn</span>';
    els.resultDiff.classList.add('hidden');
    els.resultMeta.innerHTML = '<span><b>Lỗi:</b> ' + escapeHtml(message) + '</span>';
    els.resultTable.innerHTML = '';
    els.resultTable.classList.add('hidden');
  }

  function showStatusMessage(html) {
    els.resultBox.classList.remove('hidden');
    els.resultStatus.className = 'status err';
    els.resultStatus.innerHTML = html;
    els.resultDiff.classList.add('hidden');
    els.resultMeta.innerHTML = '';
    els.resultTable.innerHTML = '';
  }

  function describeMismatch(ex, cmp, exp, res) {
    const d = cmp.details || {};
    if (cmp.reason === 'columns') {
      return 'Chưa đúng — số cột chưa khớp: cần ' + d.expectedCols + ' cột, bạn trả về ' +
        d.actualCols + ' cột.';
    }
    if (cmp.reason === 'order') {
      return 'Chưa đúng — nội dung các dòng đúng nhưng <b>lệch thứ tự sắp xếp</b>.';
    }
    if (cmp.reason === 'rowcount') {
      return 'Chưa đúng — số dòng chưa khớp: cần ' + d.expectedRows + ' dòng, bạn có ' +
        d.actualRows + ' dòng.';
    }
    if (cmp.reason === 'value') {
      const colName = exp.columns[d.col];
      return 'Chưa đúng — dòng ' + (d.row + 1) + ', cột <code>' + escapeHtml(String(colName)) +
        '</code>: mong đợi <code>' + escapeHtml(fmtVal(d.expectedValue)) + '</code>, bạn trả về <code>' +
        escapeHtml(fmtVal(d.actualValue)) + '</code>.';
    }
    // rows (unordered)
    return 'Chưa đúng — nội dung kết quả khác đáp án.';
  }

  /**
   * Khối "Gợi ý chỗ lệch": nêu chi tiết khác biệt giữa kết quả và đáp án
   * (lệch thứ tự, dòng thiếu/thừa, giá trị lệch) kèm gợi ý nguyên nhân thường gặp.
   */
  function renderDiff(ex, cmp, exp, res) {
    const d = cmp.details || {};
    const items = [];

    function fmtRow(row) {
      return '<code>[' + row.map(fmtVal).map(escapeHtml).join(', ') + ']</code>';
    }
    function fmtRowList(rows) {
      const shown = rows.slice(0, 5).map(fmtRow).join(' ');
      return shown + (rows.length > 5 ? ' <b>… +' + (rows.length - 5) + ' dòng nữa</b>' : '');
    }
    function colList(names) {
      return names.map(function (c) { return '<code>' + escapeHtml(String(c)) + '</code>'; }).join(', ');
    }

    if (cmp.reason === 'columns') {
      items.push('Đáp án cần <b>' + d.expectedCols + ' cột</b>: ' + colList(exp.columns) + '.');
      items.push('Bạn trả về <b>' + d.actualCols + ' cột</b>' +
        (res.columns.length ? ': ' + colList(res.columns) : '') + '.');
      items.push({ cls: 'suggestion', text: 'Gợi ý: đối chiếu mục <b>Đầu ra</b> của đề — <code>SELECT</code> đúng danh sách cột, đúng thứ tự và không thêm cột (ví dụ <code>SELECT *</code> sẽ thừa cột).' });
    } else if (cmp.reason === 'order') {
      items.push('Nội dung các dòng khớp đáp án, nhưng <b>sai vị trí</b> bắt đầu từ dòng ' + (d.row + 1) + '.');
      items.push('Dòng ' + (d.row + 1) + ' — đáp án: ' + fmtRow(d.expectedRow) + ' ; bạn trả về: ' + fmtRow(d.actualRow) + '.');
      items.push({ cls: 'suggestion', text: 'Gợi ý: kiểm tra <code>ORDER BY</code> — tên cột sắp xếp, <code>ASC</code>/<code>DESC</code> và cột tie-breaker khi giá trị bằng nhau (đề bài có ghi rõ thứ tự cần sắp xếp).' });
    } else {
      // rowcount / rows / value
      const missing = d.missing || [];
      const extra = d.extra || [];

      if (cmp.reason === 'value') {
        const colName = exp.columns[d.col];
        items.push('Giá trị lệch đầu tiên ở dòng ' + (d.row + 1) + ', cột <code>' + escapeHtml(String(colName)) +
          '</code>: mong đợi <code>' + escapeHtml(fmtVal(d.expectedValue)) + '</code>, bạn trả về <code>' +
          escapeHtml(fmtVal(d.actualValue)) + '</code>.');
      }

      let counts = 'Đáp án cần <b>' + d.expectedRows + ' dòng</b>, bạn có <b>' + d.actualRows + ' dòng</b>';
      if (missing.length) counts += ' — thiếu <b>' + missing.length + ' dòng</b>';
      if (extra.length) counts += ' — thừa <b>' + extra.length + ' dòng</b>';
      items.push(counts + '.');

      if (missing.length) {
        items.push({ cls: 'sub', text: 'Dòng có trong đáp án nhưng không khớp kết quả của bạn:' });
        items.push({ cls: 'rows', text: fmtRowList(missing) });
      }
      if (extra.length) {
        items.push({ cls: 'sub', text: 'Dòng trong kết quả của bạn nhưng không có trong đáp án:' });
        items.push({ cls: 'rows', text: fmtRowList(extra) });
      }

      let suggestion;
      if (d.actualRows < d.expectedRows) {
        suggestion = 'Gợi ý: bạn đang <b>mất dòng</b> — kiểm tra <code>JOIN</code> (INNER JOIN làm rơi dòng không khớp), điều kiện <code>WHERE</code>/<code>ON</code> quá chặt, hoặc <code>GROUP BY</code> gộp thiếu nhóm.';
      } else if (d.actualRows > d.expectedRows) {
        suggestion = 'Gợi ý: bạn đang <b>thừa dòng</b> — nghi <code>JOIN</code> bị nhân dòng (fan-out quan hệ 1-n), thiếu <code>DISTINCT</code>, hoặc phạm vi lọc (trạng thái đơn, khoảng ngày…) chưa đúng.';
      } else {
        suggestion = 'Gợi ý: đúng số dòng nhưng lệch nội dung — kiểm tra công thức tính, <code>ROUND(..., 2)</code>, phép chia số nguyên (nhân <code>1.0</code>/chia <code>100.0</code>), và điều kiện lọc.';
      }
      items.push({ cls: 'suggestion', text: suggestion });
    }

    let html = '<div class="diff-title">🔍 Gợi ý chỗ lệch</div><ul>';
    for (const it of items) {
      if (typeof it === 'string') html += '<li>' + it + '</li>';
      else if (it.cls === 'sub') html += '<li class="diff-sub">' + it.text + '</li>';
      else if (it.cls === 'rows') html += '<li class="diff-rows">' + it.text + '</li>';
      else html += '<li class="diff-suggestion">' + it.text + '</li>';
    }
    html += '</ul>';
    const readings = readingFor(ex);
    if (readings.length) {
      html += '<div class="diff-reading">📖 Đọc lại bài giảng: ' +
        readings.map(function (r) {
          return '<button type="button" class="reading-link" data-lecture="' + r.lectureId +
            '" data-section="' + escapeHtml(r.sectionId) + '">' + escapeHtml(r.title) + '</button>';
        }).join(' ') + '</div>';
    }
    els.resultDiff.innerHTML = html;
    els.resultDiff.classList.remove('hidden');
  }

  function runExercise() {
    const ex = currentExercise();
    if (!ex) return;
    const sql = els.editor.value.trim();
    if (!sql) {
      showStatusMessage('<span>✏️ Bạn chưa viết truy vấn nào — hãy viết SQL rồi bấm Chạy.</span>');
      return;
    }

    if (ex.pipeline) { runPipelineExercise(ex, sql); return; }

    const t0 = performance.now();
    let res;
    try {
      res = Core.runQuery(state.SQL, state.snapshot, sql);
    } catch (err) {
      showExerciseError(err && err.message ? err.message : String(err));
      return;
    }
    const ms = performance.now() - t0;

    const exp = state.expectations[ex.id];
    const cmp = Core.compareResults(exp, res, ex.ordered);

    els.resultBox.classList.remove('hidden');
    els.resultMeta.innerHTML =
      '<span><b>Thời gian:</b> ' + ms.toFixed(1) + ' ms</span>' +
      '<span><b>Kết quả:</b> ' + res.rows.length + ' dòng × ' + res.columns.length + ' cột</span>' +
      (res.columns.length
        ? '<span><b>Cột:</b> ' + res.columns.map(escapeHtml).join(', ') + '</span>'
        : '');

    if (cmp.equal) {
      els.resultStatus.className = 'status ok';
      els.resultStatus.innerHTML =
        '<span>🎉 Chính xác! Kết quả khớp với đáp án.</span>' +
        (ex.ordered
          ? '<span class="status-detail">Đúng cả nội dung lẫn thứ tự sắp xếp.</span>'
          : '<span class="status-detail">Đúng nội dung (bài này không yêu cầu thứ tự dòng).</span>');
      els.resultDiff.classList.add('hidden');
      els.resultTable.classList.remove('hidden');
      renderTable(els.resultTable, res);
      markDone(ex.id);
    } else {
      els.resultStatus.className = 'status bad';
      els.resultStatus.innerHTML = '<span>❌ ' + describeMismatch(ex, cmp, exp, res) + '</span>';
      els.resultTable.classList.remove('hidden');
      let highlight = null;
      if (cmp.reason === 'value' || cmp.reason === 'order') {
        highlight = { row: cmp.details.row, col: cmp.details.col };
      }
      renderTable(els.resultTable, res, highlight);
      renderDiff(ex, cmp, exp, res);
    }
  }

  /* ---------------- pipeline exercise (level 5) ---------------- */
  function runPipelineExercise(ex, sql) {
    const t0 = performance.now();
    let actualState;
    try {
      actualState = Core.runPipeline(state.SQL, state.snapshot, ex.pipeline, sql);
    } catch (err) {
      showExerciseError(err && err.message ? err.message : String(err));
      return;
    }
    const ms = performance.now() - t0;
    const expState = state.expectations[ex.id];
    const tableNames = ex.pipeline.checkTables;

    // bài pipeline đúng khi MỌI bảng cần kiểm tra đều khớp
    let firstBad = null;
    for (const name of tableNames) {
      const cmp = Core.compareResults(expState[name], actualState[name], ex.ordered);
      if (!cmp.equal) { firstBad = { name: name, cmp: cmp }; break; }
    }

    const runInfo = '<span><b>Đã chạy:</b> script × ' + (ex.pipeline.repeat || 1) +
      (ex.pipeline.between ? ' · có dữ liệu về muộn giữa các lượt' : '') + '</span>';

    // hiển thị state bảng đích của người học
    const firstTable = tableNames[0];
    const shown = actualState[firstTable];
    els.resultMeta.innerHTML =
      '<span><b>Thời gian:</b> ' + ms.toFixed(1) + ' ms</span>' +
      '<span><b>Bảng:</b> ' + escapeHtml(firstTable) + ' → ' +
      shown.rows.length + ' dòng × ' + shown.columns.length + ' cột</span>' + runInfo;

    els.resultBox.classList.remove('hidden');
    if (!firstBad) {
      els.resultStatus.className = 'status ok';
      els.resultStatus.innerHTML =
        '<span>🎉 Chính xác! Bảng đích khớp đáp án sau ' + (ex.pipeline.repeat || 1) + ' lượt chạy.</span>' +
        '<span class="status-detail">Script của bạn idempotent — chạy lại không tạo dòng trùng.</span>';
      els.resultDiff.classList.add('hidden');
      els.resultTable.classList.remove('hidden');
      renderTable(els.resultTable, shown);
      markDone(ex.id);
      return;
    }

    const bad = firstBad;
    els.resultStatus.className = 'status bad';
    const why = bad.cmp.reason === 'rowcount'
      ? 'số dòng sai (đáp án ' + expState[bad.name].rows.length + ', bạn có ' + actualState[bad.name].rows.length + ')'
      : 'nội dung dòng không khớp';
    els.resultStatus.innerHTML = '<span>❌ Bảng <code>' + escapeHtml(bad.name) + '</code>: ' + why +
      ' sau ' + (ex.pipeline.repeat || 1) + ' lượt chạy.</span>';
    els.resultTable.classList.remove('hidden');
    renderTable(els.resultTable, actualState[bad.name]);
    renderPipelineDiff(ex, bad.name, bad.cmp, expState[bad.name], actualState[bad.name]);
  }

  /** Gợi ý chỗ lệch riêng cho bài pipeline: so state bảng, nêu dòng thiếu/thừa. */
  function renderPipelineDiff(ex, tableName, cmp, expState, actState) {
    let html = '<b>Bảng <code>' + escapeHtml(tableName) + '</code> sau khi chạy xong:</b><ul>';
    html += '<li>Đáp án: <code>' + expState.rows.length + '</code> dòng — bạn có <code>' + actState.rows.length + '</code> dòng.</li>';
    if (cmp.details && cmp.details.missing && cmp.details.missing.length) {
      html += '<li>Thiếu ' + cmp.details.missing.length + ' dòng: <code>' +
        escapeHtml(JSON.stringify(cmp.details.missing[0])) + '</code></li>';
    }
    if (cmp.details && cmp.details.extra && cmp.details.extra.length) {
      html += '<li>Thừa ' + cmp.details.extra.length + ' dòng: <code>' +
        escapeHtml(JSON.stringify(cmp.details.extra[0])) + '</code></li>';
    }
    if (cmp.reason === 'value') {
      html += '<li>Giá trị lệch ở dòng ' + (cmp.details.row + 1) + ', cột <code>' +
        escapeHtml(expState.columns[cmp.details.col]) + '</code>: đáp án <code>' +
        escapeHtml(String(cmp.details.expectedValue)) + '</code>, bạn có <code>' +
        escapeHtml(String(cmp.details.actualValue)) + '</code>.</li>';
    }
    html += '</ul><p class="diff-hint">Nhớ rằng script được chạy <b>' + (ex.pipeline.repeat || 1) +
      ' lần</b>: nếu số dòng gấp đôi đáp án, khả năng cao bạn đang <code>INSERT</code> mà không xoá dữ liệu cũ trước.</p>';
    const readings = readingFor(ex);
    if (readings.length) {
      html += '<div class="diff-reading">📖 Đọc lại bài giảng: ' +
        readings.map(function (r) {
          return '<button type="button" class="reading-link" data-lecture="' + r.lectureId +
            '" data-section="' + escapeHtml(r.sectionId) + '">' + escapeHtml(r.title) + '</button>';
        }).join(' ') + '</div>';
    }
    els.resultDiff.innerHTML = html;
    els.resultDiff.classList.remove('hidden');
  }

  /* ---------------- sandbox run ---------------- */
  function runSandbox() {
    const sql = els.sandboxEditor.value.trim();
    if (!sql) {
      els.sandboxResultBox.classList.remove('hidden');
      els.sandboxStatus.className = 'status err';
      els.sandboxStatus.innerHTML = '<span>✏️ Hãy viết truy vấn SQL trước khi chạy.</span>';
      els.sandboxMeta.innerHTML = '';
      els.sandboxTable.innerHTML = '';
      return;
    }
    const t0 = performance.now();
    let res;
    try {
      res = Core.runQuery(state.SQL, state.snapshot, sql);
    } catch (err) {
      els.sandboxResultBox.classList.remove('hidden');
      els.sandboxStatus.className = 'status err';
      els.sandboxStatus.innerHTML = '<span>⚠️ Không chạy được truy vấn</span>';
      els.sandboxMeta.innerHTML = '<span><b>Lỗi:</b> ' + escapeHtml(err && err.message ? err.message : String(err)) + '</span>';
      els.sandboxTable.innerHTML = '';
      return;
    }
    const ms = performance.now() - t0;
    els.sandboxResultBox.classList.remove('hidden');
    els.sandboxStatus.className = 'status info';
    els.sandboxStatus.innerHTML = res.columns.length
      ? '<span>▶ Truy vấn chạy thành công.</span>'
      : '<span>▶ Đã thực thi (không có tập kết quả trả về).</span>';
    els.sandboxMeta.innerHTML =
      '<span><b>Thời gian:</b> ' + ms.toFixed(1) + ' ms</span>' +
      '<span><b>Kết quả:</b> ' + res.rows.length + ' dòng × ' + res.columns.length + ' cột</span>';
    renderTable(els.sandboxTable, res);
  }

  /* ---------------- events ---------------- */
  function bindEvents() {
    editorOverlays.set(els.editor, els.editorHighlight);
    editorOverlays.set(els.sandboxEditor, els.sandboxHighlight);

    document.querySelectorAll('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () { setTab(tab.dataset.tab); });
    });

    els.exerciseList.addEventListener('click', function (e) {
      const item = e.target.closest('.ex-item');
      if (item) selectExercise(item.dataset.id);
    });

    els.lectureList.addEventListener('click', function (e) {
      const item = e.target.closest('.lecture-sec');
      if (item) openLecture(item.dataset.lecture, item.dataset.section);
    });

    els.lectureBackBtn.addEventListener('click', function () { setTab('exercises'); });

    $('gotoBasicsBtn').addEventListener('click', function () { openLecture('l1', 'l1-basics'); });
    $('gotoSchemaBtn').addEventListener('click', function () {
      setTab('schema');
      window.scrollTo({ top: 0 });
    });
    $('gotoFirstExBtn').addEventListener('click', function () { selectExercise('l1-1'); });
    $('welcomeBtn').addEventListener('click', function () {
      showMainView('welcome');
      window.scrollTo({ top: 0 });
    });

    els.lessonBtn.addEventListener('click', function () {
      const ex = currentExercise();
      if (!ex) return;
      const items = readingFor(ex);
      if (items.length) openLecture(items[0].lectureId, items[0].sectionId);
      else openLecture('l' + ex.level, null);
    });

    els.resultDiff.addEventListener('click', function (e) {
      const link = e.target.closest('.reading-link');
      if (link) openLecture(link.dataset.lecture, link.dataset.section);
    });

    els.prevBtn.addEventListener('click', function () {
      const i = exerciseIndex(state.currentId);
      if (i > 0) selectExercise(DATA.EXERCISES[i - 1].id);
    });
    els.nextBtn.addEventListener('click', function () {
      const i = exerciseIndex(state.currentId);
      if (i < DATA.EXERCISES.length - 1) selectExercise(DATA.EXERCISES[i + 1].id);
    });

    els.runBtn.addEventListener('click', runExercise);

    els.hintBtn.addEventListener('click', function () {
      const hidden = els.hintBox.classList.toggle('hidden');
      els.hintBtn.classList.toggle('on', !hidden);
    });

    els.solutionBtn.addEventListener('click', function () {
      const hidden = els.solutionBox.classList.toggle('hidden');
      els.solutionBtn.classList.toggle('on', !hidden);
    });

    els.useSolutionBtn.addEventListener('click', function () {
      const ex = currentExercise();
      if (!ex) return;
      els.editor.value = ex.solution;
      syncEditor(els.editor, els.gutter);
      saveString('draft:' + ex.id, ex.solution);
      els.editor.focus();
    });

    els.clearBtn.addEventListener('click', function () {
      els.editor.value = '';
      if (state.currentId) saveString('draft:' + state.currentId, '');
      syncEditor(els.editor, els.gutter);
      els.resultBox.classList.add('hidden');
      els.editor.focus();
    });

    els.sandboxRunBtn.addEventListener('click', runSandbox);
    els.sandboxClearBtn.addEventListener('click', function () {
      els.sandboxEditor.value = '';
      saveString('sandboxDraft', '');
      syncEditor(els.sandboxEditor, els.sandboxGutter);
      els.sandboxResultBox.classList.add('hidden');
      els.sandboxEditor.focus();
    });

    els.resetProgressBtn.addEventListener('click', function () {
      if (!confirm('Xoá toàn bộ đánh dấu "đã hoàn thành" của các bài tập?')) return;
      state.done.clear();
      removeKey('done');
      updateProgress();
      renderSidebar();
      updateSidebarActive();
      if (state.currentId) renderBadges(currentExercise());
    });

    attachEditorBehavior(els.editor, els.gutter, runExercise);
    attachEditorBehavior(els.sandboxEditor, els.sandboxGutter, runSandbox);
  }

  /* ---------------- init ---------------- */
  async function init() {
    try {
      if (!window.initSqlJs || !window.__SQL_WASM_B64) {
        throw new Error('Thiếu thư viện sql.js (vendor/sql-wasm.js hoặc vendor/wasm-b64.js).');
      }
      const wasmBinary = base64ToBytes(window.__SQL_WASM_B64);
      const SQL = await initSqlJs({ wasmBinary });
      state.SQL = SQL;
      state.snapshot = Core.createSnapshot(SQL, DATA);
      state.expectations = Core.computeExpectations(SQL, state.snapshot, DATA.EXERCISES);
      state.done = new Set(loadJSON('done', []));

      renderSidebar();
      buildSectionIndex();
      renderLecturePane();
      renderSchemaPane();
      renderSnippets();
      updateProgress();
      bindEvents();

      els.sandboxEditor.value = loadString('sandboxDraft') || '';
      syncEditor(els.sandboxEditor, els.sandboxGutter);

      els.loading.classList.add('hidden');

      const last = loadString('last');
      const hasVisited = loadString('visited') === '1';
      if (!hasVisited) {
        saveString('visited', '1');
        showMainView('welcome');
        window.scrollTo({ top: 0 });
        return;
      }
      const startId = DATA.EXERCISES.some(function (e) { return e.id === last; })
        ? last : DATA.EXERCISES[0].id;
      selectExercise(startId);
    } catch (err) {
      els.loading.innerHTML = '<div style="max-width:520px;text-align:center;color:#b91c1c">' +
        '<b>Không khởi tạo được ứng dụng.</b><br>' + escapeHtml(err && err.message ? err.message : String(err)) +
        '<br><br>Hãy chắc chắn bạn mở đúng thư mục chứa file <code>index.html</code> và thư mục <code>vendor/</code>.</div>';
      console.error(err);
    }
  }

  init();
})();
