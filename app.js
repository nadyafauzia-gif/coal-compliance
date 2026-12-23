/* Compliance Perizinan Tambang Batubara — logika dashboard. Data dimuat dari data/*.json melalui dash-shim.js. */
(function () {
  'use strict';
  dash.calc('reg_status', {
    inputs: ['regulasi'],
    title: 'Regulasi per status',
    description: 'Jumlah regulasi yang dipetakan menurut statusnya.',
    fn: (regulasi) => {
      const order = ['Berlaku', 'Tidak lagi acuan', 'Dicabut', 'Transisi selesai'];
      const m = new Map();
      regulasi.forEach((r) => m.set(r.status, (m.get(r.status) || 0) + 1));
      return Array.from(m, ([status, jumlah]) => ({ status, jumlah }))
        .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
    },
  });

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style') e.setAttribute('style', v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
    return e;
  };
  const D = (id) => dash.data(id);
  const rows = (id) => (D(id).status === 'ok' && Array.isArray(D(id).data) ? D(id).data : []);
  const allOk = (...ids) => ids.every((i) => D(i).status === 'ok');
  const anyBad = (...ids) => ids.some((i) => ['error', 'connect', 'declined', 'missing'].includes(D(i).status));

  // prepare a container for a draw: returns true when data is ready
  const prep = (box, ids) => {
    box.classList.remove('cx-fail');
    if (allOk(...ids)) { box.classList.remove('dash-skeleton'); return true; }
    box.replaceChildren();
    if (anyBad(...ids)) { box.classList.remove('dash-skeleton'); box.classList.add('cx-fail'); box.textContent = 'Gagal memuat'; }
    else box.classList.add('dash-skeleton');
    return false;
  };

  const faseIdx = (f) => Math.max(0, Number(String(f).slice(1)) - 1);
  const faseColor = (f) => dash.colors[faseIdx(f) % dash.colors.length];
  const tint = (c, p) => `color-mix(in srgb, ${c} ${p}%, var(--color-panel))`;
  const fmtInt = d3.format(',');
  const fmtDenda = (m) => (m == null ? '' : m < 1 ? `Rp${fmtInt(Math.round(m * 1000))} juta` : `Rp${fmtInt(m)} miliar`);

  const STATUSES = ['Belum dicek', 'Belum ada', 'Disiapkan', 'Diajukan', 'Lengkap', 'Kedaluwarsa', 'Tidak berlaku'];
  const ST_ALIAS = { Proses: 'Disiapkan', 'Not yet verified': 'Belum dicek', 'Not available': 'Belum ada', 'In preparation': 'Disiapkan', Submitted: 'Diajukan', 'Approved / complete': 'Lengkap', Complete: 'Lengkap', Expired: 'Kedaluwarsa', 'Not applicable': 'Tidak berlaku' };
  const normSt = (v) => (v == null ? v : ST_ALIAS[v] || v);
  /* ---------- dua bahasa (ID/EN) ---------- */
  // Kamus ada di dataset i18n_en: kunci memakai '#' untuk angka dan '§' untuk bulan.
  // Teks yang tidak ada di kamus (pasal, dasar hukum, uraian regulasi) dibiarkan dalam bahasa Indonesia.
  const LANG_KEY = 'cx-compliance:lang';
  let LANG = 'id';
  try { LANG = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'id'; } catch (e) { LANG = 'id'; }
  const M_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const M_IDS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const M_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const M_ENS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TOK_RE = new RegExp(`(\\d+(?:[.,]\\d+)*)|\\b(${M_ID.join('|')}|${M_IDS.join('|')}|Ags)\\b`, 'g');
  let DICT = null; let DICT_SRC = null; let EXACT = null;
  const dict = () => {
    const src = rows('i18n_en');
    if (src !== DICT_SRC) {
      DICT_SRC = src; DICT = new Map(); EXACT = new Map();
      src.forEach((r) => { if (r.k[0] === '=') EXACT.set(r.k.slice(1), r.v); else DICT.set(r.k, r.v); });
    }
    return DICT;
  };
  const enNum = (n) => {
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(n)) return n.replace(/\./g, '\u0001').replace(',', '.').replace(/\u0001/g, ',');
    if (/^\d+,\d+$/.test(n)) return n.replace(',', '.');
    return n;
  };
  const enMonth = (m) => { let i = M_ID.indexOf(m); if (i >= 0) return M_EN[i]; i = M_IDS.indexOf(m === 'Ags' ? 'Agu' : m); return i >= 0 ? M_ENS[i] : m; };
  const lookup = (s) => {
    const d = dict(); if (!d.size) return null;
    const ex = EXACT.get(s); if (ex != null) return ex;
    const nums = []; const mons = [];
    const key = s.replace(TOK_RE, (all, n, m) => { if (n != null) { nums.push(n); return '#'; } mons.push(m); return '§'; });
    const v = d.get(key); if (v == null) return null;
    let ni = 0; let mi = 0;
    return v.replace(/[#§]/g, (c) => (c === '#' ? (ni < nums.length ? enNum(nums[ni++]) : c) : (mi < mons.length ? enMonth(mons[mi++]) : c)));
  };
  const PREFIX = [['Status ', 'Status '], ['Durasi ', 'Duration '], ['Penilaian ', 'Assessment '], ['Tenggat: ', 'Deadline: '], ['Bila dilanggar: ', 'If breached: '], ['Jika tidak ada: ', 'If missing: '], ['Jika tidak terpenuhi: ', 'If not met: '], ['Dasar: ', 'Basis: '], ['Berlaku: ', 'Applies: '], ['Saran: ', 'Suggestion: '], ['Yang dicek: ', 'What is checked: '], ['Sumber: ', 'Source: '], ['Terkait: ', 'Related: '], ['PIC: ', 'Owner: '], ['Target: ', 'Target: ']];
  const trCore = (s, depth) => {
    const hit = lookup(s); if (hit != null) return hit;
    if (depth > 3) return null;
    for (const sep of [' · ', ' → ', ' — ', ' | ']) {
      if (s.includes(sep)) {
        const parts = s.split(sep); let any = false;
        const out = parts.map((p) => { const t = trCore(p.trim(), depth + 1); if (t != null) { any = true; return t; } return p.trim(); });
        if (any) return out.join(sep);
      }
    }
    for (const [a, b] of PREFIX) if (s.startsWith(a) && s.length > a.length) { const t = trCore(s.slice(a.length), depth + 1); return b + (t != null ? t : s.slice(a.length)); }
    let m = s.match(/^(.+?) [·:]$/); if (m) { const t = trCore(m[1], depth + 1); if (t != null) return `${t} ${s.slice(-1)}`; }
    m = s.match(/^(.+?):$/); if (m) { const t = trCore(m[1], depth + 1); if (t != null) return `${t}:`; }
    m = s.match(/^(.+?) \(([^()]+)\)$/);
    if (m) { const a = trCore(m[1], depth + 1); const b = trCore(m[2], depth + 1); if (a != null || b != null) return `${a != null ? a : m[1]} (${b != null ? b : m[2]})`; }
    m = s.match(/^(.+?): (.+)$/);
    if (m) { const a = trCore(m[1], depth + 1); if (a != null) { const b = trCore(m[2], depth + 1); return `${a}: ${b != null ? b : m[2]}`; } }
    return null;
  };
  // terjemahkan satu teks; lang default = bahasa tampilan
  const tr = (text, lang) => {
    if ((lang || LANG) !== 'en' || text == null) return text;
    const raw = String(text); const s = raw.replace(/\s+/g, ' ').trim();
    if (!s || !/[A-Za-z]/.test(s)) return raw;
    const t = trCore(s, 0);
    if (t == null) return raw;
    const lead = raw.match(/^\s*/)[0]; const trail = raw.match(/\s*$/)[0];
    return lead + t + trail;
  };
  const L = (id, en, lang) => ((lang || LANG) === 'en' ? en : id);
  const ORIG = new WeakMap(); const SET = new WeakMap();
  const I18N_ATTRS = ['title', 'aria-label', 'placeholder'];
  const skipNode = (n) => { const p = n.nodeType === 1 ? n : n.parentElement; return !p || !!p.closest('script,style,textarea,[data-noi18n]'); };
  const trTextNode = (n) => {
    if (skipNode(n)) return;
    if (SET.get(n) === n.data) return;
    ORIG.set(n, n.data);
    const t = tr(n.data, 'en');
    if (t !== n.data) { SET.set(n, t); n.data = t; } else SET.set(n, n.data);
  };
  const trAttrs = (e) => {
    if (skipNode(e)) return;
    for (const a of I18N_ATTRS) {
      if (!e.hasAttribute(a)) continue;
      const v = e.getAttribute(a); const mark = `data-i18n-${a}`;
      if (e.getAttribute(`${mark}-en`) === v) continue;
      e.setAttribute(mark, v);
      const t = tr(v, 'en'); e.setAttribute(`${mark}-en`, t); if (t !== v) e.setAttribute(a, t);
    }
  };
  const trTree = (root) => {
    if (!root) return;
    if (root.nodeType === 3) { trTextNode(root); return; }
    if (root.nodeType !== 1) return;
    trAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = w.nextNode();
    while (n) { if (n.nodeType === 3) trTextNode(n); else trAttrs(n); n = w.nextNode(); }
  };
  const untrTree = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = w.currentNode;
    while (n) {
      if (n.nodeType === 3) { const o = ORIG.get(n); if (o != null && SET.get(n) === n.data) n.data = o; SET.delete(n); ORIG.delete(n); }
      else for (const a of I18N_ATTRS) { const mark = `data-i18n-${a}`; if (n.hasAttribute(mark)) { if (n.getAttribute(a) === n.getAttribute(`${mark}-en`)) n.setAttribute(a, n.getAttribute(mark)); n.removeAttribute(mark); n.removeAttribute(`${mark}-en`); } }
      n = w.nextNode();
    }
  };
  let i18nObs = null;
  const i18nRoot = () => document.getElementById('cx-app');
  const i18nObserve = () => {
    const root = i18nRoot(); if (!root || typeof MutationObserver === 'undefined') return;
    if (!i18nObs) {
      i18nObs = new MutationObserver((muts) => {
        if (LANG !== 'en') return;
        for (const m of muts) {
          if (m.type === 'characterData') trTextNode(m.target);
          else if (m.type === 'attributes') { if (I18N_ATTRS.includes(m.attributeName)) trAttrs(m.target); }
          else m.addedNodes.forEach((n) => trTree(n));
        }
      });
    }
    i18nObs.disconnect();
    i18nObs.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  };
  const state = {
    page: 'ringkasan', sel: 'I28', gsel: null,
    q: '', fase: '', sifat: '', rkab: false, all: false, tlOpen: false,
    status: window.persistMap('status'), docs: window.persistMap('docs'), dur: window.persistMap('dur'),
  };
  const stOf = (r) => normSt(state.status.get(r.id)) || r.status_awal || 'Belum dicek';

  /* ---------- profile ---------- */
  const isoDay = (d) => d.toISOString().slice(0, 10);
  const todayUTC = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const setDefaults = () => { if (!dash.params().mulai) dash.setParams({ mulai: isoDay(new Date(todayUTC())) }); };
  setDefaults();

  // kondisi param: list of chosen option ids ("grup:opsi"); flags are the union of their flags
  const condChoice = () => {
    const p = dash.params() || {};
    const chosen = new Set(Array.isArray(p.kondisi) ? p.kondisi : []);
    const opts = rows('kondisi');
    const groups = d3.groups(opts.slice().sort((x, y) => x.urut_grup - y.urut_grup || x.urut - y.urut), (o) => o.grup);
    return groups.map(([g, os]) => ({ grup: g, pertanyaan: os[0].pertanyaan, opsi: os, sel: os.find((o) => chosen.has(o.id)) || os[0] }));
  };
  const prof = () => {
    const p = dash.params() || {};
    const flags = new Set();
    condChoice().forEach((c) => String(c.sel.flags || '').split(',').filter(Boolean).forEach((f) => flags.add(f)));
    return { tahap: p.tahap || 'T5', flags, mulai: p.mulai || isoDay(new Date(todayUTC())), skenario: p.skenario || 'maks' };
  };
  const inProfile = (r, P = prof()) => {
    if (!r || r.sifat === 'Tujuan') return false;
    if (!String(r.tahap || '').split(',').includes(P.tahap)) return false;
    if (r.sifat !== 'Kondisional') return true;
    return String(r.kondisi_key || '').split(',').some((k) => P.flags.has(k));
  };
  const isDone = (r) => ['Lengkap', 'Tidak berlaku'].includes(stOf(r));
  const tahapRow = (id) => rows('tahap').find((t) => t.id === id);
  const physical = (t) => ['T4', 'T5', 'T6'].includes(t);
  // masa berlaku IUP OP (diisi di Profil kegiatan)
  const IUP_TAHAP = ['T4', 'T5', 'T6', 'T7'];
  const isoOk = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  const iupProf = () => { const p = dash.params() || {}; const w = Number(String(p.iup_warn == null ? '' : p.iup_warn).replace(',', '.')); return { sk: p.iup_sk || '', terbit: p.iup_terbit || '', akhir: p.iup_akhir || '', perp: Number(p.iup_perp || 0), warn: w > 0 && w <= 10 ? w : 3 }; };
  const addYears = (t, y) => { const d = new Date(t); const whole = Math.trunc(y); const mo = Math.round((y - whole) * 12); return Date.UTC(d.getUTCFullYear() + whole, d.getUTCMonth() + mo, d.getUTCDate()); };
  const iupSisa = () => { const I = iupProf(); if (!isoOk(I.akhir) || !IUP_TAHAP.includes(prof().tahap)) return null; return String(Math.max(0, Math.round(((parseDay(I.akhir) - todayUTC()) / (365.25 * 864e5)) * 10) / 10)); };

  const DAY = 864e5;
  const parseDay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : todayUTC(); };
  const wk = (t) => { const d = new Date(t).getUTCDay(); return d === 0 || d === 6; };
  const nextWork = (t) => { while (wk(t)) t += DAY; return t; };
  const addDur = (t, n, unit) => {
    if (!n) return t;
    if (unit === 'hari kerja') { let x = nextWork(t), k = n; while (k > 0) { x += DAY; if (!wk(x)) k -= 1; } return x; }
    return t + n * DAY;
  };
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const fmtD = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const RKAB_IDS = ['I28', 'I36'];
  const skenarioRow = () => { const id = prof().skenario; return rows('skenario_rkab').find((s) => s.id === id) || rows('skenario_rkab').find((s) => s.id === 'maks'); };
  const durOf = (r) => {
    if (state.dur.has(r.id)) return state.dur.get(r.id);
    if (RKAB_IDS.includes(r.id)) { const s = skenarioRow(); if (s) return s.hk; }
    return r.durasi;
  };
  // segments of an RKAB evaluation per scenario (Pasal 6, 7)
  const rkabSegs = (r) => {
    const s = skenarioRow();
    if (!RKAB_IDS.includes(r.id) || state.dur.has(r.id) || !s) return null;
    const E = { t: 'Evaluasi', hk: 5, k: 'e' }, F = { t: 'Perbaikan', hk: 2, k: 'f' }, D = { t: 'Keputusan', hk: 8, k: 'd' };
    const one = (n) => { const out = []; for (let i = 0; i < n; i++) out.push(E, F); out.push(E); return out; };
    if (s.id === 'lancar') return [E, D];
    if (s.id === 'satu') return [E, F, E, D];
    if (s.id === 'maks') return [E, F, E, F, E, F, D];
    if (s.id === 'tolak') return [E, F, E, F, E, F, { t: 'Ditolak', hk: 8, k: 'x' }, E, F, E, F, E, F, D];
    return null;
  };

  /* schedule: items in profile with a processing duration, sequenced by prerequisites */
  const schedule = () => {
    const P = prof(); const m = getModel();
    const t0 = nextWork(parseDay(P.mulai));
    const items = m.izin.filter((r) => inProfile(r, P) && r.durasi != null);
    const inc = new Set(items.map((r) => r.id));
    const res = new Map(); const warns = [];
    const visiting = new Set();
    const calc = (id) => {
      if (res.has(id)) return res.get(id);
      if (visiting.has(id)) return null;
      visiting.add(id);
      const r = m.byId.get(id);
      const done = isDone(r);
      let start = t0, drv = null;
      if (!done) {
        m.parents.get(id).forEach((e) => {
          if (!inc.has(e.dari)) return;
          const p = calc(e.dari);
          if (p && p.end > start) { start = p.end; drv = e.dari; }
        });
      }
      start = nextWork(start);
      const o = { r, done, start, end: done ? start : addDur(start, Number(durOf(r)) || 0, r.durasi_satuan), drv, wait: null, validFrom: null };
      // RKAB window rule (Permen ESDM 17/2025 Pasal 4)
      if (!done && (id === 'I28' || id === 'I36')) {
        const iupId = id === 'I28' ? 'I04' : 'I03';
        const iup = inc.has(iupId) && !isDone(m.byId.get(iupId)) ? calc(iupId) : null;
        if (iup) {
          const iy = new Date(iup.end).getUTCFullYear();
          const late = iup.end > Date.UTC(iy, 10, 15);
          const deadline = late ? Date.UTC(iy, 11, 31) : iup.end + 30 * DAY;
          o.deadline = deadline; o.rule = late ? 'Pasal 4 ayat (2)' : 'Pasal 4 ayat (1) huruf a';
          if (late) o.validFrom = Date.UTC(iy + 1, 0, 1);
          if (late && o.start <= deadline) warns.push(`${m.byId.get(iupId).singkat} diperkirakan terbit setelah 15 November (${fmtD(iup.end)}), sehingga ${r.singkat} wajib diajukan sebelum akhir tahun (Pasal 4 ayat (2)) dan berlaku untuk tahun ${iy + 1}.`);
          if (o.start > deadline) warns.push(late ? `${r.singkat} baru siap diajukan ${fmtD(o.start)}, melewati batas akhir tahun ${iy} (Pasal 4 ayat (2)). Siapkan syaratnya paralel dengan pengurusan IUP.` : `${r.singkat} baru siap diajukan ${fmtD(o.start)}, melewati batas 30 hari sejak ${m.byId.get(iupId).singkat} terbit (${fmtD(deadline)}). Ajukan rencana reklamasi bersamaan dengan permohonan IUP agar persetujuan dan jaminannya tidak menunda RKAB (Pasal 4 ayat (1) huruf a).`);
        } else {
          const y = new Date(o.start).getUTCFullYear();
          const w0 = Date.UTC(y, 9, 1), w1 = Date.UTC(y, 10, 15);
          let s2 = o.start;
          if (o.start < w0) s2 = w0; else if (o.start > w1) s2 = Date.UTC(y + 1, 9, 1);
          if (s2 !== o.start) {
            o.wait = { from: o.start, to: s2 };
            warns.push(`${r.singkat}: syarat lengkap ${fmtD(o.start)}, tetapi pengajuan RKAB tahunan hanya dibuka 1 Okt–15 Nov (Pasal 4 ayat (1) huruf b), sehingga baru bisa diajukan ${fmtD(s2)}.`);
            o.start = nextWork(s2);
            o.end = addDur(o.start, Number(durOf(r)) || 0, r.durasi_satuan);
          }
          o.validFrom = Date.UTC(new Date(o.start).getUTCFullYear() + 1, 0, 1);
        }
      }
      visiting.delete(id); res.set(id, o); return o;
    };
    items.forEach((r) => calc(r.id));
    let ready = t0, last = null;
    res.forEach((o) => {
      const e = o.validFrom ? Math.max(o.end, o.validFrom) : o.end;
      if (e > ready || (e === ready && !last)) { ready = e; last = o.r.id; }
    });
    const crit = new Set(); let cur = last;
    while (cur && res.has(cur) && !res.get(cur).done) { crit.add(cur); cur = res.get(cur).drv; }
    const rkab = res.get('I28') || res.get('I36');
    if (rkab && rkab.validFrom && rkab.validFrom >= ready) warns.push(`RKAB yang disetujui berlaku untuk tahun berikutnya (Pasal 3: RKAB berlaku 1 tahun), sehingga kegiatan fisik baru dapat dimulai ${fmtD(rkab.validFrom)}.`);
    if (rkab && !rkab.done) { const s = skenarioRow(); if (s && !state.dur.has(rkab.r.id)) warns.push(`Evaluasi ${rkab.r.singkat} memakai skenario "${s.label}" (${s.hk} hari kerja). Ubah skenario di atas untuk melihat dampaknya.`); }
    return { P, t0, res, ready, crit, warns, last };
  };

  /* ---------- tabs & links ---------- */
  const showPage = (page, opts = {}) => {
    if (!document.getElementById(page)) page = 'ringkasan';
    state.page = page;
    if (opts.sub) state.sub[page] = opts.sub;
    $$('.cx-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.page === page)));
    $$('.cx-page').forEach((p) => {
      const on = p.id === page;
      p.hidden = !on;
      if (on) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
    });
    dash.setLink(page);
    applySub(page); drawTop();
    drawVisible();
    if (opts.scroll) $('#cx-top').scrollIntoView({ block: 'start' });
  };
  $$('.cx-tab').forEach((b) => b.addEventListener('click', () => showPage(b.dataset.page)));

  const openIzin = (id) => {
    state.sel = id;
    state.q = ''; state.fase = ''; state.sifat = ''; state.rkab = false;
    const r = getModel().byId.get(id);
    state.all = r ? !inProfile(r) : state.all;
    $('#q').value = '';
    syncFilterUi();
    drawTable(); drawDetail();
    showPage('checklist', { scroll: true });
    const tr = $(`#tb-izin tr[data-key="${id}"]`);
    if (tr) tr.scrollIntoView({ block: 'nearest' });
  };
  const openGraph = (id) => { state.gsel = id; showPage('peta', { scroll: true }); };

  /* ---------- profile UI (satu halaman + ringkasan langsung) ---------- */
  const ICO = {
    T1: 'M5 21V4M5 4h11l-2 4 2 4H5', T2: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4.3-4.3',
    T3: 'M7 3h7l4 4v14H7zM14 3v4h4M9.5 14.5 12 12l2.5 2.5M12 12v6', T4: 'M3 21h18M6 21V10l6-5 6 5v11M10 21v-6h4v6',
    T5: 'M3 20 9 10l4 6 3-4 5 8z', T6: 'M2 7h11v9H2zM13 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    T7: 'M5 19C5 11 11 5 20 5c0 9-6 15-14 15M5 19l7-7',
    kawasan: 'M12 3l6 8h-4l4 6H6l4-6H6zM12 17v4', pesisir: 'M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v10M8 9h8',
    bongkar: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
    pelaksana: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M21 20c0-2.5-2-4.4-4.5-4.9',
    air: 'M12 3c3.5 4.5 6 7.7 6 10.5A6 6 0 0 1 6 13.5C6 10.7 8.5 7.5 12 3z', hauling: 'M8 21 10 3M16 21 14 3M12 6v2M12 11v2M12 16v2',
    penunjang: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9h2a2 2 0 0 1 2 2v6a1 1 0 0 0 2 0V8l-3-3M8 7h4',
    blending: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', pasar: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
    perubahan: 'M20 11a8 8 0 0 0-14.6-4.5L3 9M3 4v5h5M4 13a8 8 0 0 0 14.6 4.5L21 15M21 20v-5h-5',
  };
  const TEMA = { kawasan: 'Lokasi & lahan', pesisir: 'Lokasi & lahan', bongkar: 'Operasi', pelaksana: 'Operasi', air: 'Operasi', hauling: 'Operasi', penunjang: 'Operasi', blending: 'Komersial', pasar: 'Komersial', perubahan: 'RKAB' };
  const RKAB_JENIS = { T1: 'Belum diperlukan', T2: 'RKAB Eksplorasi', T3: 'RKAB Eksplorasi', T4: 'RKAB Operasi Produksi', T5: 'RKAB Operasi Produksi', T6: 'RKAB Operasi Produksi', T7: 'RKAB Operasi Produksi' };
  const icon = (d, size = 20) => { const s = sv('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }); s.append(sv('path', { d })); return s; };
  const shortLbl = (s) => String(s).split(/ \(|, /)[0];
  // grup relevan bila salah satu pilihannya memicu izin kondisional pada tahap tsb
  const relevantGroups = (tahap) => {
    const kond = rows('izin').filter((r) => r.sifat === 'Kondisional' && String(r.tahap || '').split(',').includes(tahap));
    const keys = new Set(kond.flatMap((r) => String(r.kondisi_key || '').split(',').map((x) => x.trim()).filter(Boolean)));
    return condChoice().filter((c) => c.opsi.some((o) => String(o.flags || '').split(',').some((f) => keys.has(f))));
  };
  const hutanWarns = (P) => {
    if (!relevantGroups(P.tahap).some((c) => c.grup === 'kawasan')) return [];
    const msgs = [];
    if (P.flags.has('konservasi')) msgs.push('Hutan konservasi tidak dapat digunakan untuk pertambangan: keluarkan area tersebut dari rencana tambang, studi kelayakan, dan peta RKAB.');
    if (P.flags.has('hl')) msgs.push('Di hutan lindung hanya pola tambang bawah tanah yang dapat diberi PPKH; rencana tambang terbuka di area itu tidak dapat disetujui.');
    return msgs;
  };

  const drawStages = () => {
    const path = $('#stage-path'), desc = $('#stage-desc');
    if (!allOk('tahap', 'izin', 'kondisi')) { path.replaceChildren(); desc.replaceChildren(); return; }
    const P = prof(); const m = getModel();
    const ts = rows('tahap').slice().sort((a, b) => a.urut - b.urut);
    const si = Math.max(0, ts.findIndex((x) => x.id === P.tahap));
    const fill = el('span', { class: 'fill', style: `width:calc(${si} * 100% / 7)` });
    path.replaceChildren(fill, ...ts.map((t, i) => {
      const n = m.izin.filter((r) => inProfile(r, { tahap: t.id, flags: P.flags })).length;
      const b = el('button', { type: 'button', role: 'radio', class: `cx-node ${i < si ? 'past' : i === si ? 'on' : ''}`, 'aria-checked': i === si ? 'true' : 'false', title: `${t.nama} — ${n} izin & dokumen` },
        el('span', { class: 'o' }, icon(ICO[t.id] || ICO.T5)),
        el('span', { class: 'l', text: t.nama }),
        el('span', { class: 'n', text: `${n} izin` }));
      b.addEventListener('click', () => { if (t.id !== prof().tahap) dash.setParams({ tahap: t.id }); });
      return b;
    }));
    $('#stage-pos').textContent = `Tahap ${ts[si].urut} dari ${ts.length}`;
    const t = ts[si];
    const need = m.izin.filter((r) => inProfile(r, P));
    const stat = (k, v) => el('div', { class: 'cx-mini' }, el('span', { class: 'k', text: k }), el('span', { class: 'v', text: v }));
    desc.replaceChildren(
      el('div', { class: 'cx-stage-txt' }, el('b', { text: t.nama }), el('span', { 'data-source': 'tahap', 'data-field': 'deskripsi', 'data-where': `id=${t.id}`, text: t.deskripsi })),
      el('div', { class: 'cx-minis' }, stat('Target akhir', t.siap), stat('Jenis RKAB', RKAB_JENIS[t.id] || '—'), stat('Izin wajib', fmtInt(need.filter((r) => r.sifat === 'Wajib').length))));
  };

  const drawConds = () => {
    const box = $('#conds');
    if (!prep(box, ['kondisi', 'izin'])) return;
    const P = prof();
    const rel = relevantGroups(P.tahap);
    $('#cond-count').textContent = rel.length ? `${rel.length} pertanyaan untuk tahap ini` : '';
    if (!rel.length) { box.replaceChildren(el('p', { class: 'cx-muted cx-small', style: 'margin:6px 0 0', text: 'Tahap ini tidak memiliki izin kondisional. Lanjut ke tanggal mulai pengajuan.' })); return; }
    const warns = hutanWarns(P);
    box.replaceChildren(...rel.map((c) => {
      const o = c.sel;
      const on = !!o.flags;
      const seg = el('div', { class: 'cx-seg', role: 'radiogroup', 'aria-label': c.pertanyaan, id: 'cond-' + c.grup },
        ...c.opsi.map((x) => {
          const b = el('button', { type: 'button', role: 'radio', 'aria-checked': x.id === o.id ? 'true' : 'false', title: x.label, 'data-value': x.id, text: shortLbl(x.label) });
          b.addEventListener('click', () => {
            const ids = condChoice().map((y) => (y.grup === c.grup ? x.id : y.sel.id));
            dash.setParams({ kondisi: ids });
          });
          return b;
        }));
      const trig = o.izin_dipicu && o.izin_dipicu !== '—' ? o.izin_dipicu : '';
      const note = el('div', { class: 'cx-cnote' },
        trig ? el('span', { class: 'cx-trig', text: 'Memicu: ' + trig }) : el('span', { class: 'cx-muted', text: o.flags ? '' : 'Tidak memicu izin tambahan.' }),
        shortLbl(o.label) !== o.label ? el('span', { class: 'cx-muted', text: o.label + '.' }) : '',
        o.dasar_hukum ? el('span', { class: 'cx-muted' }, 'Dasar: ', el('span', { 'data-source': 'kondisi', 'data-field': 'dasar_hukum', 'data-where': `id=${o.id}`, text: o.dasar_hukum }), '.') : '',
        o.catatan ? el('span', { class: 'cx-muted', text: o.catatan }) : '');
      const w = c.grup === 'kawasan' && warns.length ? true : null;
      return el('div', { class: `cx-crow ${on || w ? 'on' : ''}` },
        el('div', { class: 'cx-crow-h' }, el('span', { class: 'ic' }, icon(ICO[c.grup] || ICO.perubahan, 18)),
          el('span', { class: 'q' }, el('span', { class: 't', text: TEMA[c.grup] || '' }), el('span', { text: c.pertanyaan }))),
        seg, note);
    }));
  };

  const startIn = $('#start');
  const showStart = () => { startIn.value = prof().mulai; };
  startIn.addEventListener('change', () => { if (startIn.value && startIn.validity.valid) dash.setParams({ mulai: startIn.value }); });
  startIn.addEventListener('blur', showStart);
  const drawQuick = () => {
    const t = todayUTC(); const d = new Date(t);
    const nextMon = (8 - d.getUTCDay()) % 7 || 7;
    const q = [['Hari ini', t], ['Senin depan', t + nextMon * DAY],
      ['Awal bulan depan', Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)], ['1 Januari', Date.UTC(d.getUTCFullYear() + 1, 0, 1)]];
    const cur = prof().mulai;
    $('#start-quick').replaceChildren(...q.map(([lbl, v]) => {
      const iv = isoDay(new Date(v));
      const b = el('button', { type: 'button', class: 'cx-qchip', 'aria-pressed': iv === cur ? 'true' : 'false', text: lbl });
      b.addEventListener('click', () => dash.setParams({ mulai: iv }));
      return b;
    }));
  };

  const drawLive = () => {
    const box = $('#live-sum');
    if (!prep(box, ['izin', 'relasi', 'tahap', 'kondisi', 'skenario_rkab'])) return;
    const P = prof(); const m = getModel(); const t = tahapRow(P.tahap);
    const need = m.izin.filter((r) => inProfile(r, P));
    const wajib = need.filter((r) => r.sifat === 'Wajib'), kond = need.filter((r) => r.sifat === 'Kondisional');
    const done = need.filter(isDone).length;
    const sc = schedule();
    const open = need.length - done;
    const months = Math.max(0, (sc.ready - sc.t0) / (DAY * 30.44));
    const siap = t ? (/^[A-Z]{2}/.test(t.siap) ? t.siap : t.siap.charAt(0).toLowerCase() + t.siap.slice(1)) : 'siap';
    const pct = (n) => (need.length ? (n / need.length) * 100 : 0);
    const warns = hutanWarns(P);
    const nJadwal = sc.warns.filter((w) => !/^Evaluasi /.test(w)).length;
    const toPage = (p, txt, cls) => { const b = el('button', { type: 'button', class: cls, text: txt }); b.addEventListener('click', () => showPage(p, { scroll: true })); return b; };
    box.replaceChildren(
      el('div', { class: 'cx-live-hero' },
        el('span', { class: 'e', text: open ? `Perkiraan ${siap}` : 'Status' }),
        el('span', { class: 'd', text: open ? fmtD(sc.ready) : 'Semua lengkap' }),
        el('span', { class: 's', text: open ? `± ${months.toFixed(1).replace('.', ',')} bulan sejak ${fmtD(sc.t0)} · jalur kritis` : `Semua ${need.length} izin & dokumen bertanda lengkap atau tidak berlaku.` }),
        el('div', { class: 'bar', role: 'img', 'aria-label': `${wajib.length} wajib, ${kond.length} kondisional` },
          el('span', { class: 'w', style: `width:${pct(wajib.length)}%` }), el('span', { class: 'k', style: `width:${pct(kond.length)}%` })),
        el('div', { class: 'nums' },
          el('span', {}, el('b', { text: fmtInt(wajib.length) }), ' wajib'),
          el('span', {}, el('b', { class: 'kk', text: fmtInt(kond.length) }), ' kondisional'),
          el('span', {}, el('b', { text: fmtInt(need.length) }), ' total')),
        done ? el('span', { class: 's', text: `${done} dari ${need.length} sudah lengkap / tidak berlaku` }) : null),
      el('div', { class: 'cx-live-card' },
        el('span', { class: 'h', text: 'Izin kondisional yang dipicu' }),
        kond.length ? el('div', { class: 'cx-live-chips' }, ...kond.map((r) => el('span', { class: 'cx-trig', text: r.singkat })))
          : el('span', { class: 'cx-muted cx-small', text: 'Belum ada. Hanya izin wajib tahap ini.' }),
        ...warns.map((w) => el('div', { class: 'cx-cwarn', text: w })),
        nJadwal ? el('div', { class: 'cx-live-note' }, `${nJadwal} catatan jadwal RKAB perlu perhatian. `, toPage('timeline', 'Lihat timeline', 'cx-linkbtn')) : null),
      el('div', { class: 'cx-live-cta' }, toPage('ringkasan', 'Lihat ringkasan', 'cx-btn-primary'), toPage('timeline', 'Timeline', 'cx-btn-ghost')),
      el('p', { class: 'cx-muted cx-small', style: 'margin:0', text: 'Tanggal dihitung dari jalur kritis, jendela RKAB, dan status izin yang sudah Anda tandai.' }));
  };

  /* ---------- ringkasan ---------- */
  const LVL = { Kritis: 0, Tinggi: 1, Sedang: 2 };
  const shortAncaman = (s) => (Number(s.penjara_maks_tahun) > 0
    ? `pidana penjara ≤ ${s.penjara_maks_tahun} th${s.denda_maks_miliar ? ' & denda ≤ ' + fmtDenda(Number(s.denda_maks_miliar)) : ''}`
    : String(s.ancaman).split(';')[0]);
  const sanksiOf = (r) => {
    const sm = new Map(rows('sanksi').map((s) => [s.id, s]));
    return String(r.sanksi_ids || '').split(',').map((x) => sm.get(x.trim())).filter(Boolean)
      .sort((a, b) => LVL[a.tingkat] - LVL[b.tingkat] || (b.penjara_maks_tahun || 0) - (a.penjara_maks_tahun || 0));
  };
  const condLabel = (r) => {
    const keys = String(r.kondisi_key || '').split(',');
    return condChoice().map((c) => c.sel).filter((o) => String(o.flags || '').split(',').some((f) => keys.includes(f))).map((o) => o.label).join(', ');
  };

  const statusBtn = (r) => {
    const st = stOf(r);
    const s = el('select', { class: 'cx-st', 'data-st': st, 'aria-label': 'Status ' + r.singkat }, ...STATUSES.map((x) => el('option', { value: x, text: x })));
    s.value = st;
    s.addEventListener('click', (ev) => ev.stopPropagation());
    s.addEventListener('change', () => setStatus(r.id, s.value));
    return s;
  };

  const drawSummary = () => {
    const lede = $('#sum-lede'), kp = $('#kpis');
    const ids = ['izin', 'relasi', 'sanksi', 'tahap', 'kondisi'];
    if (!prep(kp, ids)) { lede.textContent = ''; return; }
    const P = prof(); const m = getModel(); const t = tahapRow(P.tahap);
    const need = m.izin.filter((r) => inProfile(r, P));
    const wajib = need.filter((r) => r.sifat === 'Wajib');
    const kond = need.filter((r) => r.sifat === 'Kondisional');
    const done = need.filter(isDone), open = need.filter((r) => !isDone(r));
    const st = (s) => need.filter((r) => stOf(r) === s).length;
    const sc = schedule();
    const pidana = new Set(); open.forEach((r) => sanksiOf(r).forEach((s) => { if (Number(s.penjara_maks_tahun) > 0) pidana.add(s.id); }));
    const months = (sc.ready - sc.t0) / (DAY * 30.44);
    lede.replaceChildren(...['Untuk tahap ', el('b', { text: t ? t.nama.toLowerCase() : P.tahap }),
      (() => { const k = condChoice().filter((c) => c.sel.flags).length; return k ? ` dengan ${k} karakteristik kegiatan yang memicu izin kondisional` : ''; })(),
      ', perusahaan perlu ', el('b', { text: fmtInt(need.length) }), ' izin & dokumen: ',
      el('b', { text: fmtInt(wajib.length) }), ' wajib untuk semua pemegang izin dan ', el('b', { text: fmtInt(kond.length) }), ' karena karakteristik kegiatan. ',
      open.length ? ['Bila pengajuan dimulai ', el('b', { text: fmtD(sc.t0) }), ', perusahaan diperkirakan ', t ? t.siap : 'siap', ' pada ', el('b', { text: fmtD(sc.ready) }), '.'] : 'Semua izin sudah bertanda lengkap.'].flat(2).filter((x) => x !== ''));
    // hero
    const pctDone = need.length ? done.length / need.length : 0;
    const R = 50, C = 2 * Math.PI * R;
    const ring = sv('svg', { width: 118, height: 118, viewBox: '0 0 118 118' });
    ring.append(sv('circle', { cx: 59, cy: 59, r: R, fill: 'none', 'stroke-width': 10, style: 'stroke:color-mix(in srgb,var(--color-bg) 18%,transparent)' }));
    ring.append(sv('circle', { cx: 59, cy: 59, r: R, fill: 'none', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': `${Math.max(0.001, pctDone * C)} ${C}`, style: `stroke:${pctDone === 1 ? 'var(--color-ok)' : 'var(--color-bg)'}` }));
    const rk = P.tahap !== 'T1' && P.tahap !== 'T7' ? rkDocStats() : null;
    const stat = (l, v, x, cls) => el('div', { class: `cx-stat ${cls || ''}` }, el('span', { class: 'l', text: l }), el('span', { class: 'v', text: v }), el('span', { class: 'x', text: x }));
    kp.replaceChildren(
      el('div', { class: 'cx-hero-main' },
        el('div', { class: 'cx-ring' }, ring, el('div', { class: 't' }, el('div', null, el('b', { text: `${Math.round(pctDone * 100)}%` }), el('span', { text: 'lengkap' })))),
        el('div', { style: 'min-width:0' },
          el('div', { class: 'k', text: open.length ? `Estimasi ${t ? t.siap : 'siap'}` : 'Status' }),
          el('div', { class: 'd', text: open.length ? fmtD(sc.ready) : 'Siap dimulai' }),
          el('div', { class: 's', text: open.length ? `± ${d3.format('.1f')(months).replace('.', ',')} bulan sejak mulai pengajuan ${fmtD(sc.t0)} · ${done.length} dari ${need.length} izin lengkap` : `Semua ${need.length} izin untuk tahap ini bertanda lengkap.` }))),
      el('div', { class: 'cx-hero-stats' },
        stat('Izin & dokumen dibutuhkan', fmtInt(need.length), `${wajib.length} wajib · ${kond.length} kondisional`),
        stat('Belum ada / berjalan', fmtInt(st('Belum ada') + st('Kedaluwarsa') + st('Disiapkan') + st('Diajukan')), `${st('Diajukan')} diajukan · ${st('Belum dicek')} belum dicek`, st('Belum ada') || st('Kedaluwarsa') ? 'bad' : st('Disiapkan') || st('Diajukan') ? 'warn' : ''),
        rk ? stat('Dokumen RKAB siap', `${fmtInt(rk.ready)}/${fmtInt(rk.total)}`, 'tab Dokumen RKAB', rk.total && rk.ready === rk.total ? 'ok' : '')
          : stat('Sudah lengkap', `${fmtInt(done.length)}/${fmtInt(need.length)}`, 'menurut status Anda', done.length === need.length && need.length ? 'ok' : ''),
        stat('Risiko pidana terbuka', fmtInt(pidana.size), 'jenis pelanggaran bila izin belum ada', pidana.size ? 'bad' : 'ok')));

    // sticky status bar
    $('#statusbar').replaceChildren(
      el('span', null, 'Tahap ', el('b', { text: t ? `${t.urut} · ${t.nama}` : P.tahap })), el('span', { class: 'sep' }),
      el('span', null, el('i', { class: 'dot', style: `background:${pctDone === 1 ? 'var(--color-ok)' : 'var(--color-fg)'}` }), el('b', { text: `${done.length}/${need.length}` }), ' lengkap'), el('span', { class: 'sep' }),
      el('span', null, 'Estimasi siap ', el('b', { text: open.length ? fmtD(sc.ready) : 'sekarang' })), el('span', { class: 'sep' }),
      el('span', null, el('i', { class: 'dot', style: `background:${pidana.size ? 'var(--color-bad)' : 'var(--color-ok)'}` }), el('b', { text: fmtInt(pidana.size) }), ' risiko pidana terbuka'));

    // next steps: not done, all in-profile prerequisites done
    const nb = $('#next'); nb.classList.remove('dash-skeleton', 'cx-fail');
    const inSet = new Set(need.map((r) => r.id));
    const nexts = open.filter((r) => r.durasi != null).filter((r) => m.parents.get(r.id).every((e) => !inSet.has(e.dari) || isDone(m.byId.get(e.dari))))
      .sort((a, b) => (sc.crit.has(b.id) - sc.crit.has(a.id)) || ((sc.res.get(a.id) || {}).start || 0) - ((sc.res.get(b.id) || {}).start || 0) || a.fase.localeCompare(b.fase) || a.urut - b.urut)
      .slice(0, 3);
    nb.replaceChildren(...(nexts.length ? nexts.map((r, i) => {
      const d = el('button', { class: 'cx-btn', type: 'button', text: 'Lihat detail' });
      d.addEventListener('click', () => openIzin(r.id));
      return el('div', { class: 'cx-nx', 'data-key': r.id },
        el('span', { class: 'n', text: String(i + 1) }),
        el('div', null, el('div', { class: 't', text: r.nama }),
          el('div', { class: 'm', text: `${r.instansi}${r.durasi != null ? ` · ± ${fmtInt(durOf(r))} ${r.durasi_satuan}` : ''}` })),
        el('div', { class: 'a' }, statusBtn(r), sc.crit.has(r.id) ? el('span', { class: 'cx-chip bad', text: 'Jalur kritis' }) : null, d));
    }) : [el('p', { class: 'cx-ready ok', text: open.length ? 'Lengkapi prasyarat yang masih disiapkan atau diajukan terlebih dahulu.' : 'Tidak ada langkah tersisa untuk tahap ini.' })]));

    // need list grouped by lapis
    const box = $('#need');
    box.classList.remove('dash-skeleton', 'cx-fail');
    const groups = d3.groups(need.slice().sort((a, b) => a.fase.localeCompare(b.fase) || a.urut - b.urut), (r) => r.fase);
    state.needOpen = state.needOpen || new Map();
    box.replaceChildren(...groups.map(([f, rs]) => { const nd = rs.filter(isDone).length; const g = el('details', { class: 'cx-need-grp', open: (state.needOpen.has(f) ? state.needOpen.get(f) : nd < rs.length) ? true : null },
      el('summary', null, el('span', { class: 'cx-dot', style: `background:${faseColor(f)}` }), el('span', { class: 'nm', text: rs[0].fase_nama }),
        el('span', { class: 'bar' }, el('i', { style: `width:${(nd / rs.length) * 100}%` })),
        el('span', { class: 'cnt' }, `${nd}/${rs.length} `, el('span', { class: 'chev', text: '›' }))),
      ...rs.map((r) => {
        const nm = el('button', { class: 'cx-link', type: 'button', text: r.nama });
        nm.addEventListener('click', () => openIzin(r.id));
        const ss = sanksiOf(r);
        const rk = isDone(r)
          ? el('div', { class: 'rk ok', text: '✓ Terpenuhi' })
          : el('div', { class: 'rk' }, 'Jika tidak ada: ', ss.length ? ss.map((s) => `${s.singkat} (${shortAncaman(s)})`).join(' · ') : r.konsekuensi);
        return el('div', { class: 'cx-need-item', 'data-key': r.id },
          statusBtn(r),
          el('div', null,
            el('div', { class: 'nm' }, nm,
              r.syarat_rkab === 'Ya' ? el('span', { class: 'cx-chip rkab', text: 'Syarat RKAB' }) : null,
              r.syarat_rkab === 'Gerbang' ? el('span', { class: 'cx-chip bad', text: 'Gerbang' }) : null,
              r.sifat === 'Kondisional' ? el('span', { class: 'cx-chip kond', text: condLabel(r) }) : null),
            el('div', { class: 'dur', text: r.durasi != null ? `${r.instansi} · ± ${fmtInt(durOf(r))} ${r.durasi_satuan} (${r.durasi_jenis.toLowerCase()})` : `${r.instansi} · kewajiban berulang` })),
          rk);
      })); g.addEventListener('toggle', () => state.needOpen.set(f, g.open)); return g; }));

    // risks
    const rb = $('#risk'); rb.classList.remove('dash-skeleton', 'cx-fail');
    const agg = new Map();
    open.forEach((r) => sanksiOf(r).forEach((s) => { const a = agg.get(s.id) || { s, izin: [] }; a.izin.push(r); agg.set(s.id, a); }));
    const list = Array.from(agg.values()).sort((a, b) => LVL[a.s.tingkat] - LVL[b.s.tingkat] || (b.s.penjara_maks_tahun || 0) - (a.s.penjara_maks_tahun || 0));
    rb.replaceChildren(...(list.length ? list.map(({ s, izin }) => el('div', { class: 'cx-risk-item', 'data-key': s.id },
      el('span', { class: `cx-lvl ${s.tingkat}`, text: s.tingkat }),
      el('div', null,
        el('div', { class: 'h', text: s.singkat }),
        el('div', { class: 'a', text: s.ancaman }),
        el('div', { class: 'b', text: s.dasar_hukum }),
        el('div', { class: 'cx-rel', style: 'margin-top:6px' }, ...izin.map((r) => { const b = el('button', { class: 'cx-btn', type: 'button', text: r.singkat }); b.addEventListener('click', () => openIzin(r.id)); return b; })))))
      : [el('p', { class: 'cx-ready ok', text: 'Tidak ada risiko terbuka: semua izin untuk tahap ini bertanda lengkap.' })]));

    // mini ladder
    const ml = $('#miniladder');
    if (allOk('eskalasi')) {
      const es = rows('eskalasi').slice().sort((a, b) => a.urut - b.urut);
      const main = es.filter((r) => r.jalur === 'Bertingkat'), short = es.filter((r) => r.jalur === 'Pintas');
      const val = (r) => (r.durasi_hari == null ? '' : Number(r.kali) > 1 ? ` ${r.kali} × ${r.durasi_hari} hari` : ` ≤ ${r.durasi_hari} hari`);
      ml.replaceChildren(el('div', { class: 'cx-mini-ladder' },
        el('span', { class: 'cx-muted', text: 'Sanksi administratif berjalan:' }),
        ...main.map((r, i) => [i ? el('span', { class: 'cx-muted', text: '→' }) : null, el('span', { class: `s ${i === main.length - 1 ? 'l3' : ''}`, text: r.tahap + val(r) })])),
        el('p', { class: 'cx-sec-note', text: 'Jalur pintas tanpa peringatan: ' + short.map((r) => `${r.tahap.toLowerCase()} (${r.keterangan.charAt(0).toLowerCase() + r.keterangan.slice(1, -1)})`).join('; ') + '.' }));
    }

    drawGatesSummary();
  };

  const gateItems = (excludeRkab) => {
    const m = getModel();
    return m.relasi.filter((e) => e.ke === 'GO' && e.jenis === 'gerbang' && !(excludeRkab && e.dari === 'I28'))
      .map((e) => ({ e, r: m.byId.get(e.dari) }));
  };
  const gateRow = (r, text, i) => {
    const title = el('button', { class: 'cx-link', type: 'button', text: r.nama });
    title.addEventListener('click', () => openIzin(r.id));
    return el('div', { class: 'cx-gate' },
      el('span', { class: 'cx-gate-ico', style: isDone(r) ? 'background:color-mix(in srgb,var(--color-ok) 14%,transparent);color:var(--color-ok)' : null, text: isDone(r) ? '✓' : String(i + 1) }),
      el('div', null, el('h4', null, title, el('span', { style: 'margin-left:8px' }, statusBtn(r))), el('p', { text: text })));
  };
  const drawGates = (boxSel, excludeRkab) => {
    const box = $(boxSel);
    if (!prep(box, ['izin', 'relasi'])) return;
    box.replaceChildren(...gateItems(excludeRkab).map(({ e, r }, i) => gateRow(r, e.keterangan + (r.kondisi ? ' Berlaku ' + r.kondisi.charAt(0).toLowerCase() + r.kondisi.slice(1) + '.' : ''), i)));
  };
  const drawGatesSummary = () => {
    const box = $('#gates');
    if (!prep(box, ['izin', 'relasi'])) return;
    const P = prof(); const m = getModel();
    let list;
    if (physical(P.tahap)) list = gateItems(false).filter(({ r }) => inProfile(r, P)).map(({ e, r }) => [r, e.keterangan]);
    else if (['T2', 'T3'].includes(P.tahap)) list = ['I36', 'I21', 'I22'].map((id) => m.byId.get(id)).filter((r) => r && inProfile(r, P)).map((r) => [r, r.fungsi]);
    else list = [];
    box.replaceChildren(...(list.length ? list.map(([r, t], i) => gateRow(r, t, i))
      : [el('p', { class: 'cx-muted cx-small', text: 'Tahap ini tidak memiliki gerbang kegiatan fisik tersendiri.' })]));
  };

  /* ---------- checklist progress ---------- */
  const drawProgress = () => {
    const box = $('#prog');
    if (!allOk('izin', 'relasi', 'tahap')) { box.replaceChildren(); return; }
    const P = prof(); const m = getModel(); const t = tahapRow(P.tahap);
    const items = m.izin.filter((r) => inProfile(r, P));
    const cnt = (s) => items.filter((r) => stOf(r) === s).length;
    const n = items.length || 1;
    const segs = [['Lengkap', 'var(--color-ok)'], ['Tidak berlaku', 'var(--color-ok)'], ['Diajukan', 'var(--color-info, #3B82C4)'], ['Disiapkan', 'var(--color-warn)'], ['Belum ada', 'var(--color-bad)'], ['Kedaluwarsa', 'var(--color-bad)']];
    const bar = el('div', { class: 'cx-prog-bar', role: 'img', 'aria-label': 'Kemajuan kelengkapan' },
      ...segs.map(([s, c]) => el('span', { style: `width:${(cnt(s) / n) * 100}%;background:${c}` })));
    const txt = el('div', { class: 'cx-prog-txt' },
      el('span', null, el('b', { class: 'n', text: `${cnt('Lengkap') + cnt('Tidak berlaku')}/${items.length}` }), ` lengkap untuk tahap ${t ? t.nama.toLowerCase() : ''}`),
      el('span', { text: `${cnt('Diajukan')} diajukan` }), el('span', { text: `${cnt('Disiapkan')} disiapkan` }), el('span', { text: `${cnt('Belum ada') + cnt('Kedaluwarsa')} belum ada` }), el('span', { text: `${cnt('Belum dicek')} belum dicek` }));
    const blockers = items.filter((r) => ['Belum ada', 'Kedaluwarsa', 'Disiapkan', 'Diajukan'].includes(stOf(r)));
    let ready;
    if (blockers.length) {
      ready = el('div', { class: 'cx-ready bad' }, el('b', { text: L(`Belum ${t ? t.siap : 'siap'}. `, `Not yet ${t ? tr(t.siap, 'en') : 'ready'}. `) }), 'Masih kurang: ',
        ...blockers.map((r, i) => [i ? ', ' : '', (() => { const b = el('button', { class: 'cx-link', type: 'button', text: r.singkat }); b.addEventListener('click', () => { state.sel = r.id; drawTable(); drawDetail(); }); return b; })()]), '.');
    } else if (!cnt('Belum dicek') && items.length) {
      ready = el('div', { class: 'cx-ready ok' }, el('b', { text: 'Semua izin untuk tahap ini bertanda lengkap. ' }), `Perusahaan ${t ? t.siap : 'siap'}.`);
    } else {
      ready = el('div', { class: 'cx-ready' }, `${cnt('Belum dicek')} izin belum dicek. Tandai statusnya untuk melihat kesiapan tahap ini.`);
    }
    box.replaceChildren(bar, txt, ready);
  };

  /* ---------- graph model ---------- */
  let modelKey = null, model = null;
  const getModel = () => {
    const izin = rows('izin'), relasi = rows('relasi');
    const key = izin.length + ':' + relasi.length;
    if (model && modelKey === key) return model;
    const byId = new Map(izin.map((r) => [r.id, r]));
    const parents = new Map(izin.map((r) => [r.id, []]));
    const children = new Map(izin.map((r) => [r.id, []]));
    const edges = relasi.filter((e) => byId.has(e.dari) && byId.has(e.ke));
    edges.forEach((e) => { parents.get(e.ke).push(e); children.get(e.dari).push(e); });
    // longest-path layering, then pull pure sources down next to their first child
    const depth = new Map(); const visiting = new Set();
    const dep = (id) => {
      if (depth.has(id)) return depth.get(id);
      if (visiting.has(id)) return 0;
      visiting.add(id);
      const ps = parents.get(id);
      const v = ps.length ? 1 + Math.max(...ps.map((e) => dep(e.dari))) : 0;
      visiting.delete(id); depth.set(id, v); return v;
    };
    izin.forEach((r) => dep(r.id));
    for (let pass = 0; pass < 3; pass++) {
      izin.forEach((r) => {
        if (!parents.get(r.id).length && children.get(r.id).length) {
          const m = Math.min(...children.get(r.id).map((e) => depth.get(e.ke)));
          depth.set(r.id, Math.max(0, m - 1));
        }
      });
    }
    const walk = (start, dir) => {
      const seen = new Set(); const stack = [start];
      while (stack.length) {
        const id = stack.pop();
        (dir === 'up' ? parents.get(id).map((e) => e.dari) : children.get(id).map((e) => e.ke)).forEach((n) => {
          if (!seen.has(n)) { seen.add(n); stack.push(n); }
        });
      }
      return seen;
    };
    model = { izin, relasi: edges, byId, parents, children, depth, walk };
    modelKey = key;
    return model;
  };

  const drawSorotan = () => {
    const box = $('#sorotan');
    if (!prep(box, ['regulasi'])) return;
    const data = rows('regulasi').filter((r) => r.sorotan).sort((a, b) => (b.urut === 20 || b.urut === 21 ? 1 : 0) - (a.urut === 20 || a.urut === 21 ? 1 : 0) || a.urut - b.urut);
    box.replaceChildren(...data.map((r) => el('div', { class: `cx-hl-item ${r.status === 'Berlaku' ? 'new' : 'old'}` },
      el('div', { class: 't' }, el('span', { class: `cx-chip ${r.status === 'Berlaku' ? 'ok' : 'warn'}`, text: r.status }), el('span', { text: r.nomor })),
      el('p', { text: r.sorotan }))));
  };

  /* ---------- checklist ---------- */
  const faseSel = $('#f-fase');
  const syncFilterUi = () => {
    faseSel.value = state.fase;
    $('#f-sifat').value = state.sifat;
    $('#f-rkab').value = state.rkab ? 'rkab' : '';
    $('#f-all').value = state.all ? 'all' : '';
  };
  $('#q').addEventListener('input', (ev) => { state.q = ev.target.value.trim().toLowerCase(); drawTable(); });
  faseSel.addEventListener('change', () => { state.fase = faseSel.value; drawTable(); });
  $('#f-sifat').addEventListener('change', (ev) => { state.sifat = ev.target.value; drawTable(); });
  $('#f-rkab').addEventListener('change', (ev) => { state.rkab = ev.target.value === 'rkab'; drawTable(); });
  $('#f-all').addEventListener('change', (ev) => { state.all = ev.target.value === 'all'; drawTable(); drawDetail(); });

  const fillFaseOptions = () => {
    const seen = new Map();
    rows('izin').filter((r) => r.sifat !== 'Tujuan').forEach((r) => seen.set(r.fase, r.fase_nama));
    const want = ['', ...Array.from(seen.keys()).sort()].join('|');
    if (faseSel.dataset.opts !== want) {
      faseSel.replaceChildren(el('option', { value: '', text: 'Semua lapis' }), ...Array.from(seen.keys()).sort().map((f) => el('option', { value: f, text: seen.get(f) })));
      faseSel.dataset.opts = want;
    }
    faseSel.value = state.fase;
  };

  const cycleStatus = (id) => {
    const r = getModel().byId.get(id); if (!r) return;
    const cur = stOf(r);
    state.status.set(id, STATUSES[(STATUSES.indexOf(cur) + 1) % STATUSES.length]);
    afterStatusChange(id);
  };
  const setStatus = (id, s) => { state.status.set(id, s); afterStatusChange(id); };
  const afterStatusChange = () => { renderAll(); };

  const drawTable = () => {
    const tb = $('#tb-izin');
    const tbl = $('#tbl-izin');
    if (!allOk('izin')) {
      tb.replaceChildren(el('tr', null, el('td', { colspan: '6', class: anyBad('izin') ? 'cx-fail' : 'dash-skeleton', text: anyBad('izin') ? 'Gagal memuat' : '—' })));
      return;
    }
    fillFaseOptions();
    const q = state.q;
    const data = rows('izin').filter((r) => r.sifat !== 'Tujuan')
      .filter((r) => !state.fase || r.fase === state.fase)
      .filter((r) => !state.sifat || r.sifat === state.sifat)
      .filter((r) => !state.rkab || rkabIzin().has(r.id))
      .filter((r) => state.all || inProfile(r))
      .filter((r) => !q || [r.nama, r.singkat, r.instansi, r.dasar_hukum, r.dokumen].join(' ').toLowerCase().includes(q))
      .sort((a, b) => a.fase.localeCompare(b.fase) || a.urut - b.urut);
    tbl.dataset.count = String(data.length);
    if (!data.length) {
      tb.replaceChildren(el('tr', null, el('td', { colspan: '6', class: 'cx-muted cx-small', text: 'Tidak ada izin yang cocok dengan filter.' })));
      return;
    }
    tb.replaceChildren(...data.map((r) => {
      const st = stOf(r);
      const stBtn = statusBtn(r);
      const tr = el('tr', { 'data-key': r.id, class: state.sel === r.id ? 'sel' : null, tabindex: '0' },
        el('td', null, el('div', { class: 'nm' }, el('span', { class: 'cx-dot', style: `background:${faseColor(r.fase)}` }), el('span', { text: r.nama }))),
        el('td', { class: 'inst col-inst', text: r.instansi }),
        el('td', null, el('span', { class: `cx-chip ${r.sifat === 'Wajib' ? 'wajib' : 'kond'}`, text: r.sifat })),
        el('td', null, el('span', { class: `cx-chip ${r.syarat_rkab === 'Ya' || r.syarat_rkab === 'Gerbang' ? 'rkab' : ''}`, text: r.syarat_rkab })),
        el('td', { class: 'masa col-masa', text: r.masa_berlaku }),
        el('td', null, stBtn));
      const pick = () => { state.sel = r.id; $$('#tb-izin tr').forEach((t) => t.classList.toggle('sel', t.dataset.key === r.id)); drawDetail(); };
      tr.addEventListener('click', pick);
      tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
      return tr;
    }));
  };

  const relButtons = (list, go) => (list.length
    ? el('div', { class: 'cx-rel' }, ...list.map((r) => { const b = el('button', { class: 'cx-btn', type: 'button', text: r.singkat }); b.addEventListener('click', () => go(r.id)); return b; }))
    : el('p', { class: 'cx-muted cx-small', text: 'Tidak ada.' }));

  const drawDetail = () => {
    const box = $('#detail');
    if (!prep(box, ['izin', 'relasi', 'sanksi'])) return;
    const m = getModel();
    const visible = $$('#tb-izin tr[data-key]').map((t) => t.dataset.key);
    if (!state.sel || !m.byId.has(state.sel)) state.sel = visible[0] || 'I28';
    const r = m.byId.get(state.sel);
    const w = `id=${r.id}`;
    const f = (field, tag = 'span', cls) => el(tag, { 'data-source': 'izin', 'data-field': field, 'data-where': w, class: cls || null, text: r[field] });
    const pick = (id) => { state.sel = id; $$('#tb-izin tr').forEach((t) => t.classList.toggle('sel', t.dataset.key === id)); drawDetail(); };
    const ups = m.parents.get(r.id).map((e) => m.byId.get(e.dari)).filter((x) => x.sifat !== 'Tujuan');
    const downs = m.children.get(r.id).map((e) => m.byId.get(e.ke));
    const sMap = new Map(rows('sanksi').map((s) => [s.id, s]));
    const sids = String(r.sanksi_ids || '').split(',').map((s) => s.trim()).filter((s) => sMap.has(s));

    const seg = statusBtn(r);
    const rkDocs = rows('dokumen_rkab').filter((d) => String(d.izin).split(',').includes(r.id));
    const rkBox = rkDocs.length ? el('div', { 'data-source': 'dokumen_rkab' }, el('h4', { text: `Dipakai dalam dokumen RKAB (${rkDocs.length})` }),
      el('ul', { class: 'cx-docs' }, ...rkDocs.map((d) => el('li', null, el('span', { class: 'cx-chip', text: d.matrik.split(' · ')[0] }), el('span', null, el('b', { style: 'font-weight:500', text: d.dokumen }), ' — ', d.isi)))),
      (() => { const b = el('button', { class: 'cx-btn', type: 'button', style: 'margin-top:8px', text: 'Buka kelengkapan dokumen RKAB →' }); b.addEventListener('click', () => showPage('rkab', { scroll: true })); return b; })()) : null;

    const docs = String(r.dokumen || '').split(' | ').filter(Boolean);
    const dkey = (i) => r.id + ':' + i;
    const ul = el('ul', { class: 'cx-docs', 'data-source': 'izin' }, ...docs.map((d, i) => {
      const id = 'doc-' + r.id + '-' + i;
      const cb = el('input', { type: 'checkbox', id, checked: state.docs.get(dkey(i)) ? true : null });
      cb.addEventListener('change', () => { state.docs.set(dkey(i), cb.checked); docCount.textContent = `${docs.filter((_, j) => state.docs.get(dkey(j))).length}/${docs.length} ada`; });
      return el('li', null, cb, el('label', { for: id, text: d }));
    }));
    const docCount = el('span', { class: 'cx-chip', text: `${docs.filter((_, j) => state.docs.get(dkey(j))).length}/${docs.length} ada` });

    const mapBtn = el('button', { class: 'cx-btn', type: 'button', text: 'Lihat di peta keterkaitan →' });
    mapBtn.addEventListener('click', () => openGraph(r.id));
    const portBtn = r.id === 'I42' ? el('button', { class: 'cx-btn', type: 'button', style: 'margin-left:6px', text: 'Daftar dokumen pelabuhan →' }) : null;
    if (portBtn) portBtn.addEventListener('click', () => showPage('pelabuhan', { scroll: true }));

    const sanksiBox = sids.length ? el('div', { class: 'cx-rel', 'data-source': 'sanksi' }, ...sids.map((s) => {
      const b = el('button', { class: 'cx-btn', type: 'button', text: sMap.get(s).singkat });
      b.addEventListener('click', () => showPage('ringkasan', { scroll: true, sub: 'risiko' }));
      return b;
    })) : null;

    box.replaceChildren(...[
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center' },
        el('span', { class: 'cx-chip' }, el('span', { class: 'cx-dot', style: `background:${faseColor(r.fase)}` }), f('fase_nama')),
        el('span', { class: `cx-chip ${r.sifat === 'Wajib' ? 'wajib' : 'kond'}` }, f('sifat')),
        r.syarat_rkab === 'Ya' ? el('span', { class: 'cx-chip rkab', text: 'Syarat RKAB' }) : null,
        r.syarat_rkab === 'Gerbang' ? el('span', { class: 'cx-chip bad', text: 'Gerbang kegiatan fisik' }) : null,
        inProfile(r) ? el('span', { class: 'cx-chip ok', text: 'Dibutuhkan di tahap ini' }) : el('span', { class: 'cx-chip', text: 'Di luar tahap/profil terpilih' })),
      f('nama', 'h3'),
      r.kondisi ? el('p', { class: 'cx-muted cx-small' }, 'Berlaku: ', f('kondisi')) : null,
      el('div', null, el('h4', { text: 'Status Anda' }), seg),
      (() => {
        const pi = el('input', { class: 'cx-input', type: 'text', id: 'pic-' + r.id, value: state.pic.get(r.id) || '', placeholder: 'mis. Tim Perizinan', autocomplete: 'off' });
        const ti = el('input', { class: 'cx-input', type: 'date', id: 'tgt-' + r.id, value: state.tgt.get(r.id) || '' });
        pi.addEventListener('change', () => { const v = pi.value.trim(); if (v) state.pic.set(r.id, v); else state.pic.delete(r.id); });
        ti.addEventListener('change', () => { if (ti.value) state.tgt.set(r.id, ti.value); else state.tgt.delete(r.id); drawTgtNote(); });
        const note = el('p', { class: 'cx-small cx-pt-note' });
        const drawTgtNote = () => {
          const o = allOk('izin', 'relasi', 'tahap') ? schedule().res.get(r.id) : null; const tv = state.tgt.get(r.id);
          if (!o || o.done || !tv) { note.textContent = o && !o.done ? `Jadwal model: selesai ${fmtD(o.end)}.` : ''; note.className = 'cx-small cx-pt-note'; return; }
          const diff = Math.round((Date.parse(tv + 'T00:00:00Z') - o.end) / DAY);
          note.textContent = diff > 0 ? `Target ${diff} hari lebih lambat dari jadwal model (${fmtD(o.end)}).` : `Target sesuai jadwal model (${fmtD(o.end)}).`;
          note.className = 'cx-small cx-pt-note' + (diff > 0 ? ' late' : '');
        };
        drawTgtNote();
        return el('div', { class: 'cx-pt' }, el('h4', { text: 'Penanggung jawab & target' }),
          el('div', { class: 'cx-pt-grid' }, el('label', { for: 'pic-' + r.id }, el('span', { text: 'PIC' }), pi), el('label', { for: 'tgt-' + r.id }, el('span', { text: 'Target selesai' }), ti)), note);
      })(),
      (r.id === 'I04' && allOk('perpanjangan_info')) ? (() => {
        const W = ppWin(); if (!W) return null;
        const b = el('button', { class: 'cx-btn', type: 'button', text: 'Perpanjangan IUP →' }); b.addEventListener('click', () => showPage('perpanjangan', { scroll: true }));
        return el('div', { class: `cx-iup-ban ${W.lvl === 'none' ? 'info' : W.lvl}` }, el('span', { class: 'ic', text: '⏳' }), el('div', null, el('b', { text: `Berlaku s.d. ${fmtD(W.akhir)}` }), el('span', { text: `${W.label}. Batas pengajuan perpanjangan ${fmtD(W.batas)}.` }), el('div', null, b)));
      })() : null,
      el('dl', { class: 'cx-kv' },
        el('dt', { text: 'Penerbit' }), el('dd', null, f('instansi')),
        el('dt', { text: 'Dasar hukum' }), el('dd', null, f('dasar_hukum')),
        el('dt', { text: 'Masa berlaku' }), el('dd', null, f('masa_berlaku')),
        r.durasi != null ? el('dt', { text: 'Lama pengurusan' }) : null,
        r.durasi != null ? el('dd', null, el('span', { 'data-source': 'izin', 'data-field': 'durasi', 'data-where': w, text: fmtInt(r.durasi) }), ` ${r.durasi_satuan} · ${r.durasi_jenis} · ${r.durasi_pihak}`, el('div', { class: 'cx-muted', text: r.durasi_dasar })) : null,
        r.tenggat ? el('dt', { text: 'Tenggat' }) : null, r.tenggat ? el('dd', null, f('tenggat')) : null),
      el('div', null, el('h4', { text: 'Kenapa penting' }), f('fungsi', 'p')),
      (() => { const ps = allOk('permen17') ? p17For(r.id) : []; if (!ps.length) return null;
        const b = el('button', { class: 'cx-btn', type: 'button', style: 'margin-top:8px', text: 'Buka matriks Permen 17 →' }); b.addEventListener('click', () => showPage('permen17', { scroll: true }));
        return el('div', { 'data-source': 'permen17' }, el('h4', { text: `Ketentuan Permen ESDM 17/2025 (${ps.length})` }),
          el('ul', { class: 'cx-docs' }, ...ps.map((p) => el('li', null, el('span', { class: 'cx-chip', style: 'flex:none', text: p.pasal.replace(/ ayat.*$/, '').replace(/ huruf.*$/, '') }), el('span', { text: p.ketentuan })))), b); })(),
      rkBox,
      el('div', null, el('h4', { style: 'display:flex;gap:8px;align-items:center' }, 'Dokumen yang harus dimiliki', docCount), ul),
      el('div', { 'data-source': 'relasi izin' }, el('h4', { text: 'Butuh lebih dulu' }), relButtons(ups, pick)),
      el('div', { 'data-source': 'relasi izin' }, el('h4', { text: 'Membuka jalan untuk' }), relButtons(downs.filter((x) => x.sifat !== 'Tujuan'), pick),
        downs.some((x) => x.id === 'GO') ? el('p', { class: 'cx-small', style: 'margin-top:6px;color:var(--color-bad)', text: 'Gerbang langsung menuju mulai produksi.' }) : null),
      el('div', null, el('h4', { text: 'Jika tidak terpenuhi' }), el('div', { class: 'cx-warnbox' }, f('konsekuensi', 'p')), sanksiBox ? el('div', { style: 'margin-top:8px' }, sanksiBox) : null),
      el('div', null, mapBtn, portBtn)].filter(Boolean));
  };

  /* ---------- timeline ---------- */
  $('#tl-open').addEventListener('change', (ev) => { state.tlOpen = ev.target.value === 'open'; drawTimeline(); });
  $('#tl-reset').addEventListener('click', () => { state.dur.clear(); renderAll(); });
  const skSel = $('#tl-skenario');
  skSel.addEventListener('change', () => dash.setParams({ skenario: skSel.value }));
  const drawSkenarioSel = () => {
    if (!allOk('skenario_rkab')) return;
    const ss = rows('skenario_rkab').slice().sort((x, y) => x.urut - y.urut);
    if (skSel.options.length !== ss.length) skSel.replaceChildren(...ss.map((s) => el('option', { value: s.id, text: `Evaluasi RKAB: ${s.label} (${s.hk} HK)` })));
    skSel.value = prof().skenario;
  };

  const drawTimelineSummary = (sc) => {
    const box = $('#tl-sum');
    const t = tahapRow(sc.P.tahap);
    $('#tl-title').textContent = `Timeline compliance — ${t ? t.nama : ''}`;
    const open = Array.from(sc.res.values()).filter((o) => !o.done);
    if (!sc.res.size) { box.replaceChildren(el('p', { class: 'cx-ready', text: 'Tahap ini tidak memiliki izin dengan lama pengurusan.' })); return; }
    const critList = Array.from(sc.res.values()).filter((o) => sc.crit.has(o.r.id)).sort((a, b) => a.start - b.start);
    let wd = 0; for (let x = sc.t0; x < sc.ready; x += DAY) if (!wk(x)) wd += 1;
    box.replaceChildren(...[
      open.length
        ? el('div', { class: 'cx-ready', style: 'margin-bottom:var(--cds-pad-md)' },
          'Mulai pengajuan ', el('b', { text: fmtD(sc.t0) }), ' → ', t ? t.siap : 'siap', ' pada ', el('b', { text: fmtD(sc.ready) }),
          ` (± ${d3.format('.1f')((sc.ready - sc.t0) / (DAY * 30.44)).replace('.', ',')} bulan, ${fmtInt(wd)} hari kerja). `,
          critList.length ? ['Jalur kritis: ', el('b', { style: 'font-weight:500', text: critList.map((o) => o.r.singkat).join(' → ') }), '. Mempercepat izin di jalur ini mempercepat seluruh tahap.'] : '')
        : el('div', { class: 'cx-ready ok', style: 'margin-bottom:var(--cds-pad-md)', text: 'Semua izin untuk tahap ini bertanda lengkap.' }),
      sc.warns.length ? el('div', { class: 'cx-ready bad', style: 'margin-bottom:var(--cds-pad-md)' }, el('b', { text: 'Perhatian' }), el('ul', { class: 'cx-warnlist' }, ...sc.warns.map((w) => el('li', { text: w })))) : null].filter(Boolean));
  };

  const drawTimeline = () => {
    const box = $('#gantt');
    if (box.closest('[hidden]')) return;
    if (!prep(box, ['izin', 'relasi', 'tahap'])) { $('#tl-sum').replaceChildren(); return; }
    const sc = schedule();
    drawTimelineSummary(sc);
    let items = Array.from(sc.res.values());
    if (state.tlOpen) items = items.filter((o) => !o.done);
    items.sort((a, b) => a.start - b.start || a.end - b.end || a.r.fase.localeCompare(b.r.fase));
    if (!items.length) { box.replaceChildren(el('p', { class: 'cx-muted cx-small', text: 'Tidak ada izin untuk ditampilkan.' })); return; }
    const d0 = sc.t0;
    const d1 = Math.max(sc.ready, ...items.map((o) => o.end)) + 20 * DAY;
    const pct = (t) => ((t - d0) / (d1 - d0)) * 100;
    const t = tahapRow(sc.P.tahap);

    // axis ticks
    const months = (d1 - d0) / (DAY * 30.44);
    const step = months > 30 ? 6 : months > 15 ? 3 : months > 8 ? 2 : 1;
    const ticks = [];
    let dt = new Date(d0); let tm = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 1);
    while (tm < d1) { const d = new Date(tm); if (d.getUTCMonth() % step === 0) ticks.push(tm); tm = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); }
    const axis = el('div', { class: 'cx-g-head cx-g-axis' }, ...ticks.map((x) => {
      const d = new Date(x);
      return el('span', { style: `left:${pct(x)}%`, text: `${BLN[d.getUTCMonth()]}${d.getUTCMonth() === 0 || x === ticks[0] ? ' ' + String(d.getUTCFullYear()).slice(2) : ''}` });
    }));

    // overlay: grid, RKAB windows, today
    const ov = el('div', { class: 'cx-g-overlay' });
    ticks.forEach((x) => ov.append(el('div', { class: 'cx-g-grid', style: `left:${pct(x)}%` })));
    for (let y = new Date(d0).getUTCFullYear(); y <= new Date(d1).getUTCFullYear(); y++) {
      const a = Math.max(d0, Date.UTC(y, 9, 1)), b = Math.min(d1, Date.UTC(y, 10, 16));
      if (b > a) ov.append(el('div', { class: 'cx-g-win', style: `left:${pct(a)}%;width:${pct(b) - pct(a)}%` }));
    }
    const now = todayUTC();
    if (now >= d0 && now <= d1) ov.append(el('div', { class: 'cx-g-today', style: `left:${pct(now)}%` }));

    const tip = el('div', { class: 'cx-tip' });
    const left = el('div', null, el('div', { class: 'cx-g-head', style: 'padding-top:10px;color:var(--color-fg-muted)', text: 'Izin / dokumen' }));
    const body = el('div', { class: 'cx-g-body' }, ov);
    items.forEach((o) => {
      const r = o.r; const c = faseColor(r.fase);
      const inp = el('input', { type: 'number', min: '0', max: '999', step: '1', value: String(durOf(r)), 'aria-label': `Durasi ${r.singkat}` });
      inp.addEventListener('change', () => { const v = Math.max(0, Math.min(999, Math.round(Number(inp.value) || 0))); state.dur.set(r.id, v); renderAll(); });
      const nm = el('button', { class: 'cx-link', type: 'button', style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: r.singkat });
      nm.addEventListener('click', () => openIzin(r.id));
      left.append(el('div', { class: 'cx-g-lbl', 'data-key': r.id },
        el('div', { class: 't' }, el('span', { class: 'cx-dot', style: `background:${c}` }), nm, sc.crit.has(r.id) ? el('span', { class: 'cx-chip bad', text: 'kritis' }) : null),
        o.done
          ? el('div', { class: 'm' }, el('span', { class: 'cx-chip ok', text: stOf(r) }), 'tidak menambah waktu')
          : el('div', { class: 'm' }, inp, r.durasi_satuan, el('span', { class: `cx-chip ${r.durasi_jenis === 'Regulasi' ? 'ok' : 'kond'}`, text: r.durasi_jenis }))));
      const row = el('div', { class: 'cx-g-row' });
      if (o.deadline && !o.done) row.append(el('div', { class: 'cx-g-dl', style: `left:${pct(o.deadline)}%`, title: `Batas pengajuan RKAB ${fmtD(o.deadline)} (${o.rule})` }));
      if (o.wait) row.append(el('div', { class: 'cx-g-wait', style: `left:${pct(o.wait.from)}%;width:${pct(o.wait.to) - pct(o.wait.from)}%` }));
      const bar = el('div', { class: `cx-g-bar ${r.durasi_jenis === 'Estimasi' ? 'est' : ''} ${sc.crit.has(r.id) ? 'crit' : ''} ${o.done ? 'done' : ''}`, style: `left:${pct(o.start)}%;width:${Math.max(0.4, pct(o.end) - pct(o.start))}%;background-color:${c}` });
      bar.addEventListener('mousemove', (ev) => showTip(tip, box, ev, [
        el('div', { class: 's', text: o.done ? 'Sudah dimiliki' : `${fmtD(o.start)} – ${fmtD(o.end)}` }),
        el('div', { text: r.nama }),
        el('div', { class: 's', text: o.done ? '' : `${durOf(r)} ${r.durasi_satuan} · ${r.durasi_pihak}` }),
        el('div', { class: 's', text: r.durasi_dasar }),
        rkabSegs(r) && !o.done ? el('div', { class: 's', text: 'Tahap: ' + rkabSegs(r).map((s) => `${s.t} ${s.hk}`).join(' → ') + ' HK' }) : null,
        o.deadline ? el('div', { class: 's', text: `Batas pengajuan ${fmtD(o.deadline)} (${o.rule})` }) : null].filter(Boolean)));
      bar.addEventListener('mouseleave', () => hideTip(tip));
      const segs = !o.done && rkabSegs(r);
      if (segs) {
        const tot = segs.reduce((x, s) => x + s.hk, 0);
        bar.classList.add('seg');
        segs.forEach((s) => bar.append(el('i', { class: `sg ${s.k}`, style: `width:${(s.hk / tot) * 100}%`, title: `${s.t} ${s.hk} HK` })));
      }
      row.append(bar);
      const lbl = o.done ? 'sudah ada' : `${fmtD(o.start)} – ${fmtD(o.end)}`;
      row.append(pct(o.end) < 72
        ? el('span', { class: 'cx-g-dt', style: `left:calc(${pct(o.end)}% + 6px)`, text: lbl })
        : el('span', { class: 'cx-g-dt', style: `right:calc(${100 - pct(o.start)}% + 6px)`, text: lbl }));
      body.append(row);
    });
    // milestone
    left.append(el('div', { class: 'cx-g-lbl' }, el('div', { class: 't', style: 'font-weight:600', text: t ? `Siap: ${t.siap}` : 'Siap' }), el('div', { class: 'm', text: fmtD(sc.ready) })));
    const ms = el('div', { class: 'cx-g-row' }, el('div', { class: 'cx-g-ms', style: `left:${pct(sc.ready)}%` }),
      el('span', { class: 'cx-g-dt', style: pct(sc.ready) < 72 ? `left:calc(${pct(sc.ready)}% + 12px);color:var(--color-fg);font-weight:600` : `right:calc(${100 - pct(sc.ready)}% + 12px);color:var(--color-fg);font-weight:600`, text: fmtD(sc.ready) }));
    body.append(ms);
    box.replaceChildren(el('div', { class: 'cx-gantt' }, left, el('div', null, axis, body)), tip);
  };

  /* obligations after readiness, computed from Permen 17/2025 */
  const nextQuarterReport = (t) => {
    const d = new Date(t); const y = d.getUTCFullYear(); const q = Math.floor(d.getUTCMonth() / 3);
    const endQ = Date.UTC(y, q * 3 + 3, 0);
    return { due: Date.UTC(y, q * 3 + 3, 15), tw: q + 1, y, endQ };
  };
  const drawRecurring = () => {
    const box = $('#recurring');
    if (!prep(box, ['izin', 'kalender', 'relasi', 'tahap'])) return;
    const P = prof(); const sc = schedule(); const m = getModel();
    const base = Math.max(sc.ready, sc.t0);
    const ex = ['T2', 'T3'].includes(P.tahap);
    const items = [];
    if (P.tahap !== 'T1') {
      // next 4 quarterly reports
      let t = base;
      for (let k = 0; k < 4; k++) {
        const nq = nextQuarterReport(t);
        items.push({ t: nq.due, h: `Laporan berkala ${ex ? 'Eksplorasi' : 'OP'} triwulan ${nq.tw} ${nq.y}`, d: 'Pasal 21 · paling lambat tanggal 15 bulan berikutnya', id: ex ? 'I41' : 'I30' });
        t = nq.due + DAY;
      }
      // next RKAB window
      let y = new Date(base).getUTCFullYear();
      let w0 = Date.UTC(y, 9, 1), w1 = Date.UTC(y, 10, 15);
      if (base > w1) { y += 1; w0 = Date.UTC(y, 9, 1); w1 = Date.UTC(y, 10, 15); }
      items.push({ t: w0, t2: w1, h: `Pengajuan RKAB ${ex ? 'Eksplorasi' : 'OP'} tahun ${y + 1}`, d: 'Pasal 4 ayat (1) huruf b · 1 Okt–15 Nov', id: ex ? 'I36' : 'I28' });
      if (!ex && P.tahap !== 'T7') {
        let yy = new Date(base).getUTCFullYear();
        let p1 = Date.UTC(yy, 6, 31); if (base > p1) { yy += 1; p1 = Date.UTC(yy, 6, 31); }
        const ch = condChoice().find((c) => c.grup === 'perubahan');
        const sel = ch ? ch.sel.id : '';
        const txt = sel === 'perubahan:khusus' ? 'Perubahan karena keadaan Pasal 12(1) dapat diajukan sewaktu-waktu'
          : sel === 'perubahan:perpanjangan' ? 'Penyesuaian RKAB wajib diajukan pada tahun perpanjangan (Pasal 10)'
          : sel === 'perubahan:nol' ? 'Perubahan dapat diajukan sewaktu-waktu setelah perubahan studi kelayakan/perizinan selesai (Pasal 12(2))'
          : `Batas perubahan RKAB reguler ${yy} (setelah laporan triwulan II)`;
        items.push({ t: p1, h: txt, d: 'Pasal 11–13 · evaluasi mengikuti tata waktu Pasal 13', id: 'I40', hl: sel && sel !== 'perubahan:tidak' });
      }
    }
    items.sort((x, y) => x.t - y.t);
    const rec = m.izin.filter((r) => inProfile(r, P) && r.durasi == null);
    const mk = (r, txt, tt) => { const b = el('button', { class: 'cx-link', type: 'button', text: txt }); b.addEventListener('click', () => openIzin(r)); return b; };
    box.replaceChildren(
      items.length ? el('div', { class: 'cx-post' }, ...items.map((it) => el('div', { class: `cx-post-i ${it.hl ? 'hl' : ''}` },
        el('div', { class: 'dt' }, el('b', { text: fmtD(it.t).replace(/ \d{4}$/, '') }), el('span', { text: String(new Date(it.t).getUTCFullYear()) })),
        el('div', null, el('div', { class: 'h' }, getModel().byId.has(it.id) ? mk(it.id, it.h) : it.h, it.t2 ? ` – s.d. ${fmtD(it.t2)}` : ''), el('div', { class: 'd', text: it.d }))))) : null,
      el('h3', { class: 'cx-sub', text: 'Kewajiban yang dipicu kejadian & berulang' }),
      ...(rec.length ? rec.map((r) => el('div', { class: 'cx-gate' }, el('span', { class: 'cx-gate-ico', style: 'background:color-mix(in srgb,var(--color-fg) 8%,transparent);color:var(--color-fg)', text: '↻' }),
        el('div', null, el('h4', null, mk(r.id, r.nama)), el('p', { text: r.tenggat || r.masa_berlaku }), el('p', { text: r.fungsi }))))
        : [el('p', { class: 'cx-muted cx-small', text: 'Tidak ada kewajiban berulang khusus untuk tahap ini.' })]));
  };

  /* ---------- graph ---------- */
  const EDGE = {
    prasyarat: { label: 'Prasyarat (harus ada dulu)', color: 'var(--color-fg-muted)', dash: null, w: 1.2 },
    mengikat: { label: 'Saling mengikat (isi harus konsisten)', color: 'var(--color-warn)', dash: '5 4', w: 1.6 },
    gerbang: { label: 'Gerbang kegiatan fisik', color: 'var(--color-bad)', dash: null, w: 2.2 },
    turunan: { label: 'Kewajiban turunan', color: 'var(--cds-chart-muted)', dash: '1.5 3.5', w: 1.4 },
  };

  const drawLegend = () => {
    const box = $('#g-legend');
    if (!allOk('izin')) { box.replaceChildren(); return; }
    const seen = new Map();
    rows('izin').filter((r) => r.sifat !== 'Tujuan').forEach((r) => seen.set(r.fase, r.fase_nama));
    const sw = (k) => {
      const s = sv('svg', { width: 26, height: 10, viewBox: '0 0 26 10' });
      s.append(sv('line', { x1: 1, y1: 5, x2: 25, y2: 5, stroke: EDGE[k].color, 'stroke-width': EDGE[k].w + 0.4, 'stroke-dasharray': EDGE[k].dash, 'stroke-linecap': EDGE[k].dash ? 'round' : 'butt' }));
      return s;
    };
    box.replaceChildren(
      ...Array.from(seen.keys()).sort().map((f) => el('span', null, el('i', { class: 'cx-dot', style: `background:${faseColor(f)}` }), seen.get(f))),
      el('span', null, el('i', { class: 'cx-sw', style: 'border:1.5px dashed var(--color-fg-muted);background:transparent;height:10px' }), 'Kondisional'),
      ...Object.keys(EDGE).map((k) => el('span', null, sw(k), EDGE[k].label)));
  };

  const wrapText = (t, max) => {
    const words = String(t).split(/\s+/); const lines = []; let cur = '';
    words.forEach((w) => { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) lines.push(cur);
    if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].replace(/.{0,2}$/, '…'); }
    return lines;
  };

  const drawGraph = () => {
    const box = $('#graphbox');
    if (box.closest('[hidden]')) return;
    drawLegend();
    if (!prep(box, ['izin', 'relasi'])) { drawImpact(); return; }
    const m = getModel();
    const layers = d3.groups(m.izin, (r) => m.depth.get(r.id)).sort((a, b) => a[0] - b[0]).map(([, rs]) => rs);
    // order within layer by barycenter of parents (two sweeps)
    const pos = new Map();
    layers.forEach((L) => L.sort((a, b) => a.fase.localeCompare(b.fase) || a.urut - b.urut).forEach((r, i) => pos.set(r.id, i / Math.max(1, L.length - 1))));
    for (let s = 0; s < 2; s++) {
      layers.forEach((L, li) => {
        if (!li) return;
        const bc = (r) => { const ps = m.parents.get(r.id); return ps.length ? d3.mean(ps, (e) => pos.get(e.dari)) : pos.get(r.id); };
        L.sort((a, b) => bc(a) - bc(b));
        L.forEach((r, i) => pos.set(r.id, i / Math.max(1, L.length - 1)));
      });
    }
    const maxPer = d3.max(layers, (L) => L.length);
    const W = Math.max(720, Math.floor(box.clientWidth || 720));
    const gapX = 14, padX = 10, nodeH = 52, gapY = 42, padY = 14;
    const nodeW = Math.min(184, Math.floor((W - padX * 2 - gapX * (maxPer - 1)) / maxPer));
    const H = padY * 2 + layers.length * nodeH + (layers.length - 1) * gapY;
    const xy = new Map();
    layers.forEach((L, li) => {
      const total = L.length * nodeW + (L.length - 1) * gapX;
      const x0 = (W - total) / 2;
      L.forEach((r, i) => xy.set(r.id, { x: x0 + i * (nodeW + gapX), y: padY + li * (nodeH + gapY) }));
    });

    const svg = sv('svg', { class: 'cx-graph', width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Diagram keterkaitan izin pertambangan batubara' });
    const defs = sv('defs');
    Object.entries(EDGE).forEach(([k, v]) => {
      const mk = sv('marker', { id: 'arw-' + k, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      mk.append(sv('path', { d: 'M0,1 L9,5 L0,9 z', style: `fill:${v.color}` }));
      defs.append(mk);
    });
    svg.append(defs);
    const gE = sv('g'); const gN = sv('g');
    svg.append(gE, gN);

    const edgeEls = m.relasi.map((e) => {
      const a = xy.get(e.dari), b = xy.get(e.ke); const st = EDGE[e.jenis] || EDGE.prasyarat;
      const sx = a.x + nodeW / 2, sy = a.y + nodeH, tx = b.x + nodeW / 2, ty = b.y - 2;
      const dy = Math.max(30, (ty - sy) / 2);
      const p = sv('path', { class: 'edge', d: `M${sx},${sy} C${sx},${sy + dy} ${tx},${ty - dy} ${tx},${ty}`, style: `stroke:${st.color};stroke-width:${st.w}`, 'stroke-dasharray': st.dash, 'stroke-linecap': st.dash ? 'round' : 'butt', 'marker-end': `url(#arw-${e.jenis})` });
      p.__e = e; gE.append(p); return p;
    });

    const maxChars = Math.max(10, Math.floor((nodeW - 14) / 6.1));
    const nodeEls = m.izin.map((r) => {
      const { x, y } = xy.get(r.id); const c = faseColor(r.fase); const go = r.id === 'GO';
      const g = sv('g', { class: 'node', transform: `translate(${x},${y})`, tabindex: '0', role: 'button', 'aria-label': r.nama });
      if (go ? !['T4', 'T5', 'T6'].includes(prof().tahap) : !inProfile(r)) g.classList.add('out');
      g.append(sv('rect', { width: nodeW, height: nodeH, rx: 8, style: go ? 'fill:var(--color-fg);stroke:var(--color-fg)' : `fill:${tint(c, 16)};stroke:${c}`, 'stroke-dasharray': r.sifat === 'Kondisional' ? '4 3' : null }));
      const lines = wrapText(tr(r.singkat), maxChars);
      const t = sv('text', { x: nodeW / 2, y: nodeH / 2 - ((lines.length - 1) * 13) / 2 + 4, 'text-anchor': 'middle', style: go ? 'fill:var(--color-bg);font-weight:600' : null });
      lines.forEach((ln, i) => { const ts = sv('tspan', { x: nodeW / 2, dy: i ? 13 : 0 }); ts.textContent = ln; t.append(ts); });
      g.append(t);
      const act = () => { state.gsel = state.gsel === r.id ? null : r.id; applyFocus(); drawImpact(); };
      g.addEventListener('click', act);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
      g.__id = r.id; gN.append(g); return g;
    });

    const applyFocus = () => {
      const id = state.gsel;
      svg.classList.toggle('focus', !!id);
      if (!id) { nodeEls.forEach((n) => n.classList.remove('on', 'sel', 'down')); edgeEls.forEach((p) => p.classList.remove('on')); return; }
      const up = m.walk(id, 'up'), down = m.walk(id, 'down');
      const upS = new Set([...up, id]), downS = new Set([...down, id]);
      nodeEls.forEach((n) => {
        n.classList.toggle('on', upS.has(n.__id) || downS.has(n.__id));
        n.classList.toggle('sel', n.__id === id);
        n.classList.toggle('down', down.has(n.__id));
        const rect = n.firstChild;
        if (down.has(n.__id) && n.__id !== 'GO') rect.style.stroke = 'var(--color-bad)';
        else if (n.__id !== 'GO') rect.style.stroke = faseColor(m.byId.get(n.__id).fase);
      });
      edgeEls.forEach((p) => { const e = p.__e; p.classList.toggle('on', (upS.has(e.dari) && upS.has(e.ke)) || (downS.has(e.dari) && downS.has(e.ke))); });
    };
    box.replaceChildren(svg);
    applyFocus();
    drawImpact();
    if (state.gsel) { const n = nodeEls.find((x) => x.__id === state.gsel); if (n && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, xy.get(state.gsel).x - box.clientWidth / 2); }
  };

  const drawImpact = () => {
    const box = $('#impact');
    const title = $('#imp-title'), note = $('#imp-note');
    if (!prep(box, ['izin', 'relasi'])) return;
    const m = getModel();
    const id = state.gsel;
    if (!id) {
      title.textContent = 'Simulasi dampak';
      note.textContent = 'Pilih satu izin di peta untuk melihat rantai dampaknya.';
      box.replaceChildren();
      return;
    }
    const r = m.byId.get(id);
    const byDepth = (set) => Array.from(set).map((x) => m.byId.get(x)).sort((a, b) => m.depth.get(a.id) - m.depth.get(b.id));
    const up = byDepth(m.walk(id, 'up')).filter((x) => x.sifat !== 'Tujuan');
    const down = byDepth(m.walk(id, 'down'));
    const blocksGo = down.some((x) => x.id === 'GO');
    title.textContent = r.id === 'GO' ? 'Semua yang harus beres sebelum produksi' : `Bila “${r.singkat}” belum ada`;
    note.textContent = r.id === 'GO'
      ? `${up.length} izin dan dokumen berada di hulu titik mulai produksi.`
      : blocksGo ? `${down.length - 1} tahapan di hilir ikut terhambat, termasuk mulai produksi.` : `${down.length} tahapan di hilir ikut terhambat; izin ini tidak memblokir mulai produksi secara langsung.`;
    const li = (x) => { const b = el('button', { class: 'cx-link', type: 'button', text: x.nama }); b.addEventListener('click', () => { state.gsel = x.id; drawGraph(); }); return el('li', null, b); };
    const open = el('button', { class: 'cx-btn', type: 'button', text: 'Buka di checklist →' });
    open.addEventListener('click', () => openIzin(r.id === 'GO' ? 'I28' : r.id));
    const direct = [...m.parents.get(id), ...m.children.get(id)];
    box.replaceChildren(
      el('div', null, el('h4', { class: 'cx-sec-note', style: 'text-transform:uppercase;letter-spacing:.04em', text: `Dibutuhkan lebih dulu (${up.length})` }), up.length ? el('ul', null, ...up.map(li)) : el('p', { class: 'cx-muted cx-small', text: 'Tidak ada — titik awal.' })),
      el('div', null, el('h4', { class: 'cx-sec-note', style: 'text-transform:uppercase;letter-spacing:.04em;color:var(--color-bad)', text: `Terhambat bila belum ada (${down.length})` }), down.length ? el('ul', null, ...down.map(li)) : el('p', { class: 'cx-muted cx-small', text: 'Tidak ada — titik akhir.' })),
      el('div', null, el('h4', { class: 'cx-sec-note', style: 'text-transform:uppercase;letter-spacing:.04em', text: 'Hubungan langsung' }),
        el('ul', null, ...direct.map((e) => el('li', { class: 'cx-small' }, el('b', { text: `${m.byId.get(e.dari).singkat} → ${m.byId.get(e.ke).singkat}` }), ` (${e.jenis}): ${e.keterangan}`))),
        el('div', { style: 'margin-top:8px' }, open)));
  };

  const drawBind = () => {
    const box = $('#bind');
    if (!prep(box, ['relasi', 'izin'])) return;
    const m = getModel();
    const list = m.relasi.filter((e) => e.jenis === 'mengikat');
    box.replaceChildren(...list.map((e) => {
      const a = m.byId.get(e.dari), b = m.byId.get(e.ke);
      const btn = (x) => { const k = el('button', { class: 'cx-link', type: 'button', text: x.nama }); k.addEventListener('click', () => openIzin(x.id)); return k; };
      return el('div', { class: 'cx-bind-row' }, btn(a), el('span', { class: 'mid', text: '⇄ mengikat' }), btn(b), el('span', { class: 'k', text: e.keterangan }));
    }));
  };

  /* ---------- RKAB ---------- */
  const drawSyarat = () => {
    const box = $('#syarat');
    if (!prep(box, ['syarat_rkab', 'izin'])) return;
    const m = getModel();
    const jenis = rkJenis();
    $('#sy-title').textContent = jenis === 'EKS' ? 'Lima syarat RKAB tahap Eksplorasi' : 'Syarat RKAB tahap Operasi Produksi';
    $('#sy-note').textContent = jenis === 'EKS'
      ? 'Permen ESDM 17/2025 Pasal 5 ayat (1) huruf a dan ayat (2). Klik nama izin untuk membuka checklist-nya.'
      : 'Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b, ayat (2) dan ayat (4); format dan aspek evaluasinya dalam Kepmen ESDM 341.K/MB.01/MEM.B/2025.';
    box.replaceChildren(...rows('syarat_rkab').filter((s) => (s.jenis || 'OP') === jenis).slice().sort((a, b) => a.no - b.no).map((s) => {
      const ids = String(s.izin).split(',').map((x) => x.trim()).filter((x) => m.byId.has(x));
      const chips = el('div', { class: 'cx-rel' }, ...ids.map((id) => {
        const r = m.byId.get(id); const st = stOf(r);
        const b = el('button', { class: 'cx-chip-btn', type: 'button', 'data-st': st }, el('i', { class: 'cx-stdot' }), r.singkat);
        b.addEventListener('click', () => openIzin(id));
        return b;
      }));
      return el('div', { class: 'cx-sy' },
        el('span', { class: 'no', 'data-source': 'syarat_rkab', 'data-field': 'no', 'data-where': `id=${s.id}`, text: String(s.no) }),
        el('span', { class: 't', 'data-source': 'syarat_rkab', 'data-field': 'syarat', 'data-where': `id=${s.id}`, text: s.syarat }),
        el('span', { class: 'p', text: s.pasal }),
        el('span', { class: 'c', text: 'Yang dicek: ' + s.cek }),
        chips);
    }));
  };

  const drawSkenario = () => {
    const box = $('#skenario');
    if (!prep(box, ['skenario_rkab'])) return;
    const cur = prof().skenario;
    box.replaceChildren(...rows('skenario_rkab').slice().sort((a, b) => a.urut - b.urut).map((s) => {
      const b = el('button', { type: 'button', class: `cx-sk ${s.id === cur ? 'on' : ''}`, 'aria-pressed': String(s.id === cur) },
        el('span', { class: 'v' }, el('span', { 'data-source': 'skenario_rkab', 'data-field': 'hk', 'data-where': `id=${s.id}`, text: fmtInt(s.hk) }), el('small', { text: ' HK' })),
        el('span', { class: 't', text: s.label }), el('span', { class: 'd', text: s.tahap_rinci }), el('span', { class: 'd', text: s.catatan }));
      b.addEventListener('click', () => dash.setParams({ skenario: s.id }));
      return b;
    }));
  };

  const drawEval = () => {
    drawSkenario();
    const box = $('#evalflow');
    if (!prep(box, ['kalender'])) return;
    const data = rows('kalender').filter((r) => r.kategori === 'Evaluasi RKAB').sort((a, b) => a.urut - b.urut);
    box.replaceChildren(...data.map((r) => el('div', { class: 'cx-step' },
      el('div', { class: 'v', 'data-source': 'kalender', 'data-field': 'nilai', 'data-where': `id=${r.id}`, text: r.nilai == null ? '✓' : fmtInt(r.nilai) }),
      el('div', { class: 'u', text: r.satuan }),
      el('div', { class: 'd', text: r.kegiatan }))));
  };

  /* ---------- RKAB documents (Kepmen 341.K/2025) ---------- */
  state.rkdoc = window.persistMap('rkdoc'); state.rkAspek = ''; state.rkOpen = false;
  const rkabIzin = () => {
    const s = new Set();
    rows('dokumen_rkab').forEach((d) => String(d.izin).split(',').filter(Boolean).forEach((x) => s.add(x)));
    rows('izin').filter((r) => r.syarat_rkab === 'Ya' || r.syarat_rkab === 'Gerbang').forEach((r) => s.add(r.id));
    return s;
  };
  const rkJenis = () => (['T2', 'T3'].includes(prof().tahap) ? 'EKS' : 'OP');
  const docRelevant = (d, P = prof()) => (d.jenis || 'OP') === rkJenis() && (!d.kondisi_key || String(d.kondisi_key).split(',').some((f) => P.flags.has(f)));
  const docSources = (d) => String(d.izin).split(',').filter(Boolean).map((x) => getModel().byId.get(x)).filter(Boolean);
  const rkDocStats = () => {
    const docs = rows('dokumen_rkab').filter((d) => docRelevant(d));
    const ready = docs.filter((d) => state.rkdoc.get(d.id)).length;
    const blocked = docs.filter((d) => docSources(d).some((r) => !isDone(r))).length;
    return { docs, total: docs.length, ready, blocked };
  };

  $('#rk-aspek-f').addEventListener('change', (ev) => { state.rkAspek = ev.target.value; drawRkDocs(); });
  $('#rk-open').addEventListener('change', (ev) => { state.rkOpen = ev.target.value === 'open'; drawRkDocs(); });

  const drawRkDocs = () => {
    const pb = $('#rk-prog'), ab = $('#rk-aspek'), db = $('#rk-docs');
    if (!prep(db, ['dokumen_rkab', 'aspek_rkab', 'izin', 'relasi'])) { pb.replaceChildren(); ab.replaceChildren(); return; }
    const P = prof(); const st = rkDocStats(); const jenis = rkJenis();
    const asp = rows('aspek_rkab').slice().sort((a, b) => a.urut - b.urut).filter((a) => st.docs.some((d) => d.aspek === a.id));
    $('#rk-title').textContent = jenis === 'EKS' ? 'Kelengkapan dokumen RKAB tahap Eksplorasi' : 'Kelengkapan dokumen RKAB tahap Operasi Produksi';
    $('#rk-note').textContent = jenis === 'EKS'
      ? 'Persyaratan Permen ESDM 17/2025 Pasal 5 ayat (1) huruf a dan format RKAB Eksplorasi Kepmen 341.K/2025, disesuaikan dengan karakteristik kegiatan Anda. Centang dokumen yang sudah siap.'
      : 'Persyaratan Permen ESDM 17/2025 Pasal 5 ayat (1) huruf b, (2) dan (4) serta format Lampiran II dan aspek evaluasi Lampiran III Kepmen 341.K/2025, disesuaikan dengan karakteristik kegiatan Anda. Centang dokumen yang sudah siap.';
    // progress
    const n = st.total || 1;
    pb.replaceChildren(el('div', { class: 'cx-prog' },
      el('div', { class: 'cx-prog-bar', role: 'img', 'aria-label': 'Kesiapan dokumen RKAB' }, el('span', { style: `width:${(st.ready / n) * 100}%;background:var(--color-ok)` })),
      el('div', { class: 'cx-prog-txt' },
        el('span', null, el('b', { class: 'n', text: `${st.ready}/${st.total}` }), ' dokumen siap'),
        el('span', { style: st.blocked ? 'color:var(--color-bad)' : null, text: `${st.blocked} dokumen bersumber dari izin yang belum lengkap` }),
        el('span', { text: `${rows('dokumen_rkab').length - st.total} tidak berlaku untuk profil Anda` })),
      P.tahap === 'T1' ? el('div', { class: 'cx-ready', text: 'Tahap pendirian belum memerlukan RKAB. Bagian ini menampilkan persiapan RKAB Operasi Produksi.' }) : null));
    // aspects
    ab.replaceChildren(...asp.map((a) => {
      const ds = st.docs.filter((d) => d.aspek === a.id);
      const rd = ds.filter((d) => state.rkdoc.get(d.id)).length;
      const bad = ds.some((d) => docSources(d).some((r) => stOf(r) === 'Belum ada'));
      const card = el('button', { type: 'button', class: `cx-asp ${ds.length && rd === ds.length ? 'ok' : bad ? 'bad' : ''}`, style: 'text-align:left;font:inherit;color:inherit;cursor:pointer' },
        el('div', { class: 'h' }, el('span', { 'data-source': 'aspek_rkab', 'data-field': 'aspek', 'data-where': `id=${a.id}`, text: a.aspek }), el('span', { class: 'cx-chip', text: `${rd}/${ds.length}` })),
        el('div', { class: 'c', text: a.cek }));
      card.addEventListener('click', () => { state.rkAspek = state.rkAspek === a.id ? '' : a.id; drawRkDocs(); });
      return card;
    }));
    const fs = $('#rk-aspek-f');
    fs.replaceChildren(el('option', { value: '', text: 'Semua aspek evaluasi' }), ...asp.map((a) => el('option', { value: a.id, text: a.aspek })));
    fs.value = state.rkAspek;
    $('#rk-open').value = state.rkOpen ? 'open' : '';
    // documents
    const amap = new Map(asp.map((a) => [a.id, a.aspek]));
    const docs = st.docs.filter((d) => !state.rkAspek || d.aspek === state.rkAspek).filter((d) => !state.rkOpen || !state.rkdoc.get(d.id))
      .sort((a, b) => a.urut - b.urut);
    if (!docs.length) { db.replaceChildren(el('p', { class: 'cx-muted cx-small', text: 'Tidak ada dokumen yang cocok dengan filter.' })); return; }
    db.replaceChildren(...d3.groups(docs, (d) => d.matrik).map(([mtx, ds]) => el('div', { class: 'cx-rk-grp' }, el('h4', { text: mtx }),
      ...ds.map((d) => {
        const id = 'rk-' + d.id; const on = !!state.rkdoc.get(d.id);
        const cb = el('input', { type: 'checkbox', id, checked: on ? true : null });
        cb.addEventListener('change', () => { state.rkdoc.set(d.id, cb.checked); renderAll(); });
        const srcs = docSources(d);
        const pending = srcs.filter((r) => !isDone(r));
        return el('div', { class: `cx-rk-item ${on ? 'done' : ''}`, 'data-key': d.id }, cb,
          el('div', null,
            el('label', { for: id, class: 't', text: d.dokumen }),
            el('div', { class: 'd', text: d.isi }),
            el('div', { class: 'cx-rk-src' },
              el('span', { class: 'cx-chip', text: amap.get(d.aspek) || d.aspek }),
              ...srcs.map((r) => { const nm = el('button', { class: 'cx-link', type: 'button', text: r.singkat }); nm.addEventListener('click', () => openIzin(r.id)); return el('span', { class: 'src' }, nm, statusBtn(r)); }),
              srcs.length ? null : el('span', { class: 'cx-muted', text: 'Disusun dari RIPPM perusahaan' })),
            on && pending.length ? el('div', { class: 'cx-rk-warn', text: `Dicentang siap, tetapi izin sumbernya belum lengkap: ${pending.map((r) => r.singkat).join(', ')}.` }) : null));
      }))));
  };

  /* ---------- Permen ESDM 17/2025: matriks kepatuhan ---------- */
  state.p17 = window.persistMap('p17'); state.p17Aspek = ''; state.p17Jenis = ''; state.p17St = ''; state.p17All = false;
  const P17_ST = ['Belum dinilai', 'Patuh', 'Sebagian', 'Belum patuh', 'Tidak berlaku'];
  const P17_ASPEK = ['Kelengkapan', 'Timeline', 'Checklist izin', 'Kalender', 'Sanksi', 'Lainnya'];
  const TAB_LABEL = { rkab: 'Dokumen RKAB', timeline: 'Timeline', checklist: 'Checklist izin', kalender: 'Kalender', ringkasan: 'Ringkasan', regulasi: 'Regulasi' };
  const p17St = (row) => state.p17.get(row.id) || 'Belum dinilai';
  const p17InScope = (row, P = prof()) => state.p17All || String(row.tahap || '').split(',').includes(P.tahap);
  const p17Rows = () => rows('permen17').filter((r) => p17InScope(r));
  const p17Score = (list) => {
    const rel = list.filter((r) => p17St(r) !== 'Tidak berlaku');
    const pts = rel.reduce((s, r) => s + (p17St(r) === 'Patuh' ? 1 : p17St(r) === 'Sebagian' ? 0.5 : 0), 0);
    const nilai = rel.filter((r) => p17St(r) !== 'Belum dinilai').length;
    return { n: rel.length, pct: rel.length ? pts / rel.length : 0, nilai, bad: rel.filter((r) => p17St(r) === 'Belum patuh').length };
  };
  const p17Select = (row, onChange) => {
    const s = el('select', { class: 'cx-st', 'data-st': { Patuh: 'Lengkap', Sebagian: 'Disiapkan', 'Belum patuh': 'Belum ada', 'Tidak berlaku': 'Tidak berlaku' }[p17St(row)] || 'Belum dicek', 'aria-label': `Penilaian ${row.pasal}` },
      ...P17_ST.map((x) => el('option', { value: x, text: x })));
    s.value = p17St(row);
    s.addEventListener('change', () => { state.p17.set(row.id, s.value); (onChange || renderAll)(); });
    return s;
  };

  ['#p17-aspek-f', '#p17-jenis-f', '#p17-st-f', '#p17-scope'].forEach((sel) => {
    const e = $(sel); if (!e) return;
    e.addEventListener('change', () => {
      state.p17Aspek = $('#p17-aspek-f').value; state.p17Jenis = $('#p17-jenis-f').value; state.p17St = $('#p17-st-f').value; state.p17All = $('#p17-scope').value === 'all';
      drawP17(); drawP17Sum();
    });
  });

  const aspekBars = (list, onPick) => el('div', { class: 'cx-p17bars' }, ...P17_ASPEK.map((a) => {
    const ls = list.filter((r) => r.aspek === a);
    if (!ls.length) return null;
    const sc = p17Score(ls);
    const b = el('button', { type: 'button', class: `cx-p17bar ${state.p17Aspek === a ? 'on' : ''}` },
      el('span', { class: 'h' }, el('span', { text: a }), el('b', { text: `${Math.round(sc.pct * 100)}%` })),
      el('span', { class: 'bar' }, el('i', { style: `width:${sc.pct * 100}%` })),
      el('span', { class: 'x', text: `${ls.length} ketentuan · ${sc.nilai} dinilai${sc.bad ? ` · ${sc.bad} belum patuh` : ''}` }));
    b.addEventListener('click', () => onPick(a));
    return b;
  }).filter(Boolean));

  const drawP17 = () => {
    const box = $('#p17-list');
    if (!box) return;
    if (!prep(box, ['permen17', 'izin', 'kalender', 'tahap'])) { $('#p17-aspek').replaceChildren(); return; }
    const P = prof(); const t = tahapRow(P.tahap); const m = getModel();
    const scope = p17Rows();
    const sc = p17Score(scope);
    $('#p17-head').replaceChildren(
      el('div', { class: 'cx-p17-score' },
        el('div', null, el('div', { class: 'k', text: 'Skor kepatuhan (penilaian mandiri)' }), el('div', { class: 'v', text: `${Math.round(sc.pct * 100)}%` }),
          el('div', { class: 's', text: `${scope.length} ketentuan berlaku untuk tahap ${t ? t.nama.toLowerCase() : ''} · ${sc.nilai} sudah dinilai` })),
        el('div', { class: 's', style: 'max-width:46ch', text: 'Patuh = 1, Sebagian = 0,5, Belum patuh/Belum dinilai = 0. Ketentuan "Tidak berlaku" dikeluarkan dari perhitungan.' })));
    $('#p17-aspek').replaceChildren(aspekBars(scope, (a) => { state.p17Aspek = state.p17Aspek === a ? '' : a; $('#p17-aspek-f').value = state.p17Aspek; drawP17(); }));
    const fa = $('#p17-aspek-f');
    if (fa.options.length <= 1) fa.replaceChildren(el('option', { value: '', text: 'Semua aspek' }), ...P17_ASPEK.map((a) => el('option', { value: a, text: a })));
    fa.value = state.p17Aspek;
    const fj = $('#p17-jenis-f');
    const jenisList = Array.from(new Set(rows('permen17').map((r) => r.jenis)));
    if (fj.options.length <= 1) fj.replaceChildren(el('option', { value: '', text: 'Semua jenis ketentuan' }), ...jenisList.map((a) => el('option', { value: a, text: a })));
    fj.value = state.p17Jenis;
    const fs = $('#p17-st-f');
    if (fs.options.length <= 1) fs.replaceChildren(el('option', { value: '', text: 'Semua penilaian' }), ...P17_ST.map((a) => el('option', { value: a, text: a })));
    fs.value = state.p17St;
    $('#p17-scope').value = state.p17All ? 'all' : '';

    const list = scope.filter((r) => (!state.p17Aspek || r.aspek === state.p17Aspek) && (!state.p17Jenis || r.jenis === state.p17Jenis) && (!state.p17St || p17St(r) === state.p17St));
    if (!list.length) { box.replaceChildren(el('p', { class: 'cx-muted cx-small', text: 'Tidak ada ketentuan yang cocok dengan filter.' })); return; }
    const kmap = new Map(rows('kalender').map((k) => [k.id, k]));
    const smap = new Map(rows('sanksi').map((s) => [s.id, s]));
    box.replaceChildren(...d3.groups(list, (r) => r.aspek).sort((a, b) => P17_ASPEK.indexOf(a[0]) - P17_ASPEK.indexOf(b[0])).map(([asp, rs]) => el('div', { class: 'cx-rk-grp' },
      el('h4', { text: `${asp} (${rs.length})` }),
      ...rs.map((r) => {
        const izinBtns = String(r.izin || '').split(',').filter((x) => m.byId.has(x)).map((x) => {
          const iz = m.byId.get(x); const b = el('button', { class: 'cx-chip-btn', type: 'button', 'data-st': stOf(iz) }, el('i', { class: 'cx-stdot' }), iz.singkat);
          b.addEventListener('click', () => openIzin(x)); return b;
        });
        const kal = String(r.kalender || '').split(',').filter((x) => kmap.has(x)).map((x) => kmap.get(x));
        const sk = String(r.sanksi || '').split(',').filter((x) => smap.has(x)).map((x) => smap.get(x));
        const go = r.tab ? (() => { const b = el('button', { class: 'cx-btn', type: 'button', text: `Lihat di ${TAB_LABEL[r.tab] || r.tab} →` }); b.addEventListener('click', () => showPage(r.tab, { scroll: true })); return b; })() : null;
        return el('div', { class: 'cx-p17-row', 'data-key': r.id },
          el('div', { class: 'l' }, el('span', { class: 'pasal', 'data-source': 'permen17', 'data-field': 'pasal', 'data-where': `id=${r.id}`, text: r.pasal }), el('span', { class: `cx-chip ${r.jenis === 'Larangan' || r.jenis === 'Sanksi' ? 'bad' : r.jenis === 'Tenggat' ? 'warn' : r.jenis === 'Hak' ? 'ok' : ''}`, text: r.jenis })),
          el('div', { class: 'c' },
            el('div', { class: 't', 'data-source': 'permen17', 'data-field': 'ketentuan', 'data-where': `id=${r.id}`, text: r.ketentuan }),
            kal.length ? el('div', { class: 'm', text: 'Tenggat: ' + kal.map((k) => k.kegiatan + (k.nilai != null ? ` (${fmtInt(k.nilai)} ${k.satuan})` : k.bulan ? ` (${k.tanggal} ${BLN[k.bulan - 1]}${k.bulan_akhir ? `–${k.tanggal_akhir} ${BLN[k.bulan_akhir - 1]}` : ''})` : k.satuan ? ` (${k.satuan})` : '')).join(' · ') }) : null,
            sk.length ? el('div', { class: 'm bad', text: 'Bila dilanggar: ' + sk.map((s) => `${s.singkat} — ${String(s.ancaman).split(';')[0]}`).join(' · ') }) : null,
            el('div', { class: 'a' }, ...izinBtns, go)),
          el('div', { class: 'r' }, p17Select(r)));
      }))));
  };

  const drawP17Sum = () => {
    const box = $('#p17-sum');
    if (!box) return;
    if (!prep(box, ['permen17', 'tahap'])) return;
    const scope = p17Rows(); const sc = p17Score(scope);
    const open = scope.filter((r) => ['Belum patuh', 'Belum dinilai'].includes(p17St(r)) && ['Larangan', 'Tenggat', 'Kewajiban'].includes(r.jenis)).slice(0, 4);
    const btn = el('button', { class: 'cx-btn', type: 'button', text: 'Buka matriks Permen 17 →' });
    btn.addEventListener('click', () => showPage('permen17', { scroll: true }));
    box.replaceChildren(
      el('div', { class: 'cx-p17-mini' },
        el('div', { class: 'big' }, el('b', { text: `${Math.round(sc.pct * 100)}%` }), el('span', { text: `${sc.nilai}/${sc.n} ketentuan dinilai` })),
        aspekBars(scope, (a) => { state.p17Aspek = a; showPage('permen17', { scroll: true }); })),
      open.length ? el('div', { style: 'margin-top:var(--cds-pad-md)' }, el('h4', { class: 'cx-sub', style: 'margin-top:0', text: 'Perlu dinilai atau ditindaklanjuti' }),
        ...open.map((r) => el('div', { class: 'cx-p17-row compact' }, el('div', { class: 'l' }, el('span', { class: 'pasal', text: r.pasal })), el('div', { class: 'c' }, el('div', { class: 't', text: r.ketentuan })), el('div', { class: 'r' }, p17Select(r))))) : null,
      el('div', { style: 'margin-top:var(--cds-pad-md)' }, btn));
  };

  // ketentuan Permen 17 terkait satu izin (dipakai panel detail)
  const p17For = (id) => rows('permen17').filter((r) => String(r.izin || '').split(',').includes(id));

  const tipIn = (box) => { const t = el('div', { class: 'cx-tip' }); box.append(t); return t; };
  const showTip = (tip, box, ev, nodes) => {
    tip.replaceChildren(...nodes); tip.style.opacity = '1';
    const r = box.getBoundingClientRect();
    let x = ev.clientX - r.left + 12, y = ev.clientY - r.top + 12;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    if (x + tw > box.clientWidth) x = Math.max(0, ev.clientX - r.left - tw - 12);
    if (y + th > box.clientHeight) y = Math.max(0, ev.clientY - r.top - th - 12);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  const hideTip = (tip) => { tip.style.opacity = '0'; };

  /* ---------- kalender ---------- */
  const evColor = (r) => (/RKAB/.test(r.kegiatan) ? dash.colors[1] : /reklamasi/i.test(r.kegiatan) ? dash.colors[2] : dash.colors[0]);
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const dlRows = (sel, kat) => {
    const box = $(sel);
    if (!box) return;
    if (!prep(box, ['kalender'])) return;
    const data = rows('kalender').filter((r) => r.kategori === kat).sort((a, b) => a.urut - b.urut);
    box.replaceChildren(...data.map((r) => el('div', { class: 'cx-dl-row', 'data-key': r.id },
      el('div', { class: 'v' }, r.nilai == null
        ? el('span', { class: 'w', 'data-source': 'kalender', 'data-field': 'satuan', 'data-where': `id=${r.id}`, text: r.satuan.charAt(0).toUpperCase() + r.satuan.slice(1) })
        : [el('span', { 'data-source': 'kalender', 'data-field': 'nilai', 'data-where': `id=${r.id}`, text: fmtInt(r.nilai) }), el('span', { class: 'u', text: r.satuan })]),
      el('div', null, el('div', { class: 'k', text: r.kegiatan }), el('div', { class: 'b', text: r.dasar })))));
  };
  const drawDeadlines = () => { drawChains(); dlRows('#dl-khusus', 'Laporan khusus'); dlRows('#dl-sanksi', 'Tenggat sanksi'); };

  // isi laporan berkala sesuai tahap (Pasal 19)
  state.lap = window.persistMap('lap');
  const drawLapIsi = () => {
    const box = $('#lap-isi');
    if (!prep(box, ['izin', 'tahap'])) return;
    const P = prof(); const ex = ['T2', 'T3'].includes(P.tahap);
    const r = getModel().byId.get(ex ? 'I41' : 'I30');
    $('#lap-title').textContent = `Isi laporan berkala triwulanan — tahap ${ex ? 'Eksplorasi' : 'Operasi Produksi'}`;
    $('#lap-note').textContent = `${ex ? 'Pasal 19 ayat (1)' : 'Pasal 19 ayat (2) jo Permen ESDM 6/2026'}: disampaikan lewat sistem pelaporan Minerba paling lambat tanggal 15 Januari, April, Juli, dan Oktober (Pasal 21). Centang butir yang sudah siap untuk triwulan berjalan.`;
    if (!r) { box.replaceChildren(); return; }
    const docs = String(r.dokumen).split(' | ');
    const nq = nextQuarterReport(todayUTC());
    const key = (i) => `${r.id}:${nq.y}-${nq.tw}:${i}`;
    const ready = docs.filter((_, i) => state.lap.get(key(i))).length;
    box.replaceChildren(
      el('div', { class: 'cx-ready', style: 'margin-bottom:var(--cds-pad-md)' }, el('b', { text: `Laporan triwulan ${nq.tw} ${nq.y}` }), ` jatuh tempo ${fmtD(nq.due)} · ${ready}/${docs.length} butir siap.`),
      el('ul', { class: 'cx-docs cx-lapgrid', 'data-source': 'izin' }, ...docs.map((d, i) => {
        const id = `lap-${r.id}-${i}`;
        const cb = el('input', { type: 'checkbox', id, checked: state.lap.get(key(i)) ? true : null });
        cb.addEventListener('change', () => { state.lap.set(key(i), cb.checked); drawLapIsi(); });
        return el('li', null, cb, el('label', { for: id, text: d }));
      })));
  };

  /* ---------- regulasi ---------- */
  const stChip = (s) => (s === 'Berlaku' ? 'ok' : s === 'Dicabut' ? 'bad' : s === 'Tidak lagi acuan' ? 'warn' : '');
  const drawRegStatus = () => {
    const box = $('#regstat');
    if (!prep(box, ['reg_status'])) return;
    box.replaceChildren(...D('reg_status').data.map((r) => el('div', { class: 'cx-kpi' },
      el('span', { class: 'lbl', text: r.status }),
      el('span', { class: 'val', 'data-source': 'reg_status', 'data-field': 'jumlah', 'data-where': `status=${encodeURIComponent(r.status).replace(/%20/g, ' ')}`, text: fmtInt(r.jumlah) }))));
  };
  const drawRegTable = () => {
    const tb = $('#tb-reg');
    if (!allOk('regulasi')) { tb.replaceChildren(el('tr', null, el('td', { colspan: '5', class: anyBad('regulasi') ? 'cx-fail' : 'dash-skeleton', text: anyBad('regulasi') ? 'Gagal memuat' : '—' }))); return; }
    const data = rows('regulasi').slice().sort((a, b) => a.urut - b.urut);
    tb.replaceChildren(...data.map((r) => el('tr', { 'data-key': r.id },
      el('td', { class: 'inst col-inst', text: r.jenis }),
      el('td', null, r.url ? el('a', { href: r.url, target: '_blank', rel: 'noopener', text: r.nomor }) : r.nomor),
      el('td', { text: r.tentang }),
      el('td', null, el('span', { class: `cx-chip ${stChip(r.status)}`, text: r.status })),
      el('td', { class: 'masa col-masa', text: r.peran }))));
  };

  /* ---------- v4 soft shell: rail, top bar, sub-tabs, tema ---------- */
  state.sub = {};
  state.port = window.persistMap('port');
  state.portG = '';
  const appEl = $('#cx-app');
  const PAGE_EYEBROW = {
    ringkasan: 'Kesimpulan untuk profil kegiatan Anda', 'profil-kegiatan': 'Tahap, karakteristik, dan tanggal mulai',
    checklist: 'Izin & dokumen sesuai tahap', timeline: 'Jadwal pengurusan dari tanggal mulai', peta: 'Hubungan antar izin',
    rkab: 'Kepmen ESDM 341.K/2025 & Permen ESDM 17/2025', pelabuhan: 'Permenhub PM 52/2021', reklamasi: 'Jaminan & standar biaya reklamasi · Kepmen ESDM 442.K/2026', perpanjangan: 'Masa berlaku & perpanjangan IUP Operasi Produksi · PP 96/2021 Pasal 59', kalender: 'Tenggat & laporan',
    permen17: 'Matriks kepatuhan RKAB & pelaporan', regulasi: 'Status regulasi yang dirujuk',
  };
  const SUBMAP = { 'card-tl': 'Jadwal', 'card-rec': 'Kewajiban setelah siap', 'card-graph': 'Peta keterkaitan', 'card-impact': 'Peta keterkaitan', 'card-bind': 'Saling mengikat',
    'card-rkdoc': 'Kelengkapan dokumen', 'card-syarat': 'Syarat RKAB', 'card-eval': 'Tata waktu evaluasi', 'card-after': 'Setelah disetujui',
    'card-year': 'Roadmap tahunan', 'card-dl': 'Roadmap sejak peristiwa', 'card-lap': 'Laporan triwulanan' };
  Object.keys(SUBMAP).forEach((id) => { const e = document.getElementById(id); if (e && !e.dataset.sub) e.dataset.sub = SUBMAP[id]; });
  (() => { const k = document.getElementById('card-khusus'); if (k && k.parentElement && !k.parentElement.dataset.sub) k.parentElement.dataset.sub = 'Laporan khusus & sanksi'; })();
  const subItems = (pg) => Array.from(pg.children).filter((c) => c.dataset && c.dataset.sub && !c.classList.contains('cx-portoff'));
  const subKey = (c) => c.dataset.subId || c.dataset.sub;
  const applySub = (page) => {
    const pg = document.getElementById(page);
    const box = $('#subtabs');
    if (!pg) { box.replaceChildren(); return; }
    Array.from(pg.children).forEach((c) => c.dataset && c.dataset.sub && c.classList.remove('cx-subhide'));
    const items = subItems(pg);
    const labels = []; items.forEach((c) => { if (!labels.some((l) => l.key === subKey(c))) labels.push({ key: subKey(c), label: c.dataset.sub }); });
    if (labels.length < 2 && page !== 'reklamasi') { box.replaceChildren(); return; }
    let cur = state.sub[page];
    if (!labels.some((l) => l.key === cur)) cur = labels[0].key;
    state.sub[page] = cur;
    items.forEach((c) => c.classList.toggle('cx-subhide', subKey(c) !== cur));
    box.replaceChildren(...labels.map((l) => {
      const b = el('button', { class: 'cx-subtab', type: 'button', role: 'tab', 'aria-selected': l.key === cur ? 'true' : 'false', text: l.label });
      b.addEventListener('click', () => { state.sub[page] = l.key; applySub(page); drawVisible(); });
      return b;
    }));
  };
  const visible = (sel) => { const e = $(sel); return !!e && !e.closest('.cx-subhide') && !e.closest('[hidden]'); };
  const drawTop = () => {
    const tab = document.getElementById('tab-' + state.page);
    $('#page-title').textContent = tab ? (tab.getAttribute('aria-label') || '') : '';
    $('#page-eyebrow').textContent = PAGE_EYEBROW[state.page] || 'Compliance perizinan tambang batubara';
    const pill = $('#prof-pill');
    if (allOk('tahap')) {
      const P = prof(); const t = tahapRow(P.tahap);
      pill.replaceChildren(el('span', null, 'Tahap ', el('b', { 'data-source': 'tahap', 'data-field': 'nama', 'data-where': `id=${P.tahap}`, text: t ? `${t.urut} · ${t.nama}` : P.tahap })),
        el('span', { class: 'go', text: state.page === 'profil-kegiatan' ? 'Lihat ringkasan' : 'Ubah profil' }));
    }
    const d = new Date(todayUTC()); const m = d.getUTCMonth(); const due = [0, 3, 6, 9].map((k) => Date.UTC(d.getUTCFullYear() + (k < m || (k === m && d.getUTCDate() > 15) ? 1 : 0), k, 15));
    const next = Math.min(...due); const P = prof();
    $('#notif-dot').hidden = !(['T2', 'T3', 'T4', 'T5', 'T6', 'T7'].includes(P.tahap) && next - todayUTC() <= 30 * DAY);
  };
  $('#prof-pill').addEventListener('click', () => showPage(state.page === 'profil-kegiatan' ? 'ringkasan' : 'profil-kegiatan', { scroll: true }));
  $('#btn-search').addEventListener('click', () => { showPage('checklist', { scroll: true }); const q = $('#q'); if (q) q.focus(); });
  $('#btn-notif').addEventListener('click', () => showPage('kalender', { scroll: true }));
  const THEME_KEY = 'cx-compliance:theme';
  const setTheme = (t, save) => {
    if (t) appEl.setAttribute('data-theme', t); else appEl.removeAttribute('data-theme');
    let dark = t === 'dark';
    if (!t) { try { dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { dark = false; } }
    $('#theme-light').setAttribute('aria-pressed', String(!dark));
    $('#theme-dark').setAttribute('aria-pressed', String(dark));
    if (save) { try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage tidak tersedia */ } }
  };
  (() => { let t = ''; try { t = localStorage.getItem(THEME_KEY) || ''; } catch (e) { t = ''; } setTheme(t === 'light' || t === 'dark' ? t : '', false); })();
  $('#theme-light').addEventListener('click', () => setTheme('light', true));
  $('#theme-dark').addEventListener('click', () => setTheme('dark', true));
  const setLang = (l, save) => {
    LANG = l === 'en' ? 'en' : 'id';
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
    appEl.setAttribute('lang', LANG);
    if (save) { try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* storage tidak tersedia */ } }
    const root = i18nRoot(); if (!root) return;
    untrTree(root);
    renderAll();
    if (LANG === 'en') trTree(root);
  };
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.lang !== LANG) setLang(b.dataset.lang, true); }));
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  appEl.setAttribute('lang', LANG);
  i18nObserve();

  /* ---------- pelabuhan: Tersus untuk kepentingan umum ---------- */
  const PORT_ORDER = ['Belum', 'Proses', 'Ada', 'Tidak berlaku'];
  const PORT_ICON = { tidak: 'M4 20h16M6 20V9l6-4 6 4v11', sendiri: 'M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v10',
    terum: 'M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v10M8 8h8', pengguna: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M16 11h5M18.5 8.5v5' };
  const portMode = () => { const c = condChoice().find((x) => x.grup === 'pelabuhan'); return c ? String(c.sel.id).split(':')[1] : 'tidak'; };
  const portSt = (d) => state.port.get(d.id) || 'Belum';
  const drawPort = () => {
    const modesBox = $('#port-modes');
    if (!prep(modesBox, ['kondisi', 'dokumen_pelabuhan', 'pelabuhan_info', 'izin', 'regulasi'])) return;
    const cc = condChoice().find((x) => x.grup === 'pelabuhan');
    if (!cc) return;
    const mode = portMode(); const P = prof();
    modesBox.replaceChildren(...cc.opsi.map((o) => {
      const k = String(o.id).split(':')[1]; const on = o.id === cc.sel.id;
      const b = el('button', { class: 'cx-pmode', type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false' },
        el('span', { class: 'ic' }, icon(PORT_ICON[k] || PORT_ICON.terum, 19)),
        el('b', { 'data-source': 'kondisi', 'data-field': 'label', 'data-where': `id=${o.id}`, text: o.label }),
        el('small', { text: o.izin_dipicu && o.izin_dipicu !== '—' ? 'Memicu: ' + o.izin_dipicu : 'Tanpa izin tambahan' }));
      b.addEventListener('click', () => { if (on) return; dash.setParams({ kondisi: condChoice().map((x) => (x.grup === 'pelabuhan' ? o.id : x.sel.id)) }); });
      return b;
    }));
    const isOn = mode === 'terum' || mode === 'pengguna';
    $$('#pelabuhan [data-port="on"]').forEach((e) => e.classList.toggle('cx-portoff', !isOn));
    const stageOk = ['T4', 'T5', 'T6'].includes(P.tahap);
    const off = $('#port-off');
    if (!isOn) {
      off.replaceChildren(el('article', { class: 'cx-card cx-pempty' },
        el('b', { style: 'font-size:16px', text: mode === 'sendiri' ? 'Modul belum aktif' : 'Tidak ada yang perlu diurus di sini' }),
        el('span', { class: 'cx-muted', style: 'max-width:56ch;line-height:1.55', text: mode === 'sendiri'
          ? 'Tersus untuk kepentingan sendiri hanya boleh melayani usaha pokok perusahaan. Bila Tersus akan dipakai pihak lain, persetujuan Dirjen Perhubungan Laut wajib ada lebih dulu (Permenhub PM 52/2021 Pasal 9).'
          : 'Perusahaan memuat batubara di pelabuhan umum, sehingga tidak ada persetujuan Tersus yang perlu diurus.' })));
      return;
    }
    off.replaceChildren(...(stageOk ? [] : [el('div', { class: 'cx-ready', text: 'Pertanyaan pelabuhan berlaku untuk tahap konstruksi, penambangan, serta pengangkutan & penjualan. Daftar di bawah tetap bisa dipakai sebagai persiapan.' })]));
    const pengguna = mode === 'pengguna';
    const docs = rows('dokumen_pelabuhan').filter((d) => !pengguna || String(d.pic).includes('Calon pengguna'));
    const app = docs.filter((d) => portSt(d) !== 'Tidak berlaku');
    const ada = app.filter((d) => portSt(d) === 'Ada').length, proses = app.filter((d) => portSt(d) === 'Proses').length;
    const i42 = getModel().byId.get('I42');
    $('#port-kpi').replaceChildren(
      el('div', { class: 'cx-pk k1' }, el('span', { class: 'l', text: pengguna ? 'Dokumen pengguna siap' : 'Dokumen siap' }),
        el('span', { class: 'v' }, String(ada), el('span', { style: 'font-size:16px;font-weight:500;opacity:.8', text: ` dari ${app.length}` })),
        el('div', { class: 'bar' }, el('i', { style: `width:${app.length ? (ada / app.length) * 100 : 0}%` }))),
      el('div', { class: 'cx-pk k2' }, el('span', { class: 'l', text: 'Masih perlu disiapkan' }), el('span', { class: 'v', text: String(app.length - ada) }), el('span', { class: 's', text: `${proses} sedang diproses` })),
      el('div', { class: 'cx-pk k3' }, el('span', { class: 'l', text: 'Perkiraan lama pengurusan' }),
        el('span', { class: 'v' }, '± ', i42 ? el('span', { 'data-source': 'izin', 'data-field': 'durasi', 'data-where': 'id=I42', text: String(i42.durasi) }) : '100', ' HK'),
        el('span', { class: 's', text: 'sekitar 5 bulan; evaluasi Dirjen sendiri ≤ 10 HK' }),
        (() => {
          const inp = el('input', { class: 'cx-input', type: 'date', id: 'port-terbit', 'aria-label': 'Tanggal persetujuan Tersus terbit', value: (dash.params() || {}).tersus_terbit || '' });
          inp.addEventListener('change', () => { if (!inp.value || inp.validity.valid) dash.setParams({ tersus_terbit: inp.value || null }); });
          const tb = tersusTerbit();
          return el('label', { class: 'cx-pdate' }, el('span', { text: 'Persetujuan terbit (bila sudah)' }), inp,
            tb ? el('small', { text: `Siapkan perpanjangan mulai ${fmtD(addMonths(tb, 19))} · berakhir ${fmtD(addMonths(tb, 24))}` }) : null);
        })()));
    $('#port-title').textContent = pengguna ? 'Dokumen yang disiapkan perusahaan sebagai calon pengguna' : 'Kebutuhan dokumen';
    $('#port-note').textContent = pengguna
      ? 'Persetujuan diurus pengelola Tersus melalui KSOP/UPP. Pastikan perusahaan tercantum dalam keputusan Dirjen. Klik status untuk mengubahnya.'
      : 'Klik status untuk mengubahnya (Belum → Proses → Ada → Tidak berlaku). Status tersimpan di browser ini.';
    const grps = d3.groups(docs, (d) => d.grup);
    if (!grps.some(([g]) => g === state.portG)) state.portG = grps.length ? grps[0][0] : '';
    $('#port-grp').replaceChildren(...grps.map(([g, ds]) => {
      const b = el('button', { class: 'cx-pchip', type: 'button', 'aria-pressed': g === state.portG ? 'true' : 'false' }, ds[0].grup_nama, el('span', { class: 'c', text: String(ds.length) }));
      b.addEventListener('click', () => { state.portG = g; drawPort(); });
      return b;
    }));
    const cur = (grps.find(([g]) => g === state.portG) || [null, []])[1];
    $('#port-docs').replaceChildren(...cur.map((d) => {
      const st = portSt(d);
      const sb = el('button', { class: 'cx-pst', type: 'button', 'data-st': st, 'aria-label': `Status ${d.dokumen}: ${st}. Klik untuk mengubah`, text: st });
      sb.addEventListener('click', () => { state.port.set(d.id, PORT_ORDER[(PORT_ORDER.indexOf(st) + 1) % PORT_ORDER.length]); drawPort(); });
      return el('div', { class: 'cx-prow' },
        el('span', { class: 'no', text: String(d.urut) }),
        el('div', { class: 'tx' },
          el('span', { class: 't' }, el('span', { 'data-source': 'dokumen_pelabuhan', 'data-field': 'dokumen', 'data-where': `id=${d.id}`, text: d.dokumen }), d.kondisional ? el('span', { class: 'cx-ptag', text: 'Kondisional' }) : null),
          el('span', { class: 'm', text: `${d.pic} · ${d.dasar}` }),
          d.catatan ? el('span', { class: 'n', text: d.catatan }) : null),
        sb);
    }));
    const info = rows('pelabuhan_info');
    $('#port-flow').replaceChildren(...info.filter((r) => r.jenis === 'alur').map((r) => el('li', null,
      el('div', { class: 'd' }, el('b', { text: String(r.urut) }), el('i')),
      el('div', { class: 'c' }, el('b', { text: r.judul }), el('span', { text: r.isi }), el('small', { text: r.ref })))));
    $('#port-risk').replaceChildren(...info.filter((r) => r.jenis === 'risiko').map((r) => el('div', { class: 'cx-prk' },
      el('span', { class: 'lv', 'data-lv': r.tingkat, text: r.tingkat }), el('b', { text: r.judul }), el('span', { text: r.isi }), el('small', { text: r.ref }))));
    const regs = rows('regulasi').filter((r) => /PM 52\/2021|PP 31\/2021|341\.K/.test(r.nomor));
    $('#port-reg').replaceChildren(...regs.map((r) => el('div', { class: 'cx-prow' },
      el('div', { class: 'tx' }, el('span', { class: 't', 'data-source': 'regulasi', 'data-field': 'nomor', 'data-where': `id=${r.id}`, text: r.nomor }),
        el('span', { class: 'm', text: r.tentang }), el('span', { style: 'font-size:13px;line-height:1.5', text: r.peran }),
        (/^https?:\/\//.test(r.url || '') ? el('a', { href: r.url, target: '_blank', rel: 'noopener', style: 'font-size:12.5px', text: 'Buka sumber' }) : null)))));
  };

  /* ---------- reklamasi: simulasi jaminan (Kepmen ESDM 442.K/2026 Lampiran II) ---------- */
  state.rek = window.persistMap('rek');
  state.pic = window.persistMap('pic');
  state.tgt = window.persistMap('tgt');
  const REK_SAMPLE = { zone: 'darat', prov: 'Kalimantan Utara', start: '2027', method: 'akhir', a0: '20', a1: '25', a2: '30', a3: '25', a4: '20', dijamin: '60', nilai: '9000', belum: '15', sisa: '8' };
  const REK_IN = ['a0', 'a1', 'a2', 'a3', 'a4', 'dijamin', 'nilai', 'belum', 'sisa'];
  const rekGet = (k) => { if (k === 'sisa') { const v = iupSisa(); if (v != null) return v; } return state.rek.has(k) ? state.rek.get(k) : REK_SAMPLE[k]; };
  const rekNum = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
  const idf = (d) => (n) => Number(n).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
  const rf0 = idf(0), rf1 = idf(1), rf2 = idf(2);
  const rpJuta = (j) => (j >= 1000 ? `Rp ${rf2(j / 1000)} miliar` : `Rp ${rf0(j)} juta`);
  const rekRow = () => {
    const s = rows('sbr');
    if (rekGet('zone') === 'laut') return s.find((r) => r.wilayah === 'laut');
    return s.find((r) => r.wilayah === 'darat' && r.provinsi === rekGet('prov')) || s.find((r) => r.wilayah === 'darat');
  };
  const rekCalc = (method) => {
    const row = rekRow(); const st = Number(rekGet('start')) || 2027;
    const yrs = [0, 1, 2, 3, 4].map((i) => st + i); const end = yrs[4];
    const v = (y) => { const x = row ? row['y' + y] : null; return x == null ? null : Number(x); };
    const items = yrs.map((y, i) => { const ha = rekNum(rekGet('a' + i)); const r = v(method === 'akhir' ? end : y); return { y, ha, r, j: r == null ? 0 : ha * r }; });
    return { row, yrs, end, v, items, tot: items.reduce((a, x) => a + x.j, 0), ha: items.reduce((a, x) => a + x.ha, 0) };
  };
  let rekInit = false;
  const rekSync = (force) => {
    const laut = rekGet('zone') === 'laut';
    $$('#rek-form [data-zone]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.zone === rekGet('zone'))));
    $$('#rek-form [data-method]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.method === rekGet('method'))));
    const pv = $('#rek-prov'); pv.value = rekGet('prov'); pv.disabled = laut;
    $('#rek-start').value = String(rekGet('start'));
    REK_IN.forEach((k) => { const i = $('#rek-' + k); if (force || i !== document.activeElement) i.value = rekGet(k); });
    { const si = $('#rek-sisa'); const auto = iupSisa() != null; si.disabled = auto; const sn = $('#rek-sisa-note'); if (sn) sn.textContent = auto ? 'Otomatis dari tanggal berakhir IUP OP di Profil kegiatan.' : ''; }
    const st = Number(rekGet('start')) || 2027;
    [0, 1, 2, 3, 4].forEach((i) => { $('#rek-y' + i).textContent = String(st + i); });
    $('#rek-area-l').textContent = laut ? 'Luas rencana area kerja per tahun (ha)' : 'Luas rencana bukaan lahan per tahun (ha)';
    $('#rek-col-area').textContent = laut ? 'Area kerja (ha)' : 'Bukaan (ha)';
    $('#rek-m-akhir').textContent = `SBR tahun terakhir periode (${st + 4})`;
  };
  const drawRekOut = () => {
    const laut = rekGet('zone') === 'laut'; const method = rekGet('method');
    const cur = rekCalc(method), alt = rekCalc(method === 'akhir' ? 'tahunan' : 'akhir');
    const st = cur.yrs[0], end = cur.end;
    const miss = cur.items.some((x) => x.r == null);
    $('#rek-hero').replaceChildren(
      el('span', { class: 'k', text: `Jaminan reklamasi periode ${st}–${end}` }),
      el('span', { class: 'v', text: rpJuta(cur.tot) }),
      el('span', { class: 's' }, el('span', { 'data-source': 'sbr', 'data-field': 'sumber', 'data-where': `id=${cur.row ? cur.row.id : ''}`, text: laut ? 'Matriks 2 · wilayah laut' : `Matriks 1 · ${cur.row ? cur.row.provinsi : ''}` }),
        ` · ${method === 'akhir' ? `SBR ${end} untuk semua tahun` : 'SBR per tahun bukaan'}${miss ? ' · sebagian tahun di luar Matriks' : ''}`));
    const diff = alt.tot ? ((cur.tot - alt.tot) / alt.tot) * 100 : 0;
    $('#rek-kpi').replaceChildren(
      el('div', { class: 'cx-rek-kpi g' }, el('span', { class: 'k', text: 'Rata-rata per hektare' }), el('span', { class: 'v', text: cur.ha ? rpJuta(cur.tot / cur.ha) : '–' }),
        el('span', { class: 's', text: `${rf1(cur.ha)} ha ${laut ? 'area kerja' : 'bukaan'} dijaminkan` })),
      el('div', { class: 'cx-rek-kpi a' }, el('span', { class: 'k', text: 'Bila memakai metode lain' }), el('span', { class: 'v', text: rpJuta(alt.tot) }),
        el('span', { class: 's', text: !alt.tot ? '–' : diff >= 0 ? `Pilihan ini ${rf1(diff)}% lebih tinggi` : `Pilihan ini ${rf1(-diff)}% lebih rendah` })));
    const mx = Math.max(1, ...cur.items.map((x) => x.j));
    $('#rek-bars').setAttribute('aria-label', 'Jaminan per tahun: ' + cur.items.map((x) => `${x.y} Rp ${rf0(x.j)} juta`).join(', '));
    $('#rek-bars').replaceChildren(...cur.items.map((x) => el('div', { class: `cx-rek-bar${laut ? ' laut' : ''}` },
      el('b', { text: x.j ? rf0(x.j) : '–' }), el('i', { style: `height:${Math.max(4, (x.j / mx) * 96)}px` }), el('span', { text: String(x.y) }))));
    $('#tb-rek').replaceChildren(...cur.items.map((x) => el('tr', null,
      el('td', { style: 'font-weight:600', text: String(x.y) }), el('td', { class: 'num', text: rf1(x.ha) }),
      el('td', { class: 'num', text: x.r == null ? '–' : rf1(x.r) }),
      el('td', { class: 'num', style: 'font-weight:600', text: rf0(x.j) }))));
    $('#tf-rek').replaceChildren(el('tr', null, el('td', { text: 'Total' }), el('td', { class: 'num', text: rf1(cur.ha) }),
      el('td', { class: 'num', text: cur.ha ? rf1(cur.tot / cur.ha) : '–' }), el('td', { class: 'num', text: rf0(cur.tot) })));
    const steps = [
      ['Hari 0', 'Rencana reklamasi disetujui, besaran jaminan ditetapkan', 'Lampiran I C.2.b angka 9', 'first'],
      ['≤ 30 hari kalender', `Tempatkan jaminan tahun ${st}`, 'Lampiran I C.7.b angka 7', ''],
      ['≤ 31 Maret tiap tahun', `Jaminan ${st + 1}–${end}, atau sekaligus satu periode`, 'Lampiran I C.7.b angka 8', ''],
    ];
    $('#rek-steps').replaceChildren(...steps.map(([w, t, ref, c], i) => el('div', { class: 'cx-chain-step' },
      el('div', { class: 'cx-chain-card' }, el('span', { class: `cx-chain-when ${c}`, text: w }), el('b', { text: t }), el('small', { text: ref })),
      i < steps.length - 1 ? el('span', { class: 'cx-chain-arrow', 'aria-hidden': 'true' }, icon('M5 12h14M13 6l6 6-6 6', 18)) : null)));
    const sAdj = cur.v(method === 'akhir' ? end : st) || 0;
    const luas = rekNum(rekGet('dijamin')) + rekNum(rekGet('belum'));
    const need = luas * sAdj; const gap = Math.max(0, need - rekNum(rekGet('nilai')));
    const n = Math.max(1, Math.min(5, Math.floor(rekNum(rekGet('sisa'))) || 1));
    $('#rek-gap').replaceChildren(
      el('div', null, el('b', { text: `Kekurangan jaminan lama: ${luas ? (gap > 0 ? rpJuta(gap) : 'tidak ada') : '–'}` }),
        el('small', { text: luas ? `Kebutuhan ${rpJuta(need)} (${rf1(luas)} ha × SBR ${rf1(sAdj)}) dikurangi nilai yang sudah ditempatkan. Diktum KEENAM huruf c–d.` : 'Isi data jaminan lama bila ada jaminan yang disetujui sebelum Kepmen 442.' })),
      el('span', { class: 'r', text: !luas ? '' : gap > 0 ? `Sekaligus, atau ${n}× ${rpJuta(gap / n)} per tahun` : 'Sudah sesuai SBR' }));
    $('#rek-asumsi').replaceChildren(...rows('reklamasi_info').filter((r) => r.jenis === 'asumsi').map((r) => el('div', { class: 'cx-rek-card' },
      el('b', { 'data-source': 'reklamasi_info', 'data-field': 'judul', 'data-where': `id=${r.id}`, text: r.judul }), el('span', { text: r.isi }), el('small', { text: r.ref }))));
  };
  const drawRek = () => {
    const hero = $('#rek-hero');
    if (!hero || !prep(hero, ['sbr', 'reklamasi_info'])) return;
    if (!rekInit) {
      rekInit = true;
      $('#rek-prov').replaceChildren(...rows('sbr').filter((r) => r.wilayah === 'darat').map((r) => el('option', { value: r.provinsi, text: r.provinsi })));
      $('#rek-start').replaceChildren(...[2026, 2027, 2028, 2029, 2030, 2031].map((y) => el('option', { value: String(y), text: String(y) })));
      $$('#rek-form [data-zone]').forEach((b) => b.addEventListener('click', () => { state.rek.set('zone', b.dataset.zone); drawRek(); }));
      $$('#rek-form [data-method]').forEach((b) => b.addEventListener('click', () => { state.rek.set('method', b.dataset.method); drawRek(); }));
      $('#rek-prov').addEventListener('change', (e) => { state.rek.set('prov', e.target.value); drawRek(); });
      $('#rek-start').addEventListener('change', (e) => { state.rek.set('start', e.target.value); drawRek(); });
      REK_IN.forEach((k) => $('#rek-' + k).addEventListener('input', (e) => { state.rek.set(k, e.target.value); drawRekOut(); }));
      $('#rek-clear').addEventListener('click', () => { REK_IN.forEach((k) => state.rek.set(k, '')); rekSync(true); drawRekOut(); });
      $('#rek-sample').addEventListener('click', () => { Object.keys(REK_SAMPLE).forEach((k) => state.rek.delete(k)); rekSync(true); drawRekOut(); });
    }
    rekSync(false);
    drawRekOut();
  };
  const drawReg442 = () => {
    const tb = $('#tb-chg');
    if (!tb || !prep($('#reg-new'), ['reklamasi_info'])) return;
    const info = rows('reklamasi_info');
    const ubah = info.filter((r) => r.jenis === 'ubah'), baru = info.filter((r) => r.jenis === 'baru');
    $('#reg442-n').replaceChildren(el('div', null, el('b', { text: String(ubah.length) }), el('span', { text: 'isi dashboard berubah' })),
      el('div', null, el('b', { text: String(baru.length) }), el('span', { text: 'ketentuan baru ditambahkan' })));
    tb.replaceChildren(...ubah.map((r) => el('tr', { 'data-key': r.id },
      el('td', { style: 'font-weight:600', text: r.judul }),
      el('td', { class: 'old', text: r.lama }),
      el('td', { class: 'new' }, el('span', { 'data-source': 'reklamasi_info', 'data-field': 'isi', 'data-where': `id=${r.id}`, text: r.isi })),
      el('td', { class: 'col-masa', text: r.lokasi }), el('td', { class: 'col-masa', text: r.ref }))));
    $('#reg-new').replaceChildren(...baru.map((r) => el('div', { class: 'cx-rek-card' },
      el('span', { class: `tag ${/^Kalender/.test(r.lokasi) ? '' : /^Checklist/.test(r.lokasi) ? 'c' : 'r'}`, text: r.lokasi }),
      el('b', { text: r.judul }), el('span', { text: r.isi }), el('small', { text: r.ref }))));
  };

  const addMonths = (t, m) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, d.getUTCDate()); };
  const tersusTerbit = () => { const v = (dash.params() || {}).tersus_terbit; return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? parseDay(v) : null; };
  const drawYear = () => {
    const box = $('#year');
    if (!box || !prep(box, ['kalender', 'kondisi'])) return;
    const nowT = todayUTC();
    if (state.rmYear == null) state.rmYear = new Date(nowT).getUTCFullYear();
    const yr = state.rmYear;
    const y0 = Date.UTC(yr, 0, 1), y1 = Date.UTC(yr + 1, 0, 1);
    const pct = (t) => Math.max(0, Math.min(100, ((t - y0) / (y1 - y0)) * 100));
    const kal = rows('kalender');
    const mode = portMode(); const portOn = mode === 'terum' || mode === 'pengguna';
    const LANES = [
      { name: 'RKAB', icon: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', tone: 'l0' },
      { name: 'Laporan berkala', icon: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', tone: 'l1' },
      { name: 'Reklamasi', icon: 'M5 19C5 11 11 5 20 5c0 9-6 15-14 15M5 19l7-7', tone: 'l2' },
    ];
    if (portOn) LANES.push({ name: 'Pelabuhan', icon: 'M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M12 3v10M8 8h8', tone: 'l3' });
    const PW = allOk('perpanjangan_info') ? ppWin() : null;
    if (PW) LANES.push({ name: 'Perpanjangan IUP', icon: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2', tone: 'l4' });
    const terbit = tersusTerbit();
    const listItems = [];
    const lane = (ln) => {
      const items = [];
      if (ln.name === 'Perpanjangan IUP') {
        const dsr = 'PP 96/2021 Pasal 59';
        if (PW.st === 'Belum diajukan' && PW.open < y1 && PW.batas > y0) items.push({ bar: true, a: Math.max(PW.open, y0), b: Math.min(PW.batas, y1), r: null, label: 'Jendela pengajuan perpanjangan IUP OP', short: 'Jendela pengajuan perpanjangan' });
        const pins = [[PW.warnT, `Sisa umur IUP OP ${fmtYr(PW.I.warn)} tahun (peringatan)`], [PW.batas, 'Batas akhir pengajuan perpanjangan IUP OP'], [PW.akhir, 'IUP OP berakhir']];
        if (PW.st === 'Belum diajukan') pins.push([PW.target, 'Target internal pengajuan perpanjangan']);
        pins.forEach(([t, lb]) => { if (t >= y0 && t < y1) items.push({ bar: false, a: t, r: null, label: lb, dasar: dsr }); });
      } else if (ln.name !== 'Pelabuhan') {
        kal.filter((r) => r.tema === ln.name).forEach((r) => {
          if (r.kategori === 'Jendela') items.push({ bar: true, a: Date.UTC(yr, r.bulan - 1, r.tanggal), b: Date.UTC(yr, r.bulan_akhir - 1, r.tanggal_akhir) + DAY, r, label: r.kegiatan, short: /perubahan/i.test(r.kegiatan) ? 'Perubahan RKAB' : /setelah 15/i.test(r.kegiatan) ? 'Terbit >15 Nov' : 'Pengajuan RKAB' });
          else items.push({ bar: false, a: Date.UTC(yr, r.bulan - 1, r.tanggal), r, label: r.kegiatan });
        });
      } else if (terbit) {
        const s = addMonths(terbit, 19), e = addMonths(terbit, 24);
        const r17 = kal.find((r) => r.id === 'T17'), r18 = kal.find((r) => r.id === 'T18');
        if (s < y1 && e > y0) items.push({ bar: true, a: Math.max(s, y0), b: Math.min(e, y1), r: r17, label: 'Siapkan & ajukan perpanjangan (± 5 bulan)' });
        if (terbit >= y0 && terbit < y1) items.push({ bar: false, a: terbit, r: null, label: 'Persetujuan Tersus terbit' });
        if (e >= y0 && e < y1) items.push({ bar: false, a: e, r: r18, label: 'Persetujuan Tersus berakhir' });
      }
      items.sort((p, q) => p.a - q.a);
      const ends = [];
      items.forEach((it) => {
        const st = pct(it.a), lw = (it.short || it.label).length * 0.62 + 2, en = it.bar ? Math.max(pct(it.b), st + 4) + (pct(it.b) - st < lw ? lw : 0) : st + 8;
        let row = ends.findIndex((x) => x <= st); if (row < 0) { row = ends.length; ends.push(0); }
        ends[row] = en; it.row = row;
        if (!it.bar || it.r) listItems.push({ ...it, lane: ln });
      });
      const rowsN = Math.max(1, ends.length);
      const track = el('div', { class: 'cx-rm-track', style: `height:${rowsN * 34 + 14}px` });
      if (nowT >= y0 && nowT < y1) track.append(el('span', { class: 'cx-rm-today', style: `left:${pct(nowT)}%`, title: `Hari ini, ${fmtD(nowT)}` }));
      items.forEach((it) => {
        const top = 9 + it.row * 34;
        const mark = it.r ? { 'data-source': 'kalender', 'data-field': 'kegiatan', 'data-where': `id=${it.r.id}` } : {};
        if (it.bar) {
          const w = Math.max(1.5, pct(it.b) - pct(it.a)); const lbl = it.short || it.label;
          const narrow = w < lbl.length * 0.62 + 2;
          track.append(el('div', { class: `cx-rm-bar ${ln.tone} ${/setelah 15/i.test(it.label) ? 'muted' : ''}`, style: `left:${pct(it.a)}%;width:${w}%;top:${top}px`, title: `${it.label} · ${fmtD(it.a)} – ${fmtD(it.b - DAY)}` }, narrow ? null : el('span', { ...mark, text: lbl })));
          if (narrow) track.append(el('span', { class: 'cx-rm-out', ...mark, style: (pct(it.a) + w > 82 ? `right:calc(${100 - pct(it.a)}% + 6px);` : `left:calc(${pct(it.a) + w}% + 6px);`) + `top:${top}px`, text: lbl }));
        }
        else track.append(el('div', { class: `cx-rm-pin ${ln.tone}`, style: `left:${pct(it.a)}%;top:${top}px`, title: `${it.label} · ${fmtD(it.a)}` }, el('i'), el('span', { text: `${new Date(it.a).getUTCDate()} ${BULAN[new Date(it.a).getUTCMonth()]}` })));
      });
      if (ln.name === 'Perpanjangan IUP' && !items.length) track.append(el('div', { class: 'cx-rm-hint' }, PW.st === 'Belum diajukan' ? `Jendela pengajuan perpanjangan dibuka ${fmtD(PW.open)}; tidak ada tenggat di tahun ${yr}.` : `Permohonan ${PW.st.toLowerCase()}; tidak ada tenggat di tahun ${yr}.`));
      if (ln.name === 'Pelabuhan' && !items.length) track.append(el('div', { class: 'cx-rm-hint' }, terbit ? `Tidak ada tenggat pelabuhan di tahun ${yr}.` : 'Isi tanggal persetujuan Tersus terbit di menu Pelabuhan untuk menampilkan tenggat perpanjangan.'));
      return el('div', { class: 'cx-rm-lane' },
        el('div', { class: 'cx-rm-name' }, el('span', { class: `ic ${ln.tone}` }, icon(ln.icon, 17)), el('b', { text: ln.name })), track);
    };
    const lanesEl = LANES.map(lane);
    const yearly = kal.filter((r) => r.kategori === 'Siklus tahunan').map((r) => {
      let t = Date.UTC(new Date(nowT).getUTCFullYear(), r.bulan - 1, r.tanggal); if (t < nowT) t = Date.UTC(new Date(nowT).getUTCFullYear() + 1, r.bulan - 1, r.tanggal); return { r, t };
    }).sort((a, b) => a.t - b.t)[0];
    const nav = (d, lbl) => { const b = el('button', { class: 'cx-btn', type: 'button', 'aria-label': lbl, text: d < 0 ? '‹' : '›' }); b.addEventListener('click', () => { state.rmYear += d; drawYear(); }); return b; };
    const head = el('div', { class: 'cx-rm-head' },
      el('div', { class: 'cx-rm-yr' }, nav(-1, 'Tahun sebelumnya'), el('b', { text: `Roadmap ${yr}` }), nav(1, 'Tahun berikutnya')),
      yearly ? el('span', { class: 'cx-rm-next' }, el('b', { text: 'Tenggat terdekat: ' }), `${yearly.r.kegiatan} · `,
        el('span', { 'data-source': 'kalender', 'data-field': 'tanggal', 'data-where': `id=${yearly.r.id}`, text: String(yearly.r.tanggal) }), ` ${BULAN[yearly.r.bulan - 1]} (${Math.round((yearly.t - nowT) / DAY)} hari lagi)`) : null);
    const months = el('div', { class: 'cx-rm-lane cx-rm-months' }, el('span'), el('div', { class: 'cx-rm-mrow' }, ...BULAN.map((b) => el('span', { text: b }))));
    listItems.sort((p, q) => p.a - q.a);
    const list = el('div', { class: 'cx-rm-list' }, ...listItems.map((it) => el('div', { class: 'cx-rm-li' },
      el('span', { class: `d ${it.lane.tone}`, text: `${new Date(it.a).getUTCDate()} ${BULAN[new Date(it.a).getUTCMonth()]}` }),
      el('div', null, el('b', { text: it.label }), el('small', { text: `${it.lane.name}${it.r ? ' · ' + it.r.dasar : it.dasar ? ' · ' + it.dasar : ''}` })))));
    box.replaceChildren(head, el('div', { class: 'cx-rm-scroll' }, el('div', { class: 'cx-rm' }, months, ...lanesEl)), list);
  };
  const drawChains = () => {
    const box = $('#dl');
    if (!box || !prep(box, ['kalender', 'kondisi'])) return;
    const P = prof();
    const rs = rows('kalender').filter((r) => r.rantai && (!r.kondisi_key || String(r.kondisi_key).split(',').some((k) => P.flags.has(k))))
      .slice().sort((a, b) => a.rantai_urut - b.rantai_urut);
    const terbit = tersusTerbit();
    box.replaceChildren(...d3.groups(rs, (r) => r.rantai).map(([name, items]) => el('div', { class: 'cx-chain' },
      el('h3', { class: 'cx-chain-h', text: name }),
      el('div', { class: 'cx-chain-row' }, ...items.map((r, i) => el('div', { class: 'cx-chain-step' },
        el('div', { class: 'cx-chain-card', 'data-key': r.id },
          el('span', { class: `cx-chain-when ${i === 0 ? 'first' : ''}` }, r.nilai == null
            ? el('span', { 'data-source': 'kalender', 'data-field': 'satuan', 'data-where': `id=${r.id}`, text: r.satuan.charAt(0).toUpperCase() + r.satuan.slice(1) })
            : [el('span', { 'data-source': 'kalender', 'data-field': 'nilai', 'data-where': `id=${r.id}`, text: fmtInt(r.nilai) }), ' ', r.satuan]),
          el('b', { text: r.kegiatan }),
          (terbit && (r.id === 'T17' || r.id === 'T18')) ? el('span', { class: 'cx-chain-date', text: fmtD(addMonths(terbit, r.nilai)) }) : null,
          el('small', { text: r.dasar })),
        i < items.length - 1 ? (/^Bila /.test(name) ? el('span', { class: 'cx-chain-gap' }) : el('span', { class: 'cx-chain-arrow', 'aria-hidden': 'true' }, icon('M5 12h14M13 6l6 6-6 6', 18))) : null))))));
  };

  /* ---------- orchestration ---------- */
  /* ---------- impor / ekspor Excel & laporan Word ---------- */
  const IO_FMT = 'cx-compliance-1';
  const utf8 = { encode: (t) => new TextEncoder().encode(t) };
  const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  // zip tanpa kompresi (metode "store"): cukup untuk .xlsx dan .docx
  const zipStore = (files) => {
    const parts = [], cen = []; let off = 0;
    const d = new Date();
    const dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    files.forEach((f) => {
      const name = utf8.encode(f.name); const data = typeof f.data === 'string' ? utf8.encode(f.data) : f.data; const crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    const cs = cen.reduce((a, x) => a + x.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)]);
  };
  const inflateRaw = async (raw) => {
    if (typeof DecompressionStream !== 'function') throw new Error('Browser ini belum bisa membaca file Excel yang dikompresi. Pakai Chrome, Edge, Firefox, atau Safari versi terbaru.');
    const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  };
  const unzip = async (buf) => {
    const u8 = new Uint8Array(buf); const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let e = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('File ini bukan file Excel (.xlsx).');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    const out = new Map(); const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Struktur file Excel rusak.');
      const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      out.set(name, { method, raw: u8.subarray(ds, ds + size) });
      p += 46 + nl + xl + cl;
    }
    return { has: (nm) => out.has(nm), get: async (nm) => { const f = out.get(nm); if (!f) return null; if (f.method === 0) return f.raw; if (f.method === 8) return inflateRaw(f.raw); throw new Error('Metode kompresi tidak didukung.'); } };
  };
  const xe = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const XHDR = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const NS_PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const coreXml = (title) => `${XHDR}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(title)}</dc:title><dc:creator>Dashboard compliance perizinan</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`;

  /* --- Excel: tulis --- */
  const colName = (i) => { let s = ''; i += 1; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colIndex = (ref) => { const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; let n = 0; for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  // sheet: {name, widths:[], rows:[{v:[...], s}], freeze}
  const buildXlsx = (sheets, title) => {
    const ct = `${XHDR}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
    const rels = `${XHDR}<Relationships xmlns="${NS_PKG}"><Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
    const wb = `${XHDR}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NS_REL}"><bookViews><workbookView/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`;
    const wbr = `${XHDR}<Relationships xmlns="${NS_PKG}">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${NS_REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${NS_REL}/styles" Target="styles.xml"/></Relationships>`;
    const styles = `${XHDR}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF5E6573"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE6F2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFB4BCC8"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"><alignment vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const sheetXml = (s) => {
      const rowsXml = s.rows.map((row, ri) => `<row r="${ri + 1}">${(row.v || []).map((v, ci) => {
        if (v == null || v === '') return '';
        const ref = colName(ci) + (ri + 1);
        if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}" s="${row.s != null ? row.s : 4}"><v>${v}</v></c>`;
        return `<c r="${ref}" t="inlineStr" s="${row.s || 0}"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
      }).join('')}</row>`).join('');
      const pane = s.freeze ? `<pane ySplit="${s.freeze}" topLeftCell="A${s.freeze + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft"/>` : '';
      return `${XHDR}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${s.widths ? `<cols>${s.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : ''}<sheetData>${rowsXml}</sheetData></worksheet>`;
    };
    return zipStore([
      { name: '[Content_Types].xml', data: ct }, { name: '_rels/.rels', data: rels },
      { name: 'docProps/core.xml', data: coreXml(title) },
      { name: 'xl/workbook.xml', data: wb }, { name: 'xl/_rels/workbook.xml.rels', data: wbr }, { name: 'xl/styles.xml', data: styles },
      ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) })),
    ]);
  };

  /* --- Excel: baca --- */
  const readXlsx = async (buf) => {
    const z = await unzip(buf); const dec = new TextDecoder(); const P = new DOMParser();
    const X = async (n) => { const d = await z.get(n); return d ? P.parseFromString(dec.decode(d), 'application/xml') : null; };
    const tags = (node, t) => Array.from(node.getElementsByTagNameNS('*', t));
    const wb = await X('xl/workbook.xml');
    if (!wb) throw new Error('File ini bukan workbook Excel (.xlsx).');
    const rels = await X('xl/_rels/workbook.xml.rels');
    const rmap = new Map(rels ? tags(rels, 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]) : []);
    const ssDoc = await X('xl/sharedStrings.xml');
    const ss = ssDoc ? tags(ssDoc, 'si').map((si) => tags(si, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('')) : [];
    const out = new Map();
    for (const sh of tags(wb, 'sheet')) {
      const rid = sh.getAttributeNS(NS_REL, 'id') || sh.getAttribute('r:id');
      let tg = String(rmap.get(rid) || '');
      tg = tg.startsWith('/') ? tg.slice(1) : tg.startsWith('xl/') ? tg : 'xl/' + tg;
      const doc = await X(tg);
      if (!doc) continue;
      const grid = [];
      tags(doc, 'row').forEach((row) => {
        const ri = Number(row.getAttribute('r')) - 1; const arr = [];
        tags(row, 'c').forEach((c, k) => {
          const ci = c.getAttribute('r') ? colIndex(c.getAttribute('r')) : k;
          const t = c.getAttribute('t'); const v = tags(c, 'v')[0];
          let val = '';
          if (t === 's') val = ss[Number(v ? v.textContent : -1)] ?? '';
          else if (t === 'inlineStr') val = tags(c, 't').map((x) => x.textContent).join('');
          else if (t === 'b') val = v && v.textContent === '1' ? 'Ya' : 'Tidak';
          else val = v ? v.textContent : '';
          arr[ci] = val;
        });
        grid[ri >= 0 ? ri : grid.length] = arr;
      });
      out.set(sh.getAttribute('name'), grid);
    }
    return out;
  };
  // baris pertama = judul kolom; hasilkan objek per baris berdasarkan nama kolom
  const sheetRows = (grid) => {
    if (!grid || !grid.length) return [];
    const head = (grid[0] || []).map((h) => String(h == null ? '' : h).trim());
    return grid.slice(1).filter(Boolean).map((r) => { const o = {}; head.forEach((h, i) => { if (h) o[h] = r[i] == null ? '' : String(r[i]).trim(); }); return o; });
  };
  const yes = (v) => /^(ya|y|yes|true|1|x|✓|v)$/i.test(String(v || '').trim());
  const excelDay = (v) => {
    const s = String(v || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d+(\.\d+)?$/.test(s) && Number(s) > 20000) return isoDay(new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(s)) * DAY));
    const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
    return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
  };

  /* --- isi workbook ekspor --- */
  const REK_LABEL = { zone: 'Wilayah (darat/laut)', prov: 'Provinsi', start: 'Tahun pertama periode', method: 'Nilai SBR (akhir/tahunan)', a0: 'Luas bukaan tahun ke-1 (ha)', a1: 'Luas bukaan tahun ke-2 (ha)', a2: 'Luas bukaan tahun ke-3 (ha)', a3: 'Luas bukaan tahun ke-4 (ha)', a4: 'Luas bukaan tahun ke-5 (ha)', dijamin: 'Luas sudah dijaminkan (ha)', nilai: 'Nilai jaminan ditempatkan (Rp juta)', belum: 'Bukaan disetujui belum dijaminkan (ha)', sisa: 'Sisa masa berlaku izin (tahun)' };
  const REK_KEYS = Object.keys(REK_LABEL);
  const numOrText = (v) => { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) ? n : (v == null ? '' : String(v)); };
  const exportSheets = () => {
    const P = prof(); const p = dash.params() || {}; const m = getModel(); const sc = schedule();
    const t = tahapRow(P.tahap);
    const H = (v) => ({ v, s: 1 });
    const now = new Date();
    const petunjuk = { name: 'Petunjuk', widths: [26, 90], rows: [
      { v: ['Data isian dashboard compliance perizinan tambang batubara'], s: 2 }, { v: [] },
      { v: ['Diekspor', `${fmtD(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`] },
      { v: ['Tahap kegiatan', t ? t.nama : P.tahap] },
      { v: ['Format', IO_FMT] }, { v: [] },
      { v: ['Cara memakai', 'Ubah kolom Status, Ada, Siap, Penilaian, atau Isian di tiap sheet, simpan sebagai .xlsx, lalu muat kembali lewat tombol "Impor dari Excel" di dashboard.'], s: 3 },
      { v: ['', 'Jangan ubah kolom ID atau Kunci dan jangan ganti nama sheet; baris tanpa ID yang dikenali akan dilewati.'], s: 3 },
      { v: ['', `Pilihan Status izin: ${STATUSES.join(', ')}. Penilaian Permen 17: ${P17_ST.join(', ')}. Status pelabuhan: ${PORT_ORDER.join(', ')}. Kolom Ada/Siap: Ya atau Tidak.`], s: 3 },
      { v: ['', 'File ini berisi status perizinan dan angka jaminan perusahaan; perlakukan sebagai dokumen internal.'], s: 3 },
    ] };
    const profil = { name: 'Profil', widths: [26, 26, 70], freeze: 1, rows: [H(['Kunci', 'Nilai', 'Keterangan']),
      { v: ['format', IO_FMT, 'Versi format file ekspor'] },
      { v: ['tahap', P.tahap, t ? t.nama : ''] },
      { v: ['mulai', P.mulai, 'Tanggal mulai pengajuan (YYYY-MM-DD)'] },
      { v: ['skenario', P.skenario, (skenarioRow() || {}).label || ''] },
      { v: ['tersus_terbit', p.tersus_terbit || '', 'Tanggal persetujuan Tersus untuk kepentingan umum terbit (YYYY-MM-DD)'] },
      { v: ['iup_sk', p.iup_sk || '', 'Nomor SK IUP Operasi Produksi'] },
      { v: ['iup_terbit', p.iup_terbit || '', 'Tanggal terbit IUP OP (YYYY-MM-DD)'] },
      { v: ['iup_akhir', p.iup_akhir || '', 'Tanggal berakhir IUP OP (YYYY-MM-DD)'] },
      { v: ['iup_perp', p.iup_perp == null ? '' : Number(p.iup_perp), 'Sudah diperpanjang berapa kali (0–2)'] },
      { v: ['iup_warn', p.iup_warn == null ? '' : Number(p.iup_warn), 'Peringatan bila sisa umur IUP OP kurang dari (tahun); kosong = 3'] },
      ...condChoice().map((c) => ({ v: [`kondisi:${c.grup}`, c.sel.id, `${c.pertanyaan} → ${c.sel.label}`] })),
    ] };
    const izinRows = m.izin.filter((r) => r.sifat !== 'Tujuan');
    const status = { name: 'Status izin', widths: [8, 46, 14, 13, 11, 14, 22, 13, 13, 14, 16, 16], freeze: 1, rows: [
      H(['ID', 'Izin & dokumen', 'Tahap', 'Sifat', 'Dalam profil', 'Status', 'PIC', 'Target', 'Durasi diubah', 'Satuan durasi', 'Perkiraan mulai', 'Perkiraan selesai']),
      ...izinRows.map((r) => { const o = sc.res.get(r.id); return { v: [r.id, r.nama, r.tahap, r.sifat, inProfile(r, P) ? 'Ya' : 'Tidak', stOf(r), state.pic.get(r.id) || '', state.tgt.get(r.id) || '',
        state.dur.has(r.id) ? Number(state.dur.get(r.id)) : '', r.durasi_satuan || '', o && !o.done ? fmtD(o.start) : '', o && !o.done ? fmtD(o.end) : ''] }; }),
    ] };
    const docRows = [];
    izinRows.forEach((r) => {
      const docs = String(r.dokumen || '').split(' | ').filter(Boolean);
      const any = docs.some((_, i) => state.docs.has(r.id + ':' + i));
      if (!inProfile(r, P) && !any) return;
      docs.forEach((d, i) => docRows.push({ v: [r.id, i + 1, d, state.docs.get(r.id + ':' + i) ? 'Ya' : 'Tidak'] }));
    });
    const dokumen = { name: 'Dokumen izin', widths: [8, 6, 90, 8], freeze: 1, rows: [H(['ID', 'No', 'Dokumen', 'Ada']), ...docRows] };
    const rk = rows('dokumen_rkab').filter((d) => docRelevant(d, P) || state.rkdoc.has(d.id));
    const rkab = { name: 'Dokumen RKAB', widths: [8, 30, 60, 8], freeze: 1, rows: [H(['ID', 'Matrik', 'Dokumen', 'Siap']),
      ...rk.map((d) => ({ v: [d.id, d.matrik, d.dokumen, state.rkdoc.get(d.id) ? 'Ya' : 'Tidak'] }))] };
    const p17 = { name: 'Permen 17', widths: [8, 14, 80, 14], freeze: 1, rows: [H(['ID', 'Pasal', 'Ketentuan', 'Penilaian']),
      ...rows('permen17').map((r) => ({ v: [r.id, r.pasal, r.ketentuan, p17St(r)] }))] };
    const port = { name: 'Pelabuhan', widths: [8, 30, 70, 14], freeze: 1, rows: [H(['ID', 'Kelompok', 'Dokumen', 'Status']),
      ...rows('dokumen_pelabuhan').map((d) => ({ v: [d.id, d.grup_nama, d.dokumen, portSt(d)] }))] };
    const lap = { name: 'Laporan berkala', widths: [30, 8], freeze: 1, rows: [H(['Kunci', 'Siap']),
      ...Array.from(state.lap.entries()).map(([k, v]) => ({ v: [k, v ? 'Ya' : 'Tidak'] }))] };
    const cur = rekCalc(rekGet('method'));
    const rek = { name: 'Simulasi jaminan', widths: [14, 40, 18, 18], freeze: 1, rows: [H(['Kunci', 'Keterangan', 'Isian', '']),
      ...REK_KEYS.map((k) => ({ v: [k, REK_LABEL[k], numOrText(rekGet(k))] })), { v: [] },
      H(['Tahun', 'Luas (ha)', 'SBR (Rp juta/ha)', 'Jaminan (Rp juta)']),
      ...cur.items.map((x) => ({ v: [x.y, x.ha, x.r == null ? '' : x.r, Math.round(x.j * 100) / 100] })),
      { v: ['Total', cur.ha, cur.ha ? Math.round((cur.tot / cur.ha) * 100) / 100 : '', Math.round(cur.tot * 100) / 100], s: 1 },
      { v: [] }, { v: ['', 'Hasil dihitung ulang oleh dashboard; saat impor hanya kolom Isian yang dibaca. SBR dari Kepmen ESDM 442.K/2026 Lampiran II.'], s: 3 },
    ] };
    const PP_LABEL = { status: `Status permohonan (${PP_STATUS.join(' / ')})`, tgl_ajuan: 'Tanggal pengajuan (YYYY-MM-DD)', tgl_sk: 'Tanggal SK perpanjangan (YYYY-MM-DD)', target_bln: 'Target internal pengajuan (bulan sebelum berakhir)', eval_bln: 'Estimasi evaluasi pemerintah (bulan)', mulai: 'Mulai persiapan (YYYY-MM-DD)', pic: 'PIC perpanjangan', amdal: `Kapasitas AMDAL vs rencana (${PP_AMDAL.join(' / ')})`, K2: `Laporan berkala tepat waktu (${PP_MANUAL.join(' / ')})`, K8: `Tidak ada sanksi administratif aktif (${PP_MANUAL.join(' / ')})` };
    const perp = { name: 'Perpanjangan', widths: [14, 60, 22], freeze: 1, rows: [H(['Kunci', 'Keterangan', 'Nilai']), ...PP_KEYS.map((k) => ({ v: [k, PP_LABEL[k], numOrText(state.perp.has(k) ? state.perp.get(k) : '')] }))] };
    const pdocs = { name: 'Dokumen perpanjangan', widths: [8, 70, 16, 22, 13, 14], freeze: 1, rows: [H(['ID', 'Dokumen', 'Status', 'PIC', 'Target', 'Estimasi hari']),
      ...ppInfo('dokumen').map((d) => ({ v: [d.id, d.nama, ppDocSt(d.id), state.ppic.get(d.id) || '', state.ptgt.get(d.id) || '', state.pdur.has(d.id) ? Number(state.pdur.get(d.id)) : d.durasi] }))] };
    return [petunjuk, profil, status, dokumen, rkab, p17, port, lap, rek, perp, pdocs];
  };

  /* --- impor: baca workbook menjadi rencana perubahan --- */
  const planImport = (book) => {
    const notes = []; const plan = { params: {}, maps: {} }; let found = 0;
    const known = (ids) => new Set(ids);
    const prof0 = sheetRows(book.get('Profil'));
    if (prof0.length) {
      found++;
      const kv = new Map(prof0.map((r) => [r.Kunci, r.Nilai]));
      if (kv.get('format') && kv.get('format') !== IO_FMT) notes.push(`Format file ${kv.get('format')} berbeda dari ${IO_FMT}; data tetap dicoba dibaca.`);
      const tahap = kv.get('tahap'); if (tahap && rows('tahap').some((x) => x.id === tahap)) plan.params.tahap = tahap; else if (tahap) notes.push(`Tahap "${tahap}" tidak dikenal, dilewati.`);
      const mulai = excelDay(kv.get('mulai')); if (mulai) plan.params.mulai = mulai;
      const skn = kv.get('skenario'); if (skn && rows('skenario_rkab').some((x) => x.id === skn)) plan.params.skenario = skn;
      if (kv.has('tersus_terbit')) plan.params.tersus_terbit = excelDay(kv.get('tersus_terbit')) || null;
      if (kv.has('iup_sk')) plan.params.iup_sk = kv.get('iup_sk') ? String(kv.get('iup_sk')).slice(0, 80) : null;
      ['iup_terbit', 'iup_akhir'].forEach((k) => { if (kv.has(k)) plan.params[k] = excelDay(kv.get(k)) || null; });
      if (kv.has('iup_perp')) { const n = Number(kv.get('iup_perp')); plan.params.iup_perp = [0, 1, 2].includes(n) ? String(n) : null; }
      if (kv.has('iup_warn')) { const n = Number(String(kv.get('iup_warn') == null ? '' : kv.get('iup_warn')).replace(',', '.')); plan.params.iup_warn = n > 0 && n <= 10 ? n : null; }
      const ops = known(rows('kondisi').map((o) => o.id));
      const kond = prof0.filter((r) => /^kondisi:/.test(r.Kunci || '')).map((r) => r.Nilai).filter((v) => ops.has(v));
      if (kond.length) plan.params.kondisi = kond;
    }
    const takeMap = (sheet, key, idCol, valCol, ids, conv, label) => {
      const rs = sheetRows(book.get(sheet)); if (!book.has(sheet)) return;
      if (rs.length && !(valCol in rs[0])) return;
      found++;
      const mp = new Map(); let skip = 0;
      rs.forEach((r) => {
        const id = r[idCol]; if (!id) return;
        if (ids && !ids.has(id)) { skip++; return; }
        const v = conv(r[valCol], r); if (v === undefined) { skip++; return; }
        if (v !== null) mp.set(id, v);
      });
      plan.maps[key] = mp;
      if (skip) notes.push(`${label}: ${skip} baris dilewati karena ID atau isinya tidak dikenali.`);
    };
    const izinIds = known(rows('izin').map((r) => r.id));
    takeMap('Status izin', 'status', 'ID', 'Status', izinIds, (v) => (!v ? null : STATUSES.includes(normSt(v)) ? normSt(v) : undefined), 'Status izin');
    takeMap('Status izin', 'pic', 'ID', 'PIC', izinIds, (v) => (v ? String(v).slice(0, 80) : null), 'PIC');
    takeMap('Status izin', 'tgt', 'ID', 'Target', izinIds, (v) => (!v ? null : excelDay(v) || undefined), 'Target');
    takeMap('Status izin', 'dur', 'ID', 'Durasi diubah', izinIds, (v) => { if (v === '' || v == null) return null; const n = Math.round(Number(String(v).replace(',', '.'))); return Number.isFinite(n) && n >= 0 && n <= 999 ? n : undefined; }, 'Durasi');
    if (book.has('Dokumen izin')) {
      found++;
      const mp = new Map(); let skip = 0;
      sheetRows(book.get('Dokumen izin')).forEach((r) => {
        const no = Number(r.No); if (!izinIds.has(r.ID) || !(no >= 1)) { if (r.ID) skip++; return; }
        if (yes(r.Ada)) mp.set(`${r.ID}:${no - 1}`, true);
      });
      plan.maps.docs = mp; if (skip) notes.push(`Dokumen izin: ${skip} baris dilewati.`);
    }
    takeMap('Dokumen RKAB', 'rkdoc', 'ID', 'Siap', known(rows('dokumen_rkab').map((d) => d.id)), (v) => (yes(v) ? true : null), 'Dokumen RKAB');
    takeMap('Permen 17', 'p17', 'ID', 'Penilaian', known(rows('permen17').map((d) => d.id)), (v) => (!v || v === 'Belum dinilai' ? null : P17_ST.includes(v) ? v : undefined), 'Permen 17');
    takeMap('Pelabuhan', 'port', 'ID', 'Status', known(rows('dokumen_pelabuhan').map((d) => d.id)), (v) => (!v || v === 'Belum' ? null : PORT_ORDER.includes(v) ? v : undefined), 'Pelabuhan');
    takeMap('Laporan berkala', 'lap', 'Kunci', 'Siap', null, (v) => (yes(v) ? true : null), 'Laporan berkala');
    if (book.has('Simulasi jaminan')) {
      found++;
      const mp = new Map();
      sheetRows(book.get('Simulasi jaminan')).forEach((r) => { if (REK_KEYS.includes(r.Kunci)) mp.set(r.Kunci, String(r.Isian == null ? '' : r.Isian)); });
      if (mp.has('zone') && !['darat', 'laut'].includes(mp.get('zone'))) { mp.delete('zone'); notes.push('Simulasi: wilayah harus "darat" atau "laut".'); }
      if (mp.has('method') && !['akhir', 'tahunan'].includes(mp.get('method'))) { mp.delete('method'); notes.push('Simulasi: metode harus "akhir" atau "tahunan".'); }
      if (mp.has('prov') && !rows('sbr').some((s) => s.provinsi === mp.get('prov'))) { mp.delete('prov'); notes.push('Simulasi: provinsi tidak dikenal, dilewati.'); }
      if (mp.has('start') && !/^20(2[6-9]|3[01])$/.test(mp.get('start'))) { mp.delete('start'); notes.push('Simulasi: tahun pertama harus 2026–2031.'); }
      plan.maps.rek = mp;
    }
    if (book.has('Perpanjangan')) {
      found++;
      const mp = new Map();
      sheetRows(book.get('Perpanjangan')).forEach((r) => {
        if (!PP_KEYS.includes(r.Kunci) || r.Nilai == null || r.Nilai === '') return;
        let v = String(r.Nilai);
        if (['tgl_ajuan', 'tgl_sk', 'mulai'].includes(r.Kunci)) v = excelDay(r.Nilai) || '';
        if (r.Kunci === 'status' && !PP_STATUS.includes(v)) { notes.push('Perpanjangan: status permohonan tidak dikenal, dilewati.'); return; }
        if (r.Kunci === 'amdal' && !PP_AMDAL.includes(v)) return;
        if (['K2', 'K8'].includes(r.Kunci) && !PP_MANUAL.includes(v)) return;
        if (v) mp.set(r.Kunci, v);
      });
      plan.maps.perp = mp;
    }
    const ppIds = known(ppInfo('dokumen').map((d) => d.id));
    takeMap('Dokumen perpanjangan', 'pdoc', 'ID', 'Status', ppIds, (v) => (!v || normSt(v) === 'Belum dicek' ? null : STATUSES.includes(normSt(v)) ? normSt(v) : undefined), 'Dokumen perpanjangan');
    takeMap('Dokumen perpanjangan', 'ppic', 'ID', 'PIC', ppIds, (v) => (v ? String(v).slice(0, 80) : null), 'PIC perpanjangan');
    takeMap('Dokumen perpanjangan', 'ptgt', 'ID', 'Target', ppIds, (v) => (!v ? null : excelDay(v) || undefined), 'Target perpanjangan');
    takeMap('Dokumen perpanjangan', 'pdur', 'ID', 'Estimasi hari', ppIds, (v, r) => { if (v === '' || v == null) return null; const n = Math.round(Number(v)); const d = ppInfo('dokumen').find((x) => x.id === r.ID); return Number.isFinite(n) && n >= 0 && n <= 720 ? (d && n === d.durasi ? null : n) : undefined; }, 'Estimasi perpanjangan');
    if (!found) throw new Error('Tidak ada sheet yang dikenali. Pakai file hasil "Ekspor Excel" dari dashboard ini.');
    return { plan, notes };
  };
  const applyImport = (plan) => {
    Object.entries(plan.maps).forEach(([k, mp]) => { const target = state[k]; target.clear(); mp.forEach((v, id) => target.set(id, v)); });
    if (Object.keys(plan.params).length) dash.setParams(plan.params);
    if (plan.maps.rek && typeof rekSync === 'function' && $('#rek-prov') && $('#rek-prov').options.length) rekSync(true);
    renderAll();
  };

  /* --- Word: laporan --- */
  const W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  const wRun = (t, o = {}) => `<w:r>${o.b || o.i || o.color || o.sz ? `<w:rPr>${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}${o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${xe(t)}</w:t></w:r>`;
  const wP = (runs, o = {}) => `<w:p>${o.style || o.align || o.keep || o.after != null ? `<w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ''}${o.keep ? '<w:keepNext/>' : ''}${o.after != null ? `<w:spacing w:after="${o.after}"/>` : ''}${o.align ? `<w:jc w:val="${o.align}"/>` : ''}</w:pPr>` : ''}${(Array.isArray(runs) ? runs : [runs]).map((r) => (typeof r === 'string' ? wRun(r) : wRun(r.t, r))).join('')}</w:p>`;
  const wH = (t, lvl) => wP(t, { style: `Heading${lvl}` });
  const wBullet = (t) => wP([{ t: '•  ' }, ...(Array.isArray(t) ? t : [t])], { style: 'ListBullet' });
  const wTable = (head, body, widths, opt = {}) => {
    const tw = widths.reduce((a, b) => a + b, 0);
    const cell = (v, w, hdr, fill) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${hdr ? '<w:shd w:val="clear" w:color="auto" w:fill="DCE6F2"/>' : fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}</w:tcPr>${String(v == null ? '' : v).split('\n').map((line) => `<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>${wRun(line, { b: hdr, sz: 18 })}</w:p>`).join('')}</w:tc>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="${tw}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="C5CCD6"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
      + `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${head.map((h, i) => cell(h, widths[i], true)).join('')}</w:tr>`
      + body.map((row) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${row.map((v, i) => cell(v, widths[i], false, opt.fill && opt.fill(row, i))).join('')}</w:tr>`).join('') + '</w:tbl>' + wP('', { after: 60 });
  };
  const wImage = (rid, cx, cy) => `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Gantt chart" descr="Gantt chart jadwal perizinan"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="gantt.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  const SECT_PORTRAIT = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
  const SECT_LANDSCAPE = '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
  const W_STYLES = `${XHDR}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="80"/></w:pPr><w:rPr><w:b/><w:color w:val="1F2430"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:color w:val="5E6573"/><w:sz w:val="22"/></w:rPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="2F3A8F"/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1F2430"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:ind w:left="360" w:hanging="220"/></w:pPr></w:style>'
    + '<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:rPr><w:i/><w:color w:val="5E6573"/><w:sz w:val="18"/></w:rPr></w:style>'
    + '</w:styles>';
  const ganttList = (sc) => Array.from(sc.res.values()).filter((o) => !o.done).sort((a, b) => a.start - b.start || a.end - b.end || String(a.r.id).localeCompare(String(b.r.id)));
  const fmtDL = (t, lang) => { if ((lang || LANG) !== 'en') return fmtD(t); const d = new Date(t); return `${d.getUTCDate()} ${M_ENS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const fmtDLong = (t, lang) => { const d = new Date(t); return `${d.getUTCDate()} ${((lang || LANG) === 'en' ? M_EN : M_ID)[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const dateTr = (s, lang) => ((lang || LANG) === 'en' ? String(s).replace(TOK_RE, (all, n, m) => (m ? enMonth(m) : all)) : s);
  // Gantt chart sebagai gambar PNG (kanvas); null bila browser tidak mendukung kanvas
  const ganttPng = async (sc, lang = 'id', opt = {}) => {
    let list = ganttList(sc);
    if (opt.critOnly) list = list.filter((o) => sc.crit.has(o.r.id) || ['Belum ada', 'Kedaluwarsa', 'Diajukan', 'Disiapkan'].includes(stOf(o.r)));
    if (!list.length) return null;
    let cv, ctx;
    try { cv = document.createElement('canvas'); ctx = cv.getContext && cv.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx || typeof cv.toBlob !== 'function') return null;
    const W = 1400, LBL = 430, TOP = 64, RH = 30, BOT = 70, S = 2;
    const GC = ['#3B82C4', '#2E9D62', '#E8A23A', '#7C6FE0', '#D9534F', '#1BA39C', '#8C6D46'];
    const MS = lang === 'en' ? M_ENS : BLN;
    const H = TOP + list.length * RH + BOT;
    cv.width = W * S; cv.height = H * S; ctx.scale(S, S);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    const today = todayUTC();
    const t0 = Math.min(sc.t0, ...list.map((o) => (o.wait ? o.wait.from : o.start)));
    const t1 = Math.max(sc.ready, ...list.map((o) => o.end)) + 20 * DAY;
    const X = (t) => LBL + ((t - t0) / (t1 - t0)) * (W - LBL - 24);
    const font = (px, w) => `${w || 400} ${px}px Calibri, "Segoe UI", Arial, sans-serif`;
    const months = []; let d = new Date(t0); let mt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    while (mt <= t1) { months.push(mt); d = new Date(mt); mt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); }
    const step = Math.max(1, Math.ceil(months.length / 16));
    ctx.textBaseline = 'middle';
    months.forEach((m0, i) => {
      const x = X(Math.max(m0, t0));
      ctx.strokeStyle = new Date(m0).getUTCMonth() === 0 ? '#9AA3B2' : '#E3E7ED'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, TOP - 8); ctx.lineTo(x, TOP + list.length * RH); ctx.stroke();
      if (i % step === 0) {
        const dd = new Date(m0);
        ctx.fillStyle = '#3F4554'; ctx.font = font(14, dd.getUTCMonth() === 0 ? 700 : 400);
        const ml = `${MS[dd.getUTCMonth()]} ${String(dd.getUTCFullYear()).slice(2)}`;
        if (x + 4 + ctx.measureText(ml).width < W - 4) ctx.fillText(ml, x + 4, TOP - 22);
      }
    });
    const crit = sc.crit;
    list.forEach((o, i) => {
      const y = TOP + i * RH;
      if (i % 2 === 0) { ctx.fillStyle = '#F5F7FA'; ctx.fillRect(0, y, W, RH); }
      ctx.fillStyle = '#1F2430'; ctx.font = font(16, crit.has(o.r.id) ? 700 : 400);
      const full = `${o.r.id}  ${tr(o.r.singkat || o.r.nama, lang)}`; let lbl = full;
      while (ctx.measureText(lbl).width > LBL - 24 && lbl.length > 4) lbl = lbl.slice(0, -2);
      if (lbl !== full) lbl = lbl.replace(/\s+\S?$/, '') + '…';
      ctx.fillText(lbl, 12, y + RH / 2);
      if (o.wait) { ctx.fillStyle = '#E9ECF1'; ctx.fillRect(X(o.wait.from), y + 9, Math.max(2, X(o.wait.to) - X(o.wait.from)), RH - 18); }
      const x0 = X(o.start), x1 = Math.max(x0 + 3, X(o.end));
      ctx.fillStyle = crit.has(o.r.id) ? '#1F2A44' : GC[faseIdx(o.r.fase) % GC.length];
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y + 6, x1 - x0, RH - 12, 4); else ctx.rect(x0, y + 6, x1 - x0, RH - 12); ctx.fill();
      if (crit.has(o.r.id)) { ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 2.5; ctx.stroke(); }
      ctx.fillStyle = '#3F4554'; ctx.font = font(14);
      const dl = fmtDL(o.end, lang);
      if (x1 + 8 + ctx.measureText(dl).width < W - 4) ctx.fillText(dl, x1 + 8, y + RH / 2);
    });
    const yb = TOP + list.length * RH;
    const vline = (t, color, label, dash0) => {
      const x = X(t); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash(dash0 ? [6, 5] : []);
      ctx.beginPath(); ctx.moveTo(x, TOP - 8); ctx.lineTo(x, yb + 6); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = color; ctx.font = font(15, 700);
      const w = ctx.measureText(label).width; ctx.fillText(label, Math.min(W - w - 6, Math.max(LBL + 4, x - w / 2)), yb + 20);
    };
    if (today >= t0 && today <= t1) vline(today, '#E5484D', L('Hari ini', 'Today', lang), true);
    vline(sc.ready, '#1F2430', `${L('Siap', 'Ready', lang)} ${fmtDL(sc.ready, lang)}`);
    ctx.font = font(15); ctx.fillStyle = '#3F4554';
    const lg = yb + 48; ctx.fillStyle = '#1F2A44'; ctx.fillRect(12, lg - 7, 26, 14); ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 2.5; ctx.strokeRect(12, lg - 7, 26, 14);
    ctx.fillStyle = '#3F4554'; ctx.fillText(L('Jalur kritis (menentukan tanggal siap)', 'Critical path (sets the ready date)', lang), 46, lg);
    ctx.fillStyle = '#E9ECF1'; ctx.fillRect(390, lg - 7, 26, 14); ctx.fillStyle = '#3F4554'; ctx.fillText(L('Menunggu jendela pengajuan RKAB', 'Waiting for the RKAB submission window', lang), 424, lg);
    ctx.fillText(L('Batang berwarna lain = izin paralel, warna per fase', 'Other colours = parallel permits, coloured by phase', lang), 740, lg);
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), w: W, h: H };
  };

  /* --- laporan manajemen (Word), dwibahasa --- */
  const TONE = { n: ['F2F4F7', '3D4452'], a: ['FFF4E0', '9A5B00'], r: ['FCE8E6', 'B42318'], b: ['E6EEF8', '2F6DB5'], g: ['E6F4EA', '1E7B3C'], k: ['1F2A44', 'FFFFFF'] };
  const ST_TONE = { Lengkap: 'g', Diajukan: 'b', Disiapkan: 'a', 'Belum ada': 'r', Kedaluwarsa: 'r', 'Belum dicek': 'n', 'Tidak berlaku': 'n' };
  const ST_FILL = { Lengkap: '2E9D62', Diajukan: '2F6DB5', Disiapkan: 'D9A23A', 'Belum ada': 'C0392B', Kedaluwarsa: '8E2A20', 'Belum dicek': '98A2B3', 'Tidak berlaku': 'D0D5DD' };
  // sel tabel bebas: paras = array <w:p>; o.fill, o.span, o.vAlign, o.border
  const wCell = (w, paras, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.span ? `<w:gridSpan w:val="${o.span}"/>` : ''}${o.noBorder ? '<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders>' : ''}${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ''}<w:tcMar><w:top w:w="${o.pad || 60}" w:type="dxa"/><w:bottom w:w="${o.pad || 60}" w:type="dxa"/></w:tcMar>${o.vAlign ? `<w:vAlign w:val="${o.vAlign}"/>` : ''}</w:tcPr>${(paras && paras.length ? paras : [wP('')]).join('')}</w:tc>`;
  const wGrid = (widths, rowsX, o = {}) => {
    const tw = widths.reduce((a, b) => a + b, 0);
    const bd = o.borders === false ? ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="${o.gap ? 'single' : 'nil'}" w:sz="${o.gap || 0}" w:space="0" w:color="FFFFFF"/>`).join('') : ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="C5CCD6"/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${tw}" w:type="dxa"/><w:tblBorders>${bd}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
      + rowsX.map((row) => `<w:tr><w:trPr><w:cantSplit/>${row.h ? `<w:trHeight w:val="${row.h}"/>` : ''}</w:trPr>${row.cells.map((c, i) => wCell(c.w || widths[i], c.p, c)).join('')}</w:tr>`).join('') + '</w:tbl>' + wP('', { after: o.after != null ? o.after : 80 });
  };
  const pp = (runs, o = {}) => `<w:p><w:pPr><w:spacing w:before="${o.before || 0}" w:after="${o.after != null ? o.after : 40}"/>${o.align ? `<w:jc w:val="${o.align}"/>` : ''}${o.keep ? '<w:keepNext/>' : ''}</w:pPr>${(Array.isArray(runs) ? runs : [runs]).map((r) => (typeof r === 'string' ? wRun(r, { sz: o.sz, color: o.color, b: o.b }) : wRun(r.t, { sz: o.sz, color: o.color, ...r }))).join('')}</w:p>`;
  const sectP = (sect) => `<w:p><w:pPr>${sect}</w:pPr></w:p>`;
  const sectPr = (land) => `<w:sectPr><w:footerReference w:type="default" r:id="rIdFtr"/>${land ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>'}<w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="567" w:footer="510" w:gutter="0"/></w:sectPr>`;
  const PW = 9866, LW = 14798; // lebar isi halaman potret / lanskap (dxa)
  const secHead = (no, title, sub) => [pp({ t: no, b: true, color: '2F6DB5', sz: 18 }, { before: 120, after: 0, keep: true }), wP(title, { style: 'Heading1' }), ...(sub ? [pp(sub, { color: '3D4452', after: 120 })] : [])].join('');
  const wSimple = (head, body, widths, opt = {}) => wGrid(widths, [
    { cells: head.map((h) => ({ p: [pp({ t: h, b: true }, { sz: 17 })], fill: 'DCE6F2' })) },
    ...body.map((row, ri) => ({ cells: row.map((v, i) => ({ p: (Array.isArray(v) ? v : String(v == null ? '' : v).split('\n')).map((line, li) => (typeof line === 'string' && line.startsWith('<w:p') ? line : pp(typeof line === 'string' ? [{ t: line, b: li === 0 && opt.boldFirst && i === opt.boldFirst - 1 }] : line, { sz: 17 }))), fill: opt.fill ? opt.fill(row, i, ri) : null })) })),
  ]);

  const buildReport = async (opts = {}) => {
    const lang = opts.lang === 'en' ? 'en' : 'id';
    const T = (id, en) => (lang === 'en' ? en : id);
    const TR = (s) => tr(s, lang);
    const D_ = (t) => fmtDL(t, lang);
    const stL = (s) => TR(s);
    const appendix = opts.appendix !== false;
    const project = String(opts.project || '').trim();
    const P = prof(); const m = getModel(); const sc = schedule(); const t = tahapRow(P.tahap);
    const tName = t ? TR(t.nama) : P.tahap;
    const need = m.izin.filter((r) => inProfile(r, P));
    const done = need.filter(isDone), open = need.filter((r) => !isDone(r));
    const cnt = (s) => need.filter((r) => stOf(r) === s).length;
    const today = todayUTC();
    const crit = ganttList(sc).filter((o) => sc.crit.has(o.r.id));
    const months = Math.max(1, Math.round((sc.ready - sc.t0) / (30.44 * DAY)));
    const rk = P.tahap !== 'T1' && P.tahap !== 'T7' ? rkDocStats() : null;
    const pRows = p17Rows(); const ps = p17Score(pRows);
    const pAss = pRows.filter((r) => !['Belum dinilai', 'Tidak berlaku'].includes(p17St(r)));
    const pPct = pAss.length ? pAss.reduce((s, r) => s + (p17St(r) === 'Patuh' ? 1 : p17St(r) === 'Sebagian' ? 0.5 : 0), 0) / pAss.length : 0;
    const cur = rekCalc(rekGet('method'));
    const laut = rekGet('zone') === 'laut';
    const sk = new Map();
    open.forEach((r) => sanksiOf(r).forEach((s) => { if (!sk.has(s.id)) sk.set(s.id, { s, ids: [] }); sk.get(s.id).ids.push(r.id); }));
    const skl = Array.from(sk.values()).sort((a, b) => LVL[a.s.tingkat] - LVL[b.s.tingkat] || (b.s.penjara_maks_tahun || 0) - (a.s.penjara_maks_tahun || 0));
    const pid = skl.filter((x) => Number(x.s.penjara_maks_tahun) > 0).length;
    const gates = gateItems(false).filter(({ r }) => r && inProfile(r, P) && !isDone(r));
    const modelEnd = (r) => { const o = sc.res.get(r.id); return o && !o.done ? o.end : null; };
    const tgtOf = (r) => { const v = state.tgt.get(r.id); return v ? parseDay(v) : null; };
    const picOf = (r) => String(state.pic.get(r.id) || '').trim();
    const devDays = (r) => { const a = tgtOf(r), b = modelEnd(r); return a != null && b != null ? Math.round((a - b) / DAY) : null; };
    const nm = (r) => TR(r.singkat || r.nama);
    const unchk = cnt('Belum dicek');
    const rkWarn = sc.warns.map((w) => /^(.+?) baru siap diajukan (.+?), melewati batas 30 hari sejak (.+?) terbit \((.+?)\)/.exec(w)).find(Boolean);
    const inconsistent = rk ? rk.docs.filter((d) => state.rkdoc.get(d.id) && docSources(d).some((r) => !isDone(r))) : [];
    const B = [];

    /* ---------- 01 Ringkasan eksekutif ---------- */
    B.push(pp({ t: T('LAPORAN MANAJEMEN', 'MANAGEMENT REPORT'), b: true, color: '2F6DB5', sz: 18 }, { after: 40 }));
    B.push(wP(T('Kesiapan Perizinan & Kepatuhan', 'Licensing Readiness & Compliance'), { style: 'Title' }));
    B.push(wP(`${project ? project + ' · ' : ''}${T('Tambang batubara', 'Coal mine')} · ${T('Tahap', 'Stage')} ${tName.toLowerCase()}`, { style: 'Subtitle' }));
    B.push(wGrid([3289, 3289, 3288], [{ cells: [
      [T('Tanggal laporan', 'Report date'), fmtDLong(today, lang)], [T('Mulai pengajuan', 'Submission start'), fmtDLong(sc.t0, lang)], [T('Dasar data', 'Data basis'), T('Isian dashboard per tanggal laporan', 'Dashboard entries as of the report date')],
    ].map(([a, b]) => ({ p: [pp(a, { sz: 16, color: '5E6573', after: 0 }), pp({ t: b, b: true }, { sz: 19, after: 0 })], fill: 'F5F7FA' })) }], { borders: false, gap: 12 }));
    const outlook = open.length
      ? [pp(T(`Perkiraan indikatif: ${t ? t.siap : 'siap'}`, `Indicative estimate: ${t ? TR(t.siap) : 'ready'}`), { sz: 18, color: 'B9C7E3', after: 0 }), pp({ t: fmtDLong(sc.ready, lang), b: true }, { sz: 44, color: 'FFFFFF', after: 40 }),
        pp(T('Dari jadwal layanan pemerintah sejak dokumen lengkap; belum termasuk waktu penyusunan dokumen oleh perusahaan.', 'From government service times once documents are complete; excludes the company\'s own preparation time.'), { sz: 16, color: 'DCE3EE', after: 0 })]
      : [pp({ t: T('Semua izin dalam profil bertanda lengkap', 'All permits in the profile are marked complete'), b: true }, { sz: 28, color: 'FFFFFF' })];
    B.push(wGrid([6600, 3266], [{ cells: [
      { p: outlook, fill: '1F2A44', pad: 160 },
      { p: [pp({ t: `±${months} ${T('bulan', 'months')}`, b: true }, { sz: 30, color: '1F2A44', after: 0 }), pp(T('dari mulai pengajuan', 'from submission start'), { sz: 16, color: '5E6573', after: 120 }),
        pp({ t: `${crit.length} ${T('izin', 'permits')}`, b: true }, { sz: 30, color: '1F2A44', after: 0 }), pp(T('di jalur kritis', 'on the critical path'), { sz: 16, color: '5E6573', after: 0 })], fill: 'E6EEF8', pad: 160 },
    ] }], { borders: false, gap: 12 }));
    const kpi = (v, l, s, tone) => ({ p: [pp({ t: v, b: true }, { sz: 34, color: TONE[tone][1], after: 0 }), pp({ t: l, b: true }, { sz: 18, after: 20 }), pp(s, { sz: 15, color: '3D4452', after: 0 })], fill: TONE[tone][0], pad: 120 });
    const stSum = STATUSES.filter((s) => !['Lengkap', 'Tidak berlaku'].includes(s) && cnt(s)).map((s) => `${cnt(s)} ${stL(s).toLowerCase()}`).join(' · ');
    const kp = [
      kpi(`${done.length} / ${need.length}`, T('Izin & dokumen lengkap', 'Permits & documents complete'), stSum || T('Tidak ada yang tersisa', 'Nothing outstanding'), done.length === need.length ? 'g' : 'n'),
      rk ? kpi(`${rk.ready} / ${rk.total}`, T('Dokumen RKAB siap', 'RKAB documents ready'), T(`${rk.blocked} masih menunggu izin sumbernya`, `${rk.blocked} still wait on their source permits`), rk.ready === rk.total ? 'g' : 'a') : kpi('–', T('Dokumen RKAB', 'RKAB documents'), T('Tidak berlaku untuk tahap ini', 'Not applicable at this stage'), 'n'),
      kpi(`${ps.nilai} / ${ps.n}`, T('Ketentuan Permen 17 dinilai', 'Permen 17 provisions assessed'), ps.nilai ? T(`Cakupan ${Math.round((ps.nilai / Math.max(1, ps.n)) * 100)}%. Skor ${Math.round(pPct * 100)}% dari yang sudah dinilai`, `Coverage ${Math.round((ps.nilai / Math.max(1, ps.n)) * 100)}%. Score ${Math.round(pPct * 100)}% of those assessed`) : T('Belum ada yang dinilai', 'None assessed yet'), 'b'),
      kpi(String(skl.length), T('Potensi konsekuensi hukum', 'Potential legal consequences'), T(`${pid} berancaman pidana; keterjadiannya belum dinilai`, `${pid} carry criminal penalties; likelihood not yet assessed`), skl.length ? 'r' : 'g'),
      cur.ha ? kpi(TR(rpJuta(cur.tot)).replace(' miliar', ' M'), T('Simulasi jaminan reklamasi', 'Reclamation bond simulation'), T(`${rf1(cur.ha).replace(/,0$/, '')} ha ${laut ? 'area kerja' : 'bukaan'}, ${cur.yrs[0]}–${cur.end}, ${laut ? 'wilayah laut' : 'SBR ' + rekGet('prov')}`, `${enNum(rf1(cur.ha).replace(/,0$/, ''))} ha ${laut ? 'work area' : 'disturbance'}, ${cur.yrs[0]}–${cur.end}, ${laut ? 'sea area' : 'SBR ' + rekGet('prov')}`), 'n')
        : kpi('–', T('Simulasi jaminan reklamasi', 'Reclamation bond simulation'), T('Isi menu Reklamasi untuk menghitung', 'Fill in the Reclamation menu to calculate'), 'n'),
      kpi(String(gates.length), T('Gerbang operasi belum terbuka', 'Operating gates not yet open'), gates.map(({ r }) => nm(r)).join(' · ') || T('Semua gerbang terbuka', 'All gates open'), gates.length ? 'a' : 'g'),
    ];
    B.push(wGrid([3289, 3289, 3288], [{ cells: kp.slice(0, 3) }, { cells: kp.slice(3) }], { borders: false, gap: 12 }));
    // perhatian manajemen
    const att = [];
    const critOpen = crit.filter((o) => ['Belum ada', 'Kedaluwarsa', 'Belum dicek'].includes(stOf(o.r)));
    const firstBad = crit.find((o) => ['Belum ada', 'Kedaluwarsa'].includes(stOf(o.r)));
    if (firstBad) att.push([T(`${nm(firstBad.r)} ${stL(stOf(firstBad.r)).toLowerCase()} dan berada di jalur kritis.`, `${nm(firstBad.r)} is ${stL(stOf(firstBad.r)).toLowerCase()} and on the critical path.`),
      T(`Rangkaian ${crit.slice(0, 3).map((o) => nm(o.r)).join(' → ')} menentukan tanggal siap; setiap hari keterlambatan di sini menggeser ${D_(sc.ready)} sama banyak.`, `The sequence ${crit.slice(0, 3).map((o) => nm(o.r)).join(' → ')} sets the ready date; every day of delay here moves ${D_(sc.ready)} by the same amount.`)]);
    if (rkWarn) att.push([T(`${rkWarn[1]} berisiko melewati batas 30 hari setelah ${rkWarn[3]} terbit.`, `${TR(rkWarn[1])} risks missing the 30-day limit after the ${TR(rkWarn[3])} is issued.`),
      T(`Pengajuan baru siap ${rkWarn[2]}, sedangkan batasnya ${rkWarn[4]} (Permen 17/2025 Pasal 4).`, `Submission is only ready on ${dateTr(rkWarn[2], lang)}, while the limit is ${dateTr(rkWarn[4], lang)} (Permen 17/2025 Article 4).`)]);
    const PW = allOk('perpanjangan_info') ? ppWin() : null;
    const ppDocs = PW ? ppInfo('dokumen') : []; const ppDone = ppDocs.filter((d) => ppDocDone(d.id)).length;
    if (PW && (['warn', 'red'].includes(PW.lvl) || ['Diajukan', 'Ditolak'].includes(PW.st))) att.push([
      T(`IUP OP berakhir ${fmtDL(PW.akhir, lang)}; ${PW.st === 'Belum diajukan' ? `batas pengajuan perpanjangan ${fmtDL(PW.batas, lang)}.` : `permohonan perpanjangan ${PW.st.toLowerCase()}.`}`, `The IUP OP expires on ${fmtDL(PW.akhir, lang)}; ${PW.st === 'Belum diajukan' ? `the extension application deadline is ${fmtDL(PW.batas, lang)}.` : `the extension application is ${TR(PW.st).toLowerCase()}.`}`),
      T(`Sisa umur ${ymTxt(PW.leftM)}. Dokumen permohonan ${ppDone}/${ppDocs.length} lengkap${PW.st === 'Belum diajukan' ? `; target internal ${fmtDL(PW.target, lang)}` : ''} (PP 96/2021 Pasal 59).`, `${PW.leftM} months remaining. Application documents ${ppDone}/${ppDocs.length} complete${PW.st === 'Belum diajukan' ? `; internal target ${fmtDL(PW.target, lang)}` : ''} (PP 96/2021 Article 59).`)]);
    if (unchk) att.push([T(`${unchk} dari ${need.length} izin belum diverifikasi.`, `${unchk} of ${need.length} permits are not yet verified.`), T('Status "belum dicek" belum berarti dokumennya tidak ada; angka kekurangan akan berubah setelah verifikasi.', '"Not yet verified" does not mean the document is missing; the gap figures will change after verification.')]);
    const exp = need.filter((r) => stOf(r) === 'Kedaluwarsa');
    if (exp.length) att.push([T(`${exp.length} izin kedaluwarsa.`, `${exp.length} permits have expired.`), T(`${exp.map(nm).join(', ')} perlu diperpanjang sebelum kegiatan terkait berlanjut.`, `${exp.map(nm).join(', ')} must be renewed before related activities continue.`)]);
    const lateCrit = crit.map((o) => ({ r: o.r, d: devDays(o.r) })).filter((x) => x.d > 0);
    if (lateCrit.length) att.push([T('Target PIC lebih lambat dari jadwal model di jalur kritis.', 'Owner targets are later than the model schedule on the critical path.'), lateCrit.map((x) => T(`${nm(x.r)} +${x.d} hari`, `${nm(x.r)} +${x.d} days`)).join(' · ')]);
    if (inconsistent.length) att.push([T('Isian dokumen RKAB tidak konsisten.', 'RKAB document entries are inconsistent.'), T(`${inconsistent.length} dokumen ditandai siap padahal izin sumbernya belum lengkap.`, `${inconsistent.length} documents are marked ready although their source permits are not complete.`)]);
    B.push(wP(T('Perhatian manajemen', 'Management attention'), { style: 'Heading2' }));
    if (att.length) B.push(wGrid([600, 9266], att.slice(0, 4).map(([a, b], i) => ({ cells: [{ p: [pp({ t: String(i + 1).padStart(2, '0'), b: true }, { color: 'B42318', sz: 20 })] }, { p: [pp([{ t: a + ' ', b: true }, b], { sz: 19 })] }] })), { borders: false }));
    else B.push(pp({ t: T('Tidak ada isu yang memerlukan perhatian khusus.', 'No issues need special attention.'), i: true }));
    // keputusan
    const dec = [];
    if (PW && PW.st === 'Belum diajukan' && ['warn', 'red'].includes(PW.lvl)) dec.push(T(`Menetapkan PIC dan anggaran penyiapan permohonan perpanjangan IUP OP agar diajukan sebelum ${fmtDL(PW.target, lang)}.`, `Assign an owner and budget to prepare the IUP OP extension application so it is filed before ${fmtDL(PW.target, lang)}.`));
    if (rkWarn) dec.push(T(`Menyetujui penyusunan rencana reklamasi paralel dengan permohonan ${rkWarn[3]} agar ${rkWarn[1]} tidak terlambat.`, `Approve preparing the reclamation plan in parallel with the ${TR(rkWarn[3])} application so the ${TR(rkWarn[1])} is not late.`));
    if (unchk) dec.push(T(`Menetapkan penanggung jawab dan tenggat verifikasi ${unchk} izin yang belum dicek.`, `Assign an owner and a deadline to verify the ${unchk} unverified permits.`));
    if (lateCrit.length) dec.push(T(`Menyetujui prioritas dan sumber daya tambahan untuk ${lateCrit.map((x) => nm(x.r)).join(', ')} agar target kembali sesuai jadwal model.`, `Approve priority and extra resources for ${lateCrit.map((x) => nm(x.r)).join(', ')} to bring targets back in line with the model schedule.`));
    const noPic = open.filter((r) => !picOf(r) && stOf(r) !== 'Belum dicek');
    if (noPic.length) dec.push(T(`Menetapkan PIC untuk ${noPic.length} izin terbuka yang belum memiliki penanggung jawab.`, `Assign owners to the ${noPic.length} open permits that have none.`));
    if (cur.ha) dec.push(T(`Mengalokasikan anggaran jaminan reklamasi ${rpJuta(cur.tot)} untuk periode ${cur.yrs[0]}–${cur.end}.`, `Allocate a reclamation bond budget of ${TR(rpJuta(cur.tot))} for ${cur.yrs[0]}–${cur.end}.`));
    if (dec.length) {
      B.push(wGrid([PW], [{ cells: [{ p: [pp({ t: T('Keputusan yang diminta', 'Decisions requested'), b: true }, { sz: 20, color: '1F2A44', after: 60 }), ...dec.slice(0, 4).map((d, i) => pp(`${i + 1}. ${d}`, { sz: 19, after: 40 }))], fill: 'FFF4E0', pad: 140 }] }], { borders: false }));
    }
    B.push(pp({ t: T('Angka menggambarkan isian dashboard pada tanggal laporan. Konsekuensi hukum adalah potensi menurut regulasi, bukan temuan pelanggaran; status perlu diverifikasi sebelum dibaca sebagai kekurangan.', 'Figures reflect the dashboard entries on the report date. Legal consequences are potential exposures under the regulations, not findings of breach; statuses need verification before being read as gaps.'), i: true }, { sz: 16, color: '5E6573' }));
    B.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');

    /* ---------- 02 Kesiapan perizinan ---------- */
    const parts = STATUSES.filter((s) => cnt(s)).map((s) => [s, cnt(s)]);
    B.push(secHead('02', T('Kesiapan perizinan', 'Licensing readiness'),
      T(`${need.length} izin dan dokumen berlaku untuk tahap ${tName.toLowerCase()} (wajib ${need.filter((r) => r.sifat === 'Wajib').length}, kondisional ${need.filter((r) => r.sifat === 'Kondisional').length}). ${parts.map(([s, n]) => `${stL(s)} ${n}`).join(', ')}.`,
        `${need.length} permits and documents apply to the ${tName.toLowerCase()} stage (${need.filter((r) => r.sifat === 'Wajib').length} mandatory, ${need.filter((r) => r.sifat === 'Kondisional').length} conditional). ${parts.map(([s, n]) => `${stL(s)} ${n}`).join(', ')}.`)));
    if (parts.length) {
      let ws = parts.map(([, n]) => Math.max(500, Math.round((n / need.length) * PW))); const k = PW / ws.reduce((a, b) => a + b, 0); ws = ws.map((w) => Math.round(w * k)); ws[ws.length - 1] += PW - ws.reduce((a, b) => a + b, 0);
      B.push(wGrid(ws, [{ h: 420, cells: parts.map(([s, n]) => ({ p: [pp({ t: String(n), b: true }, { sz: 18, color: ['Tidak berlaku', 'Belum dicek'].includes(s) ? '1F2430' : 'FFFFFF', align: 'center', after: 0 })], fill: ST_FILL[s], vAlign: 'center' })) }], { borders: false, gap: 8, after: 20 }));
      B.push(pp(parts.map(([s]) => [{ t: '■ ', color: ST_FILL[s] }, { t: `${stL(s)}    ` }]).flat(), { sz: 16, color: '3D4452', after: 120 }));
    }
    const fases = Array.from(new Set(need.map((r) => r.fase))).sort();
    B.push(wSimple([T('Fase', 'Phase'), T('Item', 'Items'), T('Lengkap', 'Complete'), T('Diajukan / disiapkan', 'Submitted / in prep.'), T('Belum ada / kedaluwarsa', 'Missing / expired'), T('Belum dicek', 'Not verified'), T('Tidak berlaku', 'N/A')],
      fases.map((f) => { const g = need.filter((r) => r.fase === f); const c = (ss) => g.filter((r) => ss.includes(stOf(r))).length || '–'; return [`${f} ${TR(g[0].fase_nama || '')}`, g.length, c(['Lengkap']), c(['Diajukan', 'Disiapkan']), c(['Belum ada', 'Kedaluwarsa']), c(['Belum dicek']), c(['Tidak berlaku'])]; }),
      [3166, 900, 1100, 1300, 1300, 1100, 1000], { fill: (row, i) => (i === 4 && row[4] !== '–' ? 'FCE8E6' : i === 2 && row[2] !== '–' ? 'E6F4EA' : null) }));
    const colList = (title, tone, list, sub) => ({ p: [pp({ t: title, b: true }, { sz: 18, color: TONE[tone][1], after: 60 }), ...(list.length ? list.slice(0, 7).map((r) => pp([{ t: `${r.id} ${nm(r)}${sc.crit.has(r.id) ? ' · ' + T('jalur kritis', 'critical path') : ''}`, b: true }], { sz: 16, after: 0 }) + pp(sub(r), { sz: 15, color: '3D4452', after: 60 })) : [pp({ t: '–', i: true }, { sz: 16 })]), ...(list.length > 7 ? [pp({ t: T(`+${list.length - 7} lainnya (Lampiran A)`, `+${list.length - 7} more (Appendix A)`), i: true }, { sz: 15, color: '5E6573' })] : [])], fill: TONE[tone][0], pad: 120 });
    const tgtTxt = (r) => { const v = tgtOf(r); return v != null ? T(`target PIC ${D_(v)}`, `owner target ${D_(v)}`) : T('target PIC belum diisi', 'no owner target yet'); };
    const fu = need.filter((r) => ['Belum ada', 'Kedaluwarsa'].includes(stOf(r)));
    const ip = need.filter((r) => ['Diajukan', 'Disiapkan'].includes(stOf(r)));
    const ok = need.filter((r) => stOf(r) === 'Lengkap');
    B.push(wGrid([3289, 3289, 3288], [{ cells: [
      colList(T('Perlu tindak lanjut', 'Needs follow-up'), 'r', fu, (r) => `${stL(stOf(r))} · ${tgtTxt(r)}`),
      colList(T('Diajukan / disiapkan', 'Submitted / in preparation'), 'a', ip, (r) => { const e = modelEnd(r); return `${stL(stOf(r))} · ${e ? T(`perkiraan selesai ${D_(e)}`, `expected ${D_(e)}`) : tgtTxt(r)}`; }),
      colList(T('Lengkap', 'Complete'), 'g', ok, (r) => r.instansi),
    ] }], { borders: false, gap: 12 }));
    const notes = [];
    if (unchk) notes.push([T('Belum dicek tidak sama dengan belum ada', 'Not verified is not the same as missing'), T(`${unchk} item belum diverifikasi terhadap dokumen fisiknya. Sebagian mungkin sudah dimiliki. Verifikasi lebih dulu sebelum angka ini dipakai sebagai daftar kekurangan.`, `${unchk} items have not been checked against the physical documents. Some may already be held. Verify first before using these figures as a gap list.`)]);
    if (inconsistent.length) notes.push([T('Konsistensi data', 'Data consistency'), T(`${inconsistent.length} dokumen RKAB (${inconsistent.map((d) => d.id).join(', ')}) ditandai siap padahal izin sumbernya (${Array.from(new Set(inconsistent.flatMap((d) => docSources(d).filter((r) => !isDone(r)).map((r) => r.id)))).join(', ')}) belum lengkap. Periksa ulang isian tersebut.`, `${inconsistent.length} RKAB documents (${inconsistent.map((d) => d.id).join(', ')}) are marked ready although their source permits (${Array.from(new Set(inconsistent.flatMap((d) => docSources(d).filter((r) => !isDone(r)).map((r) => r.id)))).join(', ')}) are not complete. Please re-check these entries.`)]);
    if (notes.length) B.push(wGrid(notes.map(() => Math.floor(PW / notes.length)), [{ cells: notes.map(([a, b]) => ({ p: [pp({ t: a, b: true }, { sz: 17, after: 20 }), pp(b, { sz: 16, color: '3D4452' })], fill: 'F5F7FA', pad: 120 })) }], { borders: false, gap: 12 }));

    /* ---------- 03 Jalur kritis (lanskap) ---------- */
    B.push(sectP(sectPr(false)));
    B.push(secHead('03', T('Jalur kritis & roadmap perizinan', 'Critical path & licensing roadmap'),
      open.length ? T(`${crit.length} izin berurutan menentukan tanggal siap ${D_(sc.ready)}. Batang biru tua bergaris merah = jalur kritis; batang berwarna lain = izin yang berjalan paralel.`, `${crit.length} sequential permits set the ready date of ${D_(sc.ready)}. Dark bars outlined in red = critical path; other colours = permits running in parallel.`) : T('Semua izin sudah lengkap; tidak ada jadwal yang tersisa.', 'All permits are complete; no schedule remains.')));
    if (crit.length) {
      const cw = Math.floor(LW / crit.length);
      B.push(wGrid(crit.map(() => cw), [{ cells: crit.map((o, k) => { const last = k === crit.length - 1; return { p: [pp({ t: o.r.id, b: true }, { sz: 15, color: last ? 'B9C7E3' : '2F6DB5', after: 0 }), pp({ t: nm(o.r) + (last ? ` · ${T('siap', 'ready')}` : ''), b: true }, { sz: 16, color: last ? 'FFFFFF' : '1E2430', after: 0 }), pp(D_(o.end), { sz: 15, color: last ? 'DCE3EE' : '3D4452', after: 0 })], fill: last ? '1F2A44' : 'E6EEF8', pad: 80 }; }) }], { borders: false, gap: 10 }));
    }
    const png = await ganttPng(sc, lang, { critOnly: ganttList(sc).length > 18 });
    if (png) {
      let cx = 9300000; let cy = Math.round((cx * png.h) / png.w);
      if (cy > 3300000) { cx = Math.round((cx * 3300000) / cy); cy = 3300000; }
      B.push(wImage('rIdImg1', cx, cy));
      B.push(wP(T(`Gambar 1. Jadwal ${ganttList(sc).length > 18 ? 'izin di jalur kritis dan izin yang sedang berjalan atau belum ada' : 'pengurusan izin dan dokumen yang belum lengkap'}. Jadwal lengkap ada di Lampiran D.`, `Figure 1. Schedule of ${ganttList(sc).length > 18 ? 'critical-path permits and permits in progress or missing' : 'outstanding permits and documents'}. The full schedule is in Appendix D.`), { style: 'Caption', align: 'center' }));
    }
    const n3 = [[T('Dampak keterlambatan', 'Impact of delay'), T('Keterlambatan pada izin jalur kritis menggeser tanggal siap dengan jumlah hari yang sama. Izin lain punya kelonggaran sampai menyentuh jalur kritis.', 'A delay on a critical-path permit moves the ready date by the same number of days. Other permits have slack until they reach the critical path.')]];
    if (rkWarn) n3.push([T('Risiko jadwal RKAB', 'RKAB schedule risk'), T(`${rkWarn[1]} baru siap diajukan ${rkWarn[2]}, melewati batas 30 hari setelah ${rkWarn[3]} terbit (${rkWarn[4]}). Siapkan rencana reklamasi bersama permohonan ${rkWarn[3]}.`, `${TR(rkWarn[1])} is only ready for submission on ${dateTr(rkWarn[2], lang)}, past the 30-day limit after the ${TR(rkWarn[3])} is issued (${dateTr(rkWarn[4], lang)}). Prepare the reclamation plan together with the ${TR(rkWarn[3])} application.`)]);
    const scn = skenarioRow();
    n3.push([T('Asumsi', 'Assumptions'), T(`Evaluasi RKAB skenario "${scn ? scn.label : '–'}" (${scn ? scn.hk : '–'} hari kerja). Durasi = layanan pemerintah sejak dokumen lengkap. Garis putus merah = hari ini; garis gelap = siap.`, `RKAB evaluation scenario "${scn ? TR(scn.label) : '–'}" (${scn ? scn.hk : '–'} working days). Duration = government service time once documents are complete. Dashed red line = today; dark line = ready.`)]);
    B.push(wGrid(n3.map(() => Math.floor(LW / n3.length)), [{ cells: n3.map(([a, b]) => ({ p: [pp({ t: a, b: true }, { sz: 17, after: 20 }), pp(b, { sz: 16, color: '3D4452' })], fill: 'F5F7FA', pad: 120 })) }], { borders: false, gap: 12 }));
    B.push(sectP(sectPr(true)));

    /* ---------- 04 RKAB ---------- */
    if (rk) {
      const mats = Array.from(new Set(rk.docs.map((d) => d.matrik)));
      B.push(secHead('04', T('Kesiapan RKAB', 'RKAB readiness'), T(`${rk.ready} dari ${rk.total} dokumen RKAB siap; ${rk.blocked} masih menunggu izin sumbernya.`, `${rk.ready} of ${rk.total} RKAB documents are ready; ${rk.blocked} still wait on their source permits.`)));
      const cells = mats.map((mt) => { const ds = rk.docs.filter((d) => d.matrik === mt); const r_ = ds.filter((d) => state.rkdoc.get(d.id)).length; const tone = r_ === ds.length ? 'g' : r_ ? 'a' : 'r'; const [a, b] = String(mt).split(' · ');
        return { p: [pp({ t: TR(a), b: true }, { sz: 15, color: TONE[tone][1], after: 0 }), pp(TR(b || ''), { sz: 15, after: 20 }), pp({ t: `${r_}/${ds.length}`, b: true }, { sz: 26, color: TONE[tone][1], after: 0 })], fill: TONE[tone][0], pad: 100 }; });
      const per = 5; const hw = Math.floor(PW / per); const hrows = [];
      for (let i = 0; i < cells.length; i += per) { const row = cells.slice(i, i + per); while (row.length < per) row.push({ p: [pp('')], noBorder: true }); hrows.push({ cells: row }); }
      B.push(wGrid(Array(per).fill(hw), hrows, { borders: false, gap: 12 }));
      const blk = new Map();
      rk.docs.filter((d) => !state.rkdoc.get(d.id)).forEach((d) => docSources(d).filter((r) => !isDone(r)).forEach((r) => { if (!blk.has(r.id)) blk.set(r.id, { r, ds: [] }); blk.get(r.id).ds.push(d); }));
      const bl = Array.from(blk.values()).sort((a, b) => b.ds.length - a.ds.length || String(a.r.id).localeCompare(String(b.r.id))).slice(0, 6);
      if (bl.length) B.push(wSimple([T('Izin yang paling banyak menahan dokumen RKAB', 'Permits holding back the most RKAB documents'), T('Dokumen', 'Documents'), T('Bagian RKAB terdampak', 'RKAB sections affected')],
        bl.map(({ r, ds }) => [`${r.id} ${nm(r)}`, ds.length, `${Array.from(new Set(ds.map((d) => TR(String(d.matrik).split(' · ')[0])))).join(', ')} · ${stL(stOf(r)).toLowerCase()}`]), [4400, 1200, 4266]));
    }

    /* ---------- 05 Paparan hukum ---------- */
    B.push(secHead(rk ? '05' : '04', T('Paparan hukum & regulasi', 'Legal & regulatory exposure'),
      T(`${skl.length} potensi konsekuensi hukum terkait izin yang belum lengkap. Ini paparan menurut regulasi, bukan temuan pelanggaran: keterjadiannya bergantung pada apakah kegiatan berjalan sebelum izinnya terbit.`, `${skl.length} potential legal consequences linked to incomplete permits. This is exposure under the regulations, not a finding of breach: whether it materialises depends on whether activities start before the permit is issued.`)));
    if (skl.length) {
      const cats = new Map(); skl.forEach(({ s }) => { if (!cats.has(s.kategori)) cats.set(s.kategori, []); cats.get(s.kategori).push(s); });
      const cl = Array.from(cats.entries());
      const cw = Math.floor(PW / Math.min(4, cl.length));
      const crow = []; for (let i = 0; i < cl.length; i += 4) crow.push({ cells: cl.slice(i, i + 4).map(([k, ss]) => ({ p: [pp({ t: `${TR(k)} · ${ss.length}`, b: true }, { sz: 17, after: 20 }), pp(ss.map((s) => TR(s.singkat)).join(' · '), { sz: 15, color: '3D4452' })], fill: /Pidana/.test(k) ? 'FCE8E6' : /Lingkungan|Kehutanan|Reklamasi/.test(k) ? 'FFF4E0' : 'F2F4F7', pad: 110 })) });
      crow.forEach((r) => { while (r.cells.length < Math.min(4, cl.length)) r.cells.push({ p: [pp('')], noBorder: true }); });
      B.push(wGrid(Array(Math.min(4, cl.length)).fill(cw), crow, { borders: false, gap: 12 }));
      const top = skl.slice(0, appendix ? 6 : 12);
      B.push(wSimple([T('Isu utama', 'Key issue'), T('Ancaman & dasar', 'Penalty & basis'), T('Izin terkait', 'Related permits'), T('Saran pengendalian (saran dashboard)', 'Suggested control (dashboard suggestion)')],
        top.map(({ s, ids }) => [[pp({ t: TR(s.singkat), b: true }, { sz: 17, after: 0 }), pp({ t: TR(s.tingkat), b: true }, { sz: 15, color: TONE[{ Kritis: 'r', Tinggi: 'a' }[s.tingkat] || 'n'][1] })], `${TR(shortAncaman(s))}\n${s.dasar_hukum}`, ids.join(', '), lang === 'en' ? (s.saran_en || s.saran || '–') : (s.saran || '–')]), [2400, 2900, 1200, 3366]));
      if (skl.length > top.length) B.push(pp({ t: T(`${skl.length - top.length} konsekuensi lain ada di Lampiran C.`, `${skl.length - top.length} more consequences are listed in Appendix C.`), i: true }, { sz: 16, color: '5E6573' }));
      B.push(pp({ t: T('Saran pengendalian disusun dashboard per jenis sanksi sebagai bahan diskusi; bukan nasihat hukum dan bukan ketentuan regulasi. Dasar hukum ditulis sesuai bahasa aslinya.', 'Suggested controls are written by the dashboard per sanction type for discussion; they are not legal advice or regulatory provisions. Legal bases are kept in their original language.'), i: true }, { sz: 16, color: '5E6573' }));
    } else B.push(pp({ t: T('Tidak ada konsekuensi hukum terbuka untuk izin dalam profil.', 'No open legal consequences for permits in the profile.'), i: true }));

    /* ---------- 06 Gerbang & keuangan ---------- */
    const sn = (n) => String(n + (rk ? 0 : -1)).padStart(2, '0');
    B.push(secHead(sn(6), T('Gerbang regulasi & kewajiban finansial', 'Regulatory gates & financial obligations'),
      T(`${gates.length} persyaratan yang langsung menghentikan kegiatan bila belum terpenuhi, dan kewajiban dana yang perlu dianggarkan.`, `${gates.length} requirements that stop activities outright if unmet, and funding obligations to budget for.`)));
    if (gates.length) {
      const gw = Math.floor(PW / Math.min(3, gates.length)); const grow = [];
      for (let i = 0; i < gates.length; i += 3) grow.push({ cells: gates.slice(i, i + 3).map(({ e, r }) => { const en = modelEnd(r); return { p: [pp({ t: `${r.id} · ${T('GERBANG', 'GATE')}`, b: true }, { sz: 15, color: '9A5B00', after: 0 }), pp({ t: nm(r), b: true }, { sz: 18, after: 20 }), pp(TR(e.keterangan || ''), { sz: 15, color: '3D4452', after: 40 }), pp({ t: en ? T(`Perkiraan terbit ${D_(en)}`, `Expected ${D_(en)}`) : stL(stOf(r)), b: true }, { sz: 15 })], fill: 'FFF4E0', pad: 110 }; }) });
      grow.forEach((r) => { while (r.cells.length < Math.min(3, gates.length)) r.cells.push({ p: [pp('')], noBorder: true }); });
      B.push(wGrid(Array(Math.min(3, gates.length)).fill(gw), grow, { borders: false, gap: 12 }));
    }
    const fin = [];
    if (cur.ha) {
      const avg = cur.ha ? cur.tot / cur.ha : 0;
      fin.push([T(`Jaminan reklamasi ${cur.yrs[0]}–${cur.end}`, `Reclamation bond ${cur.yrs[0]}–${cur.end}`), TR(rpJuta(cur.tot)), T(`${rf1(cur.ha).replace(/,0$/, '')} ha ${laut ? 'area kerja' : 'bukaan'} × ${rekGet('method') === 'akhir' ? `SBR ${laut ? 'laut' : rekGet('prov')} ${cur.end}` : 'SBR per tahun'} (rata-rata ${rpJuta(avg)}/ha), Kepmen ESDM 442.K/2026 Lampiran II. Simulasi, bukan penetapan.`, `${enNum(rf1(cur.ha).replace(/,0$/, ''))} ha ${laut ? 'work area' : 'disturbance'} × ${rekGet('method') === 'akhir' ? `SBR ${laut ? 'sea' : rekGet('prov')} ${cur.end}` : 'SBR per year'} (average ${TR(rpJuta(avg))}/ha), Kepmen ESDM 442.K/2026 Annex II. A simulation, not an official determination.`)]);
    } else fin.push([T('Jaminan reklamasi', 'Reclamation bond'), T('Belum dihitung', 'Not calculated'), T('Isi menu Reklamasi untuk mensimulasikan besaran jaminan berdasarkan SBR Kepmen 442.K/2026.', 'Fill in the Reclamation menu to simulate the bond from the Kepmen 442.K/2026 SBR.')]);
    fin.push([T('Jaminan pascatambang', 'Mine closure bond'), T('Belum dihitung', 'Not calculated'), T('Besaran mengikuti rencana pascatambang yang disetujui; 100% pada tahun terakhir IUP OP.', 'Amount follows the approved closure plan; 100% in the final IUP OP year.')]);
    fin.push([T('Penempatan', 'Placement'), T('≤ 30 hari kalender', '≤ 30 calendar days'), T('Rekening Giro bank BUMN anggota Himbara; tahun berikutnya paling lambat 31 Maret.', 'Current account at a state-owned Himbara bank; following years by 31 March.')]);
    B.push(wSimple([T('Kewajiban finansial', 'Financial obligation'), T('Nilai', 'Amount'), T('Dasar & asumsi', 'Basis & assumptions')], fin, [2700, 1900, 5266], { boldFirst: 1 }));

    /* ---------- 07 Rencana aksi ---------- */
    B.push(secHead(sn(7), T('Rencana aksi manajemen', 'Management action plan'),
      T('Disusun otomatis dari jalur kritis, status, dan catatan jadwal, dengan PIC dan target dari isian dashboard. Deviasi merah = target PIC lebih lambat dari jadwal model.', 'Generated from the critical path, statuses and schedule notes, with owners and targets from the dashboard entries. Red deviation = owner target later than the model schedule.')));
    const verb = (r) => ({ 'Belum ada': T('Ajukan', 'Apply for'), Kedaluwarsa: T('Perpanjang', 'Renew'), Diajukan: T('Kawal evaluasi', 'Follow up the evaluation of'), Disiapkan: T('Selesaikan', 'Complete'), 'Belum dicek': T('Verifikasi lalu siapkan', 'Verify, then prepare') }[stOf(r)] || T('Tindak lanjuti', 'Follow up'));
    const acts = [];
    const seen = new Set();
    const addAct = (r) => { if (seen.has(r.id)) return; seen.add(r.id); acts.push(r); };
    crit.filter((o) => stOf(o.r) !== 'Belum dicek').forEach((o) => addAct(o.r));
    need.filter((r) => ['Belum ada', 'Kedaluwarsa', 'Diajukan', 'Disiapkan'].includes(stOf(r))).sort((a, b) => (modelEnd(a) || Infinity) - (modelEnd(b) || Infinity)).forEach(addAct);
    const rowsA = acts.slice(0, 9).map((r) => {
      const e = modelEnd(r); const dv = devDays(r); const c = sc.crit.has(r.id);
      return [`${verb(r)} ${nm(r)} (${r.id}, ${stL(stOf(r)).toLowerCase()})`, picOf(r) || '[PIC]', tgtOf(r) != null ? D_(tgtOf(r)) : '[target]',
        [pp(e ? D_(e) : '–', { sz: 17, after: 0 }), ...(dv > 0 ? [pp({ t: `+${dv} ${T('hari', 'days')}`, b: true }, { sz: 16, color: 'B42318' })] : [])],
        c ? T('Tanggal siap mundur sama banyak', 'Ready date moves by the same amount') : dv > 0 ? T('Periksa apakah keterlambatan menyentuh jalur kritis', 'Check whether the delay reaches the critical path') : T('Tidak di jalur kritis (masih ada kelonggaran)', 'Not on the critical path (slack remains)'),
        c && (dv > 0 || ['Belum ada', 'Kedaluwarsa'].includes(stOf(r))) ? T('Ya · prioritas & sumber daya', 'Yes · priority & resources') : '–'];
    });
    if (PW && PW.st === 'Belum diajukan' && ['warn', 'red', 'info'].includes(PW.lvl)) { const S = ppSchedule(PW); const dv = dayDiff(S.ajuan, PW.target); rowsA.unshift([T('Siapkan dan ajukan permohonan perpanjangan IUP OP', 'Prepare and file the IUP OP extension application'), ppGet('pic') || '[PIC]', D_(PW.target), [pp(D_(S.ajuan), { sz: 17, after: 0 }), ...(dv > 0 ? [pp({ t: `+${dv} ${T('hari', 'days')}`, b: true }, { sz: 16, color: 'B42318' })] : [])], T(`Lewat ${fmtDL(PW.batas, lang)}: perpanjangan tidak dapat diajukan; OP berhenti ${fmtDL(PW.akhir, lang)}`, `After ${fmtDL(PW.batas, lang)}: no extension can be filed; operations stop on ${fmtDL(PW.akhir, lang)}`), T('Ya · anggaran & PIC', 'Yes · budget & owner')]); }
    if (unchk) rowsA.push([T(`Verifikasi ${unchk} izin "belum dicek"`, `Verify the ${unchk} "not yet verified" permits`), 'Project Control', '[target]', '–', T('Daftar kekurangan tidak dapat diandalkan', 'The gap list cannot be relied on'), T('Ya · tetapkan penanggung jawab', 'Yes · assign an owner')]);
    if (rkWarn) rowsA.splice(Math.min(3, rowsA.length), 0, [T(`Siapkan rencana reklamasi bersama permohonan ${rkWarn[3]}`, `Prepare the reclamation plan with the ${TR(rkWarn[3])} application`), '[PIC]', '[target]', '–', T(`${rkWarn[1]} lewat batas 30 hari setelah ${rkWarn[3]}`, `${TR(rkWarn[1])} misses the 30-day limit after the ${TR(rkWarn[3])}`), T('Ya · persetujuan paralel', 'Yes · parallel approval')]);
    if (rowsA.length) B.push(wSimple(['No', T('Aksi', 'Action'), 'PIC', T('Target PIC', 'Owner target'), T('Jadwal model', 'Model schedule'), T('Dampak bila terlambat', 'Impact if late'), T('Perlu keputusan', 'Decision needed')],
      rowsA.map((r, i) => [String(i + 1), ...r]), [450, 2600, 1300, 1200, 1250, 1800, 1266], { fill: (row, i) => ((i === 2 || i === 3) && String(row[i]).startsWith('[') ? 'FFF4E0' : null) }));
    B.push(pp({ t: T('[PIC] dan [target] berarti belum diisi di dashboard (Checklist izin → detail izin → Penanggung jawab & target).', '[PIC] and [target] mean not yet filled in on the dashboard (Permit checklist → permit details → Owner & target).'), i: true }, { sz: 16, color: '5E6573' }));

    /* ---------- Lampiran ---------- */
    if (appendix) {
      const apx = (k, title, sub) => { B.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); B.push(secHead(`${T('LAMPIRAN', 'APPENDIX')} ${k}`, title, sub)); };
      apx('A', T('Register perizinan', 'Permit register'), T('Seluruh izin dan dokumen dalam profil, dengan status, PIC, dan jadwal perkiraan.', 'All permits and documents in the profile, with status, owner and estimated schedule.'));
      B.push(wSimple(['ID', T('Izin & dokumen', 'Permit & document'), T('Status', 'Status'), 'PIC', T('Target PIC', 'Owner target'), T('Jadwal model', 'Model schedule'), T('Jalur kritis', 'Critical')],
        need.map((r) => { const e = modelEnd(r); return [r.id, `${TR(r.nama)}\n${r.instansi}`, stL(stOf(r)), picOf(r) || '–', tgtOf(r) != null ? D_(tgtOf(r)) : '–', e ? D_(e) : '–', sc.crit.has(r.id) ? T('Ya', 'Yes') : '']; }),
        [650, 3700, 1250, 1300, 1050, 1100, 816], { fill: (row, i) => (i === 2 ? ({ Lengkap: 'E6F4EA', Complete: 'E6F4EA', 'Belum ada': 'FCE8E6', 'Not available': 'FCE8E6', Kedaluwarsa: 'FCE8E6', Expired: 'FCE8E6', Diajukan: 'E6EEF8', Submitted: 'E6EEF8', Disiapkan: 'FFF4E0', 'In preparation': 'FFF4E0' }[row[2]] || null) : i === 6 && row[6] ? 'FCE8E6' : null) }));
      if (rk) {
        apx('B', T('Daftar periksa dokumen RKAB', 'RKAB document checklist'), T(`${rk.total} dokumen per matrik. "Izin sumber belum lengkap" menunjukkan izin yang menahan dokumen tersebut.`, `${rk.total} documents by matrix. "Source permits incomplete" shows the permits holding the document back.`));
        B.push(wSimple(['ID', T('Matrik', 'Matrix'), T('Dokumen', 'Document'), T('Siap', 'Ready'), T('Izin sumber belum lengkap', 'Source permits incomplete')],
          rk.docs.map((d) => [d.id, TR(d.matrik), TR(d.dokumen), state.rkdoc.get(d.id) ? T('Ya', 'Yes') : '–', docSources(d).filter((r) => !isDone(r)).map((r) => r.id).join(', ') || '–']), [650, 2300, 4100, 800, 2016],
          { fill: (row, i) => (i === 3 && row[3] !== '–' ? (row[4] !== '–' ? 'FFF4E0' : 'E6F4EA') : null) }));
      }
      apx('C', T('Rincian paparan hukum', 'Legal exposure details'), T('Ancaman dan dasar hukum ditulis sesuai teks regulasi (bahasa Indonesia).', 'Penalties and legal bases follow the regulatory text (in Indonesian).'));
      if (skl.length) B.push(wSimple([T('Tingkat', 'Level'), T('Pelanggaran', 'Breach'), T('Ancaman', 'Penalty'), T('Dasar hukum', 'Legal basis'), T('Izin', 'Permits')],
        skl.map(({ s, ids }) => [TR(s.tingkat), `${TR(s.singkat)}\n${s.pelanggaran}`, s.ancaman, s.dasar_hukum, ids.join(', ')]), [900, 2500, 3166, 2300, 1000],
        { fill: (row, i) => (i === 0 ? ({ Kritis: 'FCE8E6', Critical: 'FCE8E6', Tinggi: 'FFF4E0', High: 'FFF4E0' }[row[0]] || null) : null) }));
      else B.push(pp({ t: '–', i: true }));
      apx('D', T('Jadwal lengkap', 'Full schedule'), open.length ? T(`Mulai ${D_(sc.t0)} · siap ${D_(sc.ready)}. Hanya izin yang belum lengkap.`, `Start ${D_(sc.t0)} · ready ${D_(sc.ready)}. Outstanding permits only.`) : '');
      const gl = ganttList(sc);
      if (gl.length) B.push(wSimple(['ID', T('Izin & dokumen', 'Permit & document'), T('Mulai', 'Start'), T('Selesai', 'Finish'), T('Durasi', 'Duration'), T('Status', 'Status'), T('Kritis', 'Critical')],
        gl.map((o) => [o.r.id, TR(o.r.nama), D_(o.start), D_(o.end), TR(`${durOf(o.r) ?? '–'} ${o.r.durasi_satuan || ''}`.trim()), stL(stOf(o.r)), sc.crit.has(o.r.id) ? T('Ya', 'Yes') : '']), [650, 3500, 1150, 1150, 1400, 1250, 766],
        { fill: (row, i) => (i === 6 && row[6] ? 'FCE8E6' : null) }));
      if (sc.warns.length) { B.push(wP(T('Catatan jadwal', 'Schedule notes'), { style: 'Heading2' })); sc.warns.forEach((w) => B.push(wBullet(TR(dateTr(w, lang))))); }
      apx('E', T('Asumsi & metode', 'Assumptions & method'), '');
      const asm = [
        T(`Profil: tahap ${tName.toLowerCase()}; mulai pengajuan ${D_(sc.t0)}; hari kerja Senin–Jumat (libur nasional belum diperhitungkan).`, `Profile: ${tName.toLowerCase()} stage; submission start ${D_(sc.t0)}; working days Monday–Friday (public holidays not yet included).`),
        T('Durasi tiap izin = batas layanan pemerintah sejak dokumen lengkap (SLA regulasi) atau estimasi bila regulasi tidak menyebutkan; dapat diubah di Timeline.', 'Each permit\'s duration = government service limit once documents are complete (regulatory SLA) or an estimate where regulations are silent; editable in the Timeline.'),
        T(`Evaluasi RKAB memakai skenario "${scn ? scn.label : '–'}" dan jendela pengajuan 1 Oktober–15 November (Permen ESDM 17/2025).`, `RKAB evaluation uses the "${scn ? TR(scn.label) : '–'}" scenario and the 1 October–15 November submission window (Permen ESDM 17/2025).`),
        T('Jalur kritis = rangkaian izin terpanjang yang menentukan tanggal siap; izin "belum dicek" diperlakukan seperti belum ada.', 'Critical path = the longest chain of permits that sets the ready date; "not yet verified" permits are treated as missing.'),
        T('Simulasi jaminan reklamasi: luas bukaan × SBR Kepmen ESDM 442.K/MB.01/MEM.B/2026 Lampiran II (Matriks 1 darat per provinsi, Matriks 2 laut). Pilihan SBR tahun terakhir lebih konservatif; konfirmasi metode ke evaluator.', 'Reclamation bond simulation: disturbed area × SBR from Kepmen ESDM 442.K/MB.01/MEM.B/2026 Annex II (Matrix 1 land by province, Matrix 2 sea). The last-year SBR option is more conservative; confirm the method with the evaluator.'),
        T(`Skor Permen 17: Patuh = 1, Sebagian = 0,5, Belum patuh = 0, dihitung dari ketentuan yang sudah dinilai (${ps.nilai} dari ${ps.n}).`, `Permen 17 score: Compliant = 1, Partial = 0.5, Not compliant = 0, over provisions assessed (${ps.nilai} of ${ps.n}).`),
        T('Laporan ini bahan kontrol internal, bukan nasihat hukum; verifikasi ketentuan ke JDIH dan instansi penerbit.', 'This report is an internal control aid, not legal advice; verify provisions with JDIH and the issuing agencies.'),
      ];
      if (PW) asm.push(T(`Perpanjangan IUP OP: berakhir ${fmtDL(PW.akhir, lang)}, jendela pengajuan ${fmtDL(PW.open, lang)} s.d. ${fmtDL(PW.batas, lang)} (PP 96/2021 Pasal 59 ayat (1)); peringatan dini ${fmtYr(PW.I.warn)} tahun dan target internal ${ppGet('target_bln')} bulan adalah pengaturan perusahaan; estimasi evaluasi ${ppGet('eval_bln')} bulan.`, `IUP OP extension: expires ${fmtDL(PW.akhir, lang)}, application window ${fmtDL(PW.open, lang)} to ${fmtDL(PW.batas, lang)} (PP 96/2021 Article 59(1)); the ${PW.I.warn}-year early warning and ${ppGet('target_bln')}-month internal target are company settings; government evaluation estimated at ${ppGet('eval_bln')} months.`));
      asm.forEach((a) => B.push(wBullet(a)));
      const kar = condChoice().filter((c) => c.sel.flags);
      if (kar.length) { B.push(wP(T('Karakteristik kegiatan', 'Activity characteristics'), { style: 'Heading2' })); kar.forEach((c) => B.push(wBullet([{ t: `${TR(c.pertanyaan)}: ` }, { t: TR(c.sel.label), b: true }]))); }
      const p17Bad = pRows.filter((r) => ['Belum patuh', 'Sebagian'].includes(p17St(r)));
      if (p17Bad.length) { B.push(wP(T('Ketentuan Permen 17/2025 belum dipenuhi', 'Permen 17/2025 provisions not yet met'), { style: 'Heading2' })); B.push(wSimple([T('Pasal', 'Article'), T('Ketentuan (teks regulasi)', 'Provision (regulatory text)'), T('Penilaian', 'Assessment')], p17Bad.map((r) => [r.pasal, r.ketentuan, TR(p17St(r))]), [1500, 6866, 1500])); }
    }

    const title = T('Laporan Kesiapan Perizinan & Kepatuhan', 'Licensing Readiness & Compliance Report');
    const doc = `${XHDR}<w:document ${W_NS}><w:body>${B.join('')}${sectPr(false)}</w:body></w:document>`;
    const ftr = `${XHDR}<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="D0D5DD"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="14798"/></w:tabs></w:pPr><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:t xml:space="preserve">${xe(`${project ? project + ' · ' : ''}${title} · ${fmtDLong(today, lang)}`)}   ·   ${T('Halaman', 'Page')} </w:t></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="5E6573"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
    const ct = `${XHDR}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
    const rels = `${XHDR}<Relationships xmlns="${NS_PKG}"><Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
    const drels = `${XHDR}<Relationships xmlns="${NS_PKG}"><Relationship Id="rIdStyles" Type="${NS_REL}/styles" Target="styles.xml"/><Relationship Id="rIdFtr" Type="${NS_REL}/footer" Target="footer1.xml"/>${png ? `<Relationship Id="rIdImg1" Type="${NS_REL}/image" Target="media/gantt.png"/>` : ''}</Relationships>`;
    const styles = W_STYLES.replace('w:val="id-ID"', `w:val="${lang === 'en' ? 'en-GB' : 'id-ID'}"`).replace('<w:color w:val="2F3A8F"/><w:sz w:val="30"/><w:szCs w:val="30"/>', '<w:color w:val="1F2A44"/><w:sz w:val="34"/><w:szCs w:val="34"/>').replace('w:before="360" w:after="120"', 'w:before="0" w:after="60"');
    return zipStore([
      { name: '[Content_Types].xml', data: ct }, { name: '_rels/.rels', data: rels }, { name: 'docProps/core.xml', data: coreXml(title) },
      { name: 'word/document.xml', data: doc }, { name: 'word/styles.xml', data: styles }, { name: 'word/footer1.xml', data: ftr }, { name: 'word/_rels/document.xml.rels', data: drels },
      ...(png ? [{ name: 'word/media/gantt.png', data: png.bytes }] : []),
    ]);
  };

  /* --- simpan & buka file: pemilih folder bila browser mendukung --- */
  let dlNs = null;
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then((ns) => { dlNs = ns; drawIoWhere(); }).catch(() => {});
  const topFrame = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
  const canPickSave = () => topFrame && typeof window.showSaveFilePicker === 'function';
  const canPickOpen = () => topFrame && typeof window.showOpenFilePicker === 'function';
  const MIME = { xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  const ioName = (ext) => {
    let n = String(($('#io-name') || {}).value || '').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\.(xlsx|docx)$/i, '');
    if (!n) n = `compliance-${isoDay(new Date(todayUTC()))}`;
    return `${n}.${ext}`;
  };
  const ioMsg = (text, kind) => { const b = $('#io-msg'); if (!b) return; b.textContent = text; b.dataset.kind = kind || ''; };
  const saveFile = async (blob, ext) => {
    const filename = ioName(ext);
    if (canPickSave()) {
      try {
        const h = await window.showSaveFilePicker({ suggestedName: filename, types: [{ description: ext === 'xlsx' ? 'Workbook Excel' : 'Dokumen Word', accept: { [MIME[ext]]: ['.' + ext] } }] });
        const w = await h.createWritable(); await w.write(blob); await w.close();
        return L(`Tersimpan sebagai ${h.name}.`, `Saved as ${h.name}.`);
      } catch (e) {
        if (e && e.name === 'AbortError') return null;
        if (!(e && e.name === 'SecurityError')) throw e;
      }
    }
    if (dlNs) {
      try { await dlNs.save({ filename, data: blob }); return L(`${filename} dikirim ke folder unduhan browser.`, `${filename} was sent to your browser's downloads folder.`); }
      catch (e) { if (e && e.code === 'declined') return null; throw new Error(e && e.message ? e.message : 'Unduhan tidak tersedia di tampilan ini.'); }
    }
    const url = URL.createObjectURL(new Blob([blob], { type: MIME[ext] }));
    const a = el('a', { href: url, download: filename }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return L(`${filename} dikirim ke folder unduhan browser.`, `${filename} was sent to your browser's downloads folder.`);
  };
  const pickFile = async () => {
    if (canPickOpen()) {
      try { const [h] = await window.showOpenFilePicker({ types: [{ description: 'Workbook Excel', accept: { [MIME.xlsx]: ['.xlsx'] } }], multiple: false }); return h ? h.getFile() : null; }
      catch (e) { if (e && e.name === 'AbortError') return null; if (!(e && e.name === 'SecurityError')) throw e; }
    }
    return new Promise((res) => {
      const inp = $('#io-file'); inp.value = '';
      const on = () => { inp.removeEventListener('change', on); res(inp.files && inp.files[0] ? inp.files[0] : null); };
      inp.addEventListener('change', on); inp.click();
    });
  };
  const drawIoWhere = () => {
    const b = $('#io-where'); if (!b) return;
    b.textContent = canPickSave()
      ? 'Saat menyimpan atau membuka, browser menampilkan jendela untuk memilih folder dan nama file.'
      : dlNs ? 'Di tampilan Claude, file disimpan ke folder unduhan browser setelah Anda konfirmasi. Agar bisa memilih folder, aktifkan "Tanyakan lokasi penyimpanan" di pengaturan unduhan browser, atau pakai versi GitHub di Chrome/Edge.'
        : 'Browser ini menyimpan ke folder unduhan. Untuk memilih folder, pakai Chrome atau Edge, atau aktifkan "Tanyakan lokasi penyimpanan" di pengaturan unduhan browser.';
  };
  let pending = null;
  const ioBusy = (on) => $$('#io-panel .cx-io-act').forEach((b) => { b.disabled = on; });
  const ioRun = async (label, fn) => {
    ioBusy(true); ioMsg(label + '…', 'busy');
    try { const r = await fn(); ioMsg(r == null ? L('Dibatalkan.', 'Cancelled.') : r, r == null ? '' : 'ok'); }
    catch (e) { ioMsg(`${L('Gagal', 'Failed')}: ${e && e.message ? e.message : e}`, 'bad'); }
    finally { ioBusy(false); }
  };
  const showPreview = (file, plan, notes) => {
    const box = $('#io-preview'); const M = plan.maps;
    const stIds = new Set([...state.status.keys(), ...(M.status ? M.status.keys() : [])]);
    const stDist = (mp) => { const c = new Map(); stIds.forEach((id) => { const k = normSt(mp.get(id)) || 'Belum dicek'; c.set(k, (c.get(k) || 0) + 1); }); return STATUSES.filter((x) => c.has(x)).map((x) => `${tr(x)} ${c.get(x)}`).join(' · ') || '–'; };
    const truthy = (mp) => Array.from(mp.values()).filter((v) => v === true || v === 'true' || v === 1 || v === '1').length;
    const NORM = { status: (v) => normSt(v) || 'Belum dicek', docs: (v) => v === true || v === 'true' || v === 1 || v === '1', rkdoc: (v) => v === true || v === 'true' || v === 1 || v === '1', p17: (v) => v || 'Belum dinilai', port: (v) => v || 'Belum' };
    const diffN = (a, b, k) => { const f = NORM[k] || ((v) => String(v ?? '')); const ids = new Set([...a.keys(), ...b.keys()]); let n = 0; ids.forEach((id) => { if (f(a.get(id)) !== f(b.get(id))) n += 1; }); return n; };
    const P0 = prof();
    const rowsD = [];
    if (plan.params.tahap) {
      const cur = `${(tahapRow(P0.tahap) || {}).nama || P0.tahap} · ${P0.mulai || '–'}`; const nxt = `${(tahapRow(plan.params.tahap) || {}).nama || plan.params.tahap} · ${plan.params.mulai || '–'}`;
      rowsD.push([L('Profil kegiatan (tahap & tanggal mulai)', 'Activity profile (stage & start date)'), tr(cur), tr(nxt), cur === nxt ? 0 : 1]);
    }
    const sec = [
      ['status', L('Status izin', 'Permit statuses'), stDist],
      ['pic', L('PIC & target', 'Owners & targets'), (mp) => String(mp.size)],
      ['docs', L('Dokumen izin bertanda ada', 'Permit documents marked available'), (mp) => String(truthy(mp))],
      ['rkdoc', L('Dokumen RKAB siap', 'RKAB documents ready'), (mp) => String(truthy(mp))],
      ['p17', L('Penilaian Permen 17', 'Permen 17 assessment'), (mp) => String(mp.size)],
      ['port', L('Status dokumen pelabuhan', 'Port document status'), (mp) => String(mp.size)],
      ['lap', L('Laporan berkala', 'Periodic reports'), (mp) => String(mp.size)],
      ['dur', L('Durasi yang diubah', 'Edited durations'), (mp) => String(mp.size)],
      ['rek', L('Simulasi jaminan reklamasi', 'Reclamation bond simulation'), (mp) => (mp.size ? L(`${mp.size} isian`, `${mp.size} entries`) : '–')],
      ['perp', L('Pengaturan perpanjangan IUP', 'IUP extension settings'), (mp) => (mp.size ? L(`${mp.size} isian`, `${mp.size} entries`) : '–')],
      ['pdoc', L('Dokumen perpanjangan', 'Extension documents'), (mp) => String(mp.size)],
    ];
    sec.forEach(([k, label, fmt]) => {
      if (!M[k]) return;
      let ch = diffN(state[k], M[k], k);
      if (k === 'pic' && M.tgt) ch += diffN(state.tgt, M.tgt, 'tgt');
      rowsD.push([label, fmt(state[k]), fmt(M[k]), ch]);
    });
    const ok = el('button', { class: 'cx-btn cx-btn-primary', type: 'button', text: L('Terapkan ke dashboard', 'Apply to dashboard') });
    const bk = el('button', { class: 'cx-btn', type: 'button', text: L('Ekspor cadangan dulu', 'Export a backup first') });
    const no = el('button', { class: 'cx-btn', type: 'button', text: L('Batal', 'Cancel') });
    ok.addEventListener('click', () => { applyImport(plan); pending = null; box.hidden = true; box.replaceChildren(); ioMsg(L(`Isian dari ${file} sudah diterapkan.`, `Entries from ${file} have been applied.`), 'ok'); });
    bk.addEventListener('click', () => ioRun(L('Menyiapkan cadangan Excel', 'Preparing an Excel backup'), async () => {
      const nm = $('#io-name'); const keep = nm.value; nm.value = `cadangan-${isoDay(new Date(todayUTC()))}`;
      try { const r = await saveFile(buildXlsx(exportSheets(), 'Cadangan isian dashboard compliance'), 'xlsx'); return r == null ? null : `${r} ${L('Sekarang Anda bisa menerapkan impor.', 'You can now apply the import.')}`; } finally { nm.value = keep; }
    }));
    no.addEventListener('click', () => { pending = null; box.hidden = true; box.replaceChildren(); ioMsg(L('Impor dibatalkan; isian dashboard tidak berubah.', 'Import cancelled; your dashboard entries are unchanged.'), ''); });
    const changed = rowsD.filter((r) => r[3]).length;
    box.replaceChildren(el('b', { text: L(`Perbandingan ${file} dengan isian sekarang`, `Comparing ${file} with your current entries`) }),
      el('table', { class: 'cx-io-diff', 'data-noi18n': '' }, el('thead', null, el('tr', null, ...[L('Bagian', 'Section'), L('Di dashboard sekarang', 'In the dashboard now'), L('Di file', 'In the file'), L('Perubahan', 'Change')].map((x) => el('th', { scope: 'col', text: x })))),
        el('tbody', null, ...rowsD.map(([a, b, c, n]) => el('tr', { class: n ? 'chg' : 'same' }, el('td', { text: a }), el('td', { text: b }), el('td', { text: c }), el('td', { class: 'ch', text: n ? L(`${n} berubah`, `${n} changed`) : L('Sama', 'Same') }))))),
      ...(notes.length ? [el('p', { class: 'cx-io-note', text: notes.join(' ') })] : []),
      el('p', { class: 'cx-muted', text: changed ? L(`${changed} bagian akan berubah. Bagian yang ada di file menggantikan isian dashboard; ekspor cadangan dulu bila ingin menyimpan isian sekarang.`, `${changed} sections will change. Sections in the file replace your dashboard entries; export a backup first if you want to keep your current entries.`) : L('Isi file sama dengan isian dashboard sekarang.', 'The file matches your current dashboard entries.') }),
      el('div', { class: 'cx-tools' }, ok, bk, no));
    box.hidden = false;
  };
  const ioWire = () => {
    const panel = $('#io-panel'), btn = $('#btn-io');
    if (!panel || !btn || btn.dataset.wired) return;
    btn.dataset.wired = '1';
    const open = (on) => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) { drawIoWhere(); const nm = $('#io-name'); if (!nm.value) nm.value = `compliance-${isoDay(new Date(todayUTC()))}`; const lg = $('#io-lang'); if (lg && !lg.dataset.touched) lg.value = LANG; nm.focus(); } };
    const lg = $('#io-lang'); if (lg) lg.addEventListener('change', () => { lg.dataset.touched = '1'; });
    const pj = $('#io-project'); if (pj) { try { pj.value = localStorage.getItem('cx-compliance:project') || ''; } catch (e) { /* storage tidak tersedia */ } pj.addEventListener('change', () => { try { localStorage.setItem('cx-compliance:project', pj.value.trim()); } catch (e) { /* storage tidak tersedia */ } }); }
    btn.addEventListener('click', () => open(panel.hidden));
    $('#io-close').addEventListener('click', () => { open(false); btn.focus(); });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { open(false); btn.focus(); } });
    $('#io-xlsx').addEventListener('click', () => ioRun(L('Menyiapkan file Excel', 'Preparing the Excel file'), async () => {
      if (!allOk('izin', 'relasi', 'tahap', 'kondisi', 'permen17', 'dokumen_rkab', 'dokumen_pelabuhan', 'sbr')) throw new Error(L('Data dashboard belum selesai dimuat.', 'Dashboard data has not finished loading.'));
      return saveFile(buildXlsx(exportSheets(), 'Data isian dashboard compliance'), 'xlsx');
    }));
    $('#io-docx').addEventListener('click', () => ioRun(L('Menyusun laporan Word', 'Building the Word report'), async () => {
      if (!allOk('izin', 'relasi', 'sanksi', 'tahap', 'kondisi', 'permen17', 'dokumen_rkab', 'dokumen_pelabuhan', 'sbr', 'skenario_rkab')) throw new Error(L('Data dashboard belum selesai dimuat.', 'Dashboard data has not finished loading.'));
      return saveFile(await buildReport({ lang: ($('#io-lang') || {}).value || LANG, appendix: (($('#io-apx') || {}).value || '1') === '1', project: ($('#io-project') || {}).value || '' }), 'docx');
    }));
    $('#io-import').addEventListener('click', () => ioRun(L('Membaca file Excel', 'Reading the Excel file'), async () => {
      const f = await pickFile(); if (!f) return null;
      const book = await readXlsx(await f.arrayBuffer());
      const { plan, notes } = planImport(book);
      pending = plan; showPreview(f.name, plan, notes);
      return L(`${f.name} terbaca. Periksa perbandingannya, lalu tekan "Terapkan ke dashboard".`, `${f.name} was read. Check the comparison, then press "Apply to dashboard".`);
    }));
  };
  ioWire();
  window.cxIO = { buildXlsx, readXlsx, planImport, applyImport, exportSheets, buildReport, unzip, tr, setLang: (l) => setLang(l, false),
    model: () => ({ schedule, prof, getModel, sanksiOf, stOf, isDone, inProfile, rkDocStats, p17Rows, p17St, p17Score, gateItems, condChoice, tahapRow, docSources, rekCalc, rekGet, fmtD, state }) };

  /* ---------- perpanjangan IUP OP (PP 96/2021 Pasal 59) ---------- */
  state.perp = window.persistMap('perp');
  state.pdoc = window.persistMap('pdoc');
  state.ppic = window.persistMap('ppic');
  state.ptgt = window.persistMap('ptgt');
  state.pdur = window.persistMap('pdur');
  state.ppG = 'semua';
  const PP_STATUS = ['Belum diajukan', 'Diajukan', 'Disetujui', 'Ditolak'];
  const PP_AMDAL = ['Belum dicek', 'Sesuai', 'Perlu adendum'];
  const PP_MANUAL = ['Belum dicek', 'Lengkap', 'Belum ada'];
  const PP_DEF = { status: 'Belum diajukan', tgl_ajuan: '', tgl_sk: '', target_bln: '24', eval_bln: '12', mulai: '', pic: '', amdal: 'Belum dicek', K2: 'Belum dicek', K8: 'Belum dicek' };
  const PP_KEYS = Object.keys(PP_DEF);
  const ppGet = (k) => (state.perp.has(k) && state.perp.get(k) !== '' ? state.perp.get(k) : PP_DEF[k]);
  const ppSet = (k, v) => { if (v === '' || v == null) state.perp.delete(k); else state.perp.set(k, v); renderAll(); };
  const ppInfo = (jenis) => rows('perpanjangan_info').filter((r) => r.jenis === jenis).sort((a, b) => (a.urut || 0) - (b.urut || 0));
  const ppKet = (id, d) => { const r = rows('perpanjangan_info').find((x) => x.id === id); return r && r.nilai != null ? r.nilai : d; };
  const fmtYr = (y) => String(y).replace('.', ',');
  const monthsBetween = (a, b) => { const A = new Date(a), B = new Date(b); let m = (B.getUTCFullYear() - A.getUTCFullYear()) * 12 + B.getUTCMonth() - A.getUTCMonth(); if (B.getUTCDate() < A.getUTCDate()) m -= 1; return m; };
  const ymTxt = (m) => { const a = Math.abs(m); const y = Math.floor(a / 12), r = a % 12; return [y ? `${y} tahun` : '', r ? `${r} bulan` : ''].filter(Boolean).join(' ') || '0 bulan'; };
  const dayDiff = (a, b) => Math.round((a - b) / DAY);

  // status jendela perpanjangan; null bila tahap belum memegang IUP OP atau tanggal berakhir belum diisi
  const ppWin = () => {
    if (!allOk('tahap')) return null;
    const I = iupProf(); const P = prof();
    if (!IUP_TAHAP.includes(P.tahap) || !isoOk(I.akhir)) return null;
    const akhir = parseDay(I.akhir); const now = todayUTC();
    const open = addYears(akhir, -ppKet('W1', 5)), batas = addYears(akhir, -ppKet('W2', 1)), warnT = addYears(akhir, -I.warn);
    const target = addMonths(akhir, -(Number(ppGet('target_bln')) || 24));
    const st = ppGet('status');
    let lvl, label;
    if (st === 'Disetujui') { lvl = 'ok'; label = 'Perpanjangan disetujui'; }
    else if (st === 'Ditolak') { lvl = 'red'; label = 'Permohonan perpanjangan ditolak'; }
    else if (st === 'Diajukan') { lvl = 'info'; label = 'Permohonan dalam evaluasi'; }
    else if (now > akhir) { lvl = 'red'; label = 'IUP OP sudah berakhir'; }
    else if (now > batas) { lvl = 'red'; label = 'Lewat batas pengajuan perpanjangan'; }
    else if (now >= warnT && batas - now < 183 * DAY) { lvl = 'red'; label = 'Zona merah: kurang dari 6 bulan menuju batas pengajuan'; }
    else if (now >= warnT) { lvl = 'warn'; label = `Peringatan: sisa umur IUP OP kurang dari ${fmtYr(I.warn)} tahun`; }
    else if (now >= open) { lvl = 'info'; label = 'Jendela pengajuan terbuka'; }
    else { lvl = 'none'; label = 'Belum masuk jendela pengajuan'; }
    return { I, akhir, open, batas, warnT, target, now, st, lvl, label, leftM: monthsBetween(now, akhir) };
  };
  const ppDocSt = (id) => normSt(state.pdoc.get(id)) || 'Belum dicek';
  const ppDocDone = (id) => ['Lengkap', 'Tidak berlaku'].includes(ppDocSt(id));
  const ppKinSt = (r) => {
    if (r.sumber === 'manual') return { st: ppGet(r.id), note: { Lengkap: 'Terpenuhi (diisi di sini)', 'Belum ada': 'Belum terpenuhi (diisi di sini)' }[ppGet(r.id)] || 'Belum dicek; pilih status di kartu ini', src: 'Isian di tab ini' };
    if (r.sumber === 'p17') {
      const pr = p17Rows(); const as = pr.filter((x) => !['Belum dinilai', 'Tidak berlaku'].includes(p17St(x)));
      if (!as.length) return { st: 'Belum dicek', note: 'Belum ada ketentuan yang dinilai', src: 'Permen 17' };
      const pct = as.reduce((a, x) => a + (p17St(x) === 'Patuh' ? 1 : p17St(x) === 'Sebagian' ? 0.5 : 0), 0) / as.length;
      return { st: pct >= 0.8 ? 'Lengkap' : pct >= 0.5 ? 'Disiapkan' : 'Belum ada', note: `Skor ${Math.round(pct * 100)}% · ${as.length}/${pr.length} dinilai`, src: 'Permen 17' };
    }
    const iz = rows('izin').find((x) => x.id === r.izin);
    const s0 = iz ? stOf(iz) : 'Belum dicek';
    if (r.sumber === 'amdal') {
      const a = ppGet('amdal');
      if (!isDone(iz || {})) return { st: s0, note: `Persetujuan lingkungan: ${s0.toLowerCase()} di Checklist`, src: `Checklist · ${r.izin} & tab Status jendela` };
      return { st: a === 'Sesuai' ? 'Lengkap' : a === 'Perlu adendum' ? 'Belum ada' : 'Belum dicek', note: a === 'Sesuai' ? 'Kapasitas AMDAL mencukupi' : a === 'Perlu adendum' ? 'Perlu adendum sebelum pengajuan' : 'Kapasitas belum dibandingkan dengan rencana kerja', src: `Checklist · ${r.izin} & tab Status jendela` };
    }
    return { st: s0, note: `Status di Checklist: ${s0}`, src: `Checklist · ${iz ? iz.singkat : r.izin} (${r.izin})` };
  };

  // jadwal perpanjangan: maju dari tanggal mulai persiapan
  const ppSchedule = (W) => {
    const t0 = isoOk(ppGet('mulai')) ? parseDay(ppGet('mulai')) : W.now;
    const T = new Map(); const list = [];
    const add = (o) => { o.pre = o.pre || []; const ps = o.pre.map((id) => T.get(id)).filter(Boolean); o.start = Math.max(t0, ...ps.map((x) => x.end)); o.end = o.start + (o.dur || 0) * DAY; T.set(o.id, o); list.push(o); return o; };
    const k8 = ppGet('K8');
    if (k8 !== 'Lengkap') add({ id: 'K1', grp: 'Persiapan', nama: 'Tutup sanksi administratif aktif', dur: 60, kind: 'bar', st: k8 === 'Belum ada' ? 'Belum ada' : 'Belum dicek' });
    const amdal = ppGet('amdal');
    if (amdal === 'Belum dicek') add({ id: 'K2', grp: 'Persiapan', nama: 'Cek kapasitas AMDAL terhadap rencana masa perpanjangan', dur: 30, kind: 'bar', st: 'Belum dicek' });
    if (amdal !== 'Sesuai') add({ id: 'K3', grp: 'Persiapan', nama: 'Adendum persetujuan lingkungan (bila kapasitas naik)', dur: 270, pre: amdal === 'Belum dicek' ? ['K2'] : [], kind: amdal === 'Perlu adendum' ? 'bar' : 'cond', st: amdal === 'Perlu adendum' ? 'Belum ada' : 'Belum dicek' });
    const docs = ppInfo('dokumen');
    const docIds = new Set(docs.map((d) => d.id));
    const order = []; const pend = docs.filter((d) => d.id !== 'A1');
    for (let guard = 0; pend.length && guard < 50; guard++) {
      const i = pend.findIndex((d) => String(d.setelah || '').split(',').filter(Boolean).every((x) => !docIds.has(x) || order.some((o) => o.id === x)));
      order.push(pend.splice(i < 0 ? 0 : i, 1)[0]);
    }
    order.forEach((d) => {
      const done = ppDocDone(d.id);
      const dur = state.pdur.has(d.id) ? Number(state.pdur.get(d.id)) : d.durasi;
      add({ id: d.id, grp: 'Dokumen permohonan', nama: d.nama, dur: done ? 0 : dur, pre: String(d.setelah || '').split(',').filter(Boolean), kind: done ? 'done' : 'bar', st: ppDocSt(d.id), pic: state.ppic.get(d.id) || '' });
    });
    const preA = docs.filter((d) => d.id !== 'A1').map((d) => d.id).concat(T.has('K1') ? ['K1'] : []).concat(amdal === 'Perlu adendum' ? ['K3'] : []);
    const st = ppGet('status');
    const a1 = add({ id: 'A1', grp: 'Pengajuan & evaluasi', nama: 'Ajukan permohonan melalui OSS', dur: 0, pre: preA, kind: 'ms', st: ['Diajukan', 'Disetujui', 'Ditolak'].includes(st) ? 'Diajukan' : ppDocSt('A1'), pic: state.ppic.get('A1') || ppGet('pic') });
    if (['Diajukan', 'Disetujui', 'Ditolak'].includes(st) && isoOk(ppGet('tgl_ajuan'))) { a1.start = a1.end = parseDay(ppGet('tgl_ajuan')); a1.fixed = true; }
    const ev = { id: 'E1', grp: 'Pengajuan & evaluasi', nama: 'Evaluasi Kementerian ESDM (estimasi)', kind: 'est', st: st === 'Disetujui' ? 'Lengkap' : '', start: a1.end, end: addMonths(a1.end, Number(ppGet('eval_bln')) || 12), pre: ['A1'] };
    if (st === 'Disetujui' && isoOk(ppGet('tgl_sk'))) ev.end = parseDay(ppGet('tgl_sk'));
    T.set('E1', ev); list.push(ev);
    const sk = { id: 'SK', grp: 'Pengajuan & evaluasi', nama: 'SK perpanjangan terbit (paling lambat sebelum IUP berakhir)', kind: 'ms', st: st === 'Disetujui' ? 'Lengkap' : '', start: ev.end, end: ev.end, pre: ['E1'] };
    T.set('SK', sk); list.push(sk);
    const i26 = rows('izin').find((x) => x.id === 'I26');
    const jEnd = Date.UTC(new Date(W.akhir).getUTCFullYear(), 2, 31);
    if (jEnd > t0) list.push({ id: 'J1', grp: 'Jaminan', nama: 'Tambah jaminan pascatambang hingga 100% (tiap 31 Maret)', kind: 'bar', st: i26 ? stOf(i26) : 'Belum dicek', start: t0, end: jEnd, pre: [] });
    ppInfo('setelah').filter((r) => r.nilai != null).forEach((r) => list.push({ id: r.id, grp: 'Setelah SK', nama: `${r.nama} (≤ ${r.nilai} ${r.satuan})`, kind: 'bar', st: '', start: sk.end, end: sk.end + r.nilai * DAY, pre: ['SK'] }));
    // jalur kritis: telusuri prasyarat yang selesai paling akhir
    const crit = new Set(['SK', 'E1', 'A1']);
    let cur = a1;
    while (cur && !cur.fixed && cur.pre.length) {
      const ps = cur.pre.map((id) => T.get(id)).filter(Boolean).sort((x, y) => y.end - x.end);
      if (!ps.length || ps[0].end <= t0) break;
      cur = ps[0]; crit.add(cur.id);
    }
    return { list, crit, t0, ajuan: a1.end, sk: sk.end, T };
  };

  const ppBanner = (W, opts = {}) => {
    if (!W) return null;
    const ic = { warn: '⚠', red: '⚠', info: 'ℹ', ok: '✓', none: 'ℹ' }[W.lvl];
    const docs = ppInfo('dokumen'); const nd = docs.filter((d) => ppDocDone(d.id)).length;
    const lines = [];
    if (W.st === 'Disetujui') lines.push(`Perbarui tanggal berakhir di Profil kegiatan sesuai SK perpanjangan, lalu ubah jumlah perpanjangan.`);
    else if (W.lvl === 'none') lines.push(`IUP OP berakhir ${fmtD(W.akhir)}. Peringatan muncul mulai ${fmtD(W.warnT)}; jendela pengajuan dibuka ${fmtD(W.open)}.`);
    else lines.push(`IUP OP berakhir ${fmtD(W.akhir)} (sisa ${ymTxt(W.leftM)}). Batas pengajuan perpanjangan ${fmtD(W.batas)} (PP 96/2021 Pasal 59). Dokumen permohonan ${nd}/${docs.length} lengkap.`);
    const go = opts.go ? (() => { const b = el('button', { class: 'cx-btn', type: 'button', text: 'Buka Perpanjangan IUP →' }); b.addEventListener('click', () => showPage('perpanjangan', { scroll: true })); return b; })() : null;
    return el('div', { class: `cx-iup-ban ${W.lvl === 'none' ? 'info' : W.lvl}` }, el('span', { class: 'ic', 'aria-hidden': 'true', text: ic }),
      el('div', null, el('b', { text: W.label }), el('span', { text: lines.join(' ') }), go ? el('div', null, go) : null));
  };

  // Profil: isian masa berlaku IUP OP
  const iupInputs = { sk: $('#iup-sk'), terbit: $('#iup-terbit'), akhir: $('#iup-akhir'), perp: $('#iup-perp'), warn: $('#iup-warn') };
  if (iupInputs.akhir) {
    iupInputs.sk.addEventListener('change', () => dash.setParams({ iup_sk: iupInputs.sk.value.trim() || null }));
    iupInputs.terbit.addEventListener('change', () => {
      const v = iupInputs.terbit.value; const ch = { iup_terbit: v || null };
      if (v && iupInputs.terbit.validity.valid && !iupProf().akhir) ch.iup_akhir = isoDay(new Date(addYears(parseDay(v), 20 + 10 * (Number(iupInputs.perp.value) || 0))));
      dash.setParams(ch);
    });
    iupInputs.akhir.addEventListener('change', () => { if (!iupInputs.akhir.value || iupInputs.akhir.validity.valid) dash.setParams({ iup_akhir: iupInputs.akhir.value || null }); });
    iupInputs.perp.addEventListener('change', () => dash.setParams({ iup_perp: iupInputs.perp.value }));
    iupInputs.warn.addEventListener('change', () => { const n = Number(String(iupInputs.warn.value).replace(',', '.')); dash.setParams({ iup_warn: n > 0 && n <= 10 ? n : null }); });
  }
  const drawIupProfil = () => {
    const step = $('#iup-step'); if (!step) return;
    const P = prof(); const on = IUP_TAHAP.includes(P.tahap); step.hidden = !on; if (!on) return;
    const I = iupProf();
    [['sk', I.sk], ['terbit', I.terbit], ['akhir', I.akhir], ['perp', String(I.perp)], ['warn', String(I.warn)]].forEach(([k, v]) => { const i = iupInputs[k]; if (i !== document.activeElement) i.value = v; });
    const W = ppWin();
    const box = $('#iup-banner');
    box.replaceChildren(W ? ppBanner(W, { go: true }) : el('div', { class: 'cx-iup-ban info' }, el('span', { class: 'ic', text: 'ℹ' }), el('div', null, el('b', { text: 'Isi tanggal berakhir IUP OP' }), el('span', { text: 'Dashboard memberi peringatan bila sisa umur IUP OP di bawah ambang, menampilkan jendela perpanjangan di Kalender, dan mengisi sisa masa berlaku di menu Reklamasi.' }))));
  };
  const drawIupAlert = () => {
    const box = $('#iup-alert'); if (!box) return;
    const W = ppWin();
    const dot = $('#perp-dot'); if (dot) dot.hidden = !(W && ['warn', 'red'].includes(W.lvl));
    if (!W || !(['warn', 'red'].includes(W.lvl) || ['Diajukan', 'Ditolak'].includes(W.st))) { box.replaceChildren(); return; }
    box.replaceChildren(ppBanner(W, { go: true }));
  };

  // tab Status jendela
  const ppNeedProfil = (box) => {
    const P = prof();
    const b = el('button', { class: 'cx-btn', type: 'button', text: 'Buka Profil kegiatan →' }); b.addEventListener('click', () => showPage('profil-kegiatan', { scroll: true }));
    box.replaceChildren(el('div', { class: 'cx-iup-ban info', style: 'grid-column:1/-1' }, el('span', { class: 'ic', text: 'ℹ' }), el('div', null,
      el('b', { text: IUP_TAHAP.includes(P.tahap) ? 'Tanggal berakhir IUP OP belum diisi' : 'Belum berlaku untuk tahap ini' }),
      el('span', { text: IUP_TAHAP.includes(P.tahap) ? 'Isi tanggal terbit dan berakhir IUP OP di Profil kegiatan (langkah 4) untuk memantau perpanjangan.' : 'Pemantauan perpanjangan berlaku setelah perusahaan memegang IUP Operasi Produksi (tahap konstruksi sampai penutupan).' }),
      IUP_TAHAP.includes(P.tahap) ? el('div', null, b) : null)));
  };
  const drawPPTop = () => {
    const box = $('#pp-top'); if (!box || !prep(box, ['perpanjangan_info', 'tahap', 'izin'])) return;
    const W = ppWin();
    ['#pp-line', '#pp-set'].forEach((s) => { const e = $(s); if (e) e.closest('.cx-card').hidden = !W; });
    if (!W) { ppNeedProfil(box); return; }
    const docs = ppInfo('dokumen'); const nd = docs.filter((d) => ppDocDone(d.id)).length; const nb = docs.filter((d) => ['Belum ada', 'Kedaluwarsa'].includes(ppDocSt(d.id))).length;
    const kin = ppInfo('kinerja').map((r) => ppKinSt(r)); const nk = kin.filter((k) => k.st === 'Lengkap').length;
    const pillCls = { warn: 'warn', red: 'red', info: 'info', ok: 'ok', none: 'info' }[W.lvl];
    const daysLeft = dayDiff(W.akhir, W.now), toBatas = dayDiff(W.batas, W.now), toTarget = dayDiff(W.target, W.now);
    const ppl = [];
    if (W.st !== 'Disetujui') ppl.push(`IUP OP berakhir ${fmtD(W.akhir)} (${daysLeft >= 0 ? daysLeft + ' hari lagi' : 'sudah lewat'}).`);
    if (W.st === 'Belum diajukan') ppl.push(`Jendela pengajuan ${W.now >= W.open ? 'terbuka sejak' : 'dibuka'} ${fmtD(W.open)} dan ditutup ${fmtD(W.batas)}.`, toTarget >= 0 ? `Target internal pengajuan ${fmtD(W.target)} (${toTarget} hari lagi).` : `Target internal pengajuan (${fmtD(W.target)}) sudah lewat ${-toTarget} hari.`);
    if (W.st === 'Diajukan') ppl.push(`Diajukan ${isoOk(ppGet('tgl_ajuan')) ? fmtD(parseDay(ppGet('tgl_ajuan'))) : '(tanggal belum diisi)'}; persetujuan diberikan paling lambat sebelum OP berakhir.`);
    if (W.st === 'Disetujui') ppl.push(`SK perpanjangan ${isoOk(ppGet('tgl_sk')) ? fmtD(parseDay(ppGet('tgl_sk'))) : '(tanggal belum diisi)'}. Perbarui tanggal berakhir di Profil kegiatan.`);
    if (W.st === 'Ditolak') ppl.push('Menteri dapat menolak permohonan berdasarkan hasil evaluasi; tanpa perpanjangan, kegiatan OP berhenti saat IUP berakhir.');
    const hero = el('div', { class: 'cx-pp-hero' }, el('span', { class: 'e', text: 'Status masa berlaku IUP OP' }),
      el('div', { class: 't' }, el('span', { text: W.leftM >= 0 ? `Sisa ${ymTxt(W.leftM)}` : 'IUP OP sudah berakhir' }), el('span', { class: `cx-pp-pill ${pillCls}`, text: W.label }), el('span', { class: 'cx-pp-pill mute', text: W.st })),
      el('p', null, ...ppl.flatMap((t, i) => [i ? ' ' : null, el('span', { text: t })])),
      el('small', { text: `Dasar: PP 96/2021 Pasal 59 ayat (1) · jangka waktu IUP OP batubara 20 tahun + 2 × 10 tahun (UU 3/2020 Pasal 47) · sudah diperpanjang ${W.I.perp} kali` }));
    const kpi = (t, v, sub, cls) => el('div', { class: `cx-pp-kpi ${cls || ''}` }, el('span', { text: t }), el('b', { text: v }), el('small', { text: sub }));
    box.replaceChildren(hero, el('div', { class: 'cx-pp-kpis' },
      kpi('Sisa masa IUP OP', W.leftM >= 0 ? `${W.leftM} bulan` : '–', `${Math.max(0, daysLeft)} hari · berakhir ${fmtD(W.akhir)}`, W.lvl === 'warn' ? 'warn' : W.lvl === 'red' ? 'red' : ''),
      kpi('Menuju batas pengajuan', toBatas >= 0 ? `${monthsBetween(W.now, W.batas)} bulan` : 'Lewat', `${Math.max(0, toBatas)} hari · ${fmtD(W.batas)}`, toBatas < 365 ? 'red' : ''),
      kpi('Dokumen permohonan', `${nd} / ${docs.length}`, `${docs.length - nd - nb} belum selesai · ${nb} belum ada`, nd === docs.length ? 'ok' : 'warn'),
      kpi('Kesiapan kinerja', `${nk} / ${kin.length}`, `${kin.filter((k) => ['Belum ada', 'Kedaluwarsa'].includes(k.st)).length} perlu perhatian · ${kin.filter((k) => k.st === 'Belum dicek').length} belum dicek`, nk === kin.length ? 'ok' : '')));
    // garis waktu
    const line = $('#pp-line');
    const x0 = Math.min(W.open, W.warnT), x1 = W.akhir;
    const X = (t) => Math.max(0, Math.min(100, ((t - x0) / (x1 - x0)) * 100));
    const trk = el('div', { class: 'trk' },
      el('span', { style: `width:${X(Math.max(W.warnT, W.open))}%;background:linear-gradient(90deg,#CFE3F7,#B9D6F2)` }),
      el('span', { style: `width:${Math.max(0, X(W.batas) - X(Math.max(W.warnT, W.open)))}%;background:#FFE3A8` }),
      el('span', { style: `width:${X(W.akhir) - X(W.batas)}%;background:#F8C4C0` }));
    const mks = [[W.open, 'Jendela dibuka', '#2563A8', false], [W.warnT, `Peringatan ${fmtYr(W.I.warn)} tahun`, '#B7791F', false], [W.target, 'Target internal', '#8A5A00', false], [W.batas, 'Batas akhir pengajuan', '#B42318', false], [W.akhir, 'IUP OP berakhir', 'var(--color-fg)', false]];
    if (W.now > x0 && W.now < x1) mks.push([W.now, 'Hari ini', '#E5484D', true]);
    mks.sort((a, b) => a[0] - b[0]);
    const parts = [trk];
    if (W.now > x0) parts.push(el('div', { class: 'past', style: `width:${X(W.now)}%` }));
    mks.forEach(([t, lab, c, dash0], i) => {
      const up = i % 2 === 1; const x = X(t);
      parts.push(el('div', { class: 'mk', style: `left:calc(${x}% - 1px);top:${up ? 40 : 18}px;height:${up ? 44 : 66}px;border-left-color:${c};${dash0 ? 'border-left-style:dashed;' : ''}` }));
      const tx = x < 6 ? '0' : x > 94 ? '-100%' : '-50%';
      parts.push(el('div', { class: 'lb', style: `left:${x}%;top:${up ? 0 : 88}px;transform:translateX(${tx});text-align:${x < 6 ? 'left' : x > 94 ? 'right' : 'center'}` }, el('b', { style: `color:${c}`, text: lab }), el('span', { text: fmtD(t) })));
    });
    line.replaceChildren(el('div', { class: 'cx-pp-line' }, ...parts), el('div', { class: 'cx-pp-legend' },
      el('span', null, el('i', { style: 'background:#B9D6F2' }), 'Jendela terbuka'), el('span', null, el('i', { style: 'background:#FFE3A8' }), `Peringatan: sisa < ${fmtYr(W.I.warn)} tahun`), el('span', null, el('i', { style: 'background:#F8C4C0' }), 'Lewat batas pengajuan')));
    // pengaturan
    const set = $('#pp-set');
    const ro = (lab, v, n) => el('label', { class: 'cx-rek-f' }, el('span', { class: 'cx-rek-l', text: lab }), el('span', { class: 'ro' }, v, el('small', { text: n })));
    const sel = (lab, k, opts) => { const s = el('select', { class: 'cx-select' }, ...opts.map((o) => el('option', { value: o, text: o }))); s.value = ppGet(k); s.addEventListener('change', () => ppSet(k, s.value)); return el('label', { class: 'cx-rek-f' }, el('span', { class: 'cx-rek-l', text: lab }), s); };
    const inp = (lab, k, type, attrs = {}) => { const i = el('input', { class: 'cx-input', type, value: state.perp.get(k) || (type === 'number' ? PP_DEF[k] : ''), ...attrs }); i.addEventListener('change', () => ppSet(k, i.value.trim())); return el('label', { class: 'cx-rek-f' }, el('span', { class: 'cx-rek-l', text: lab }), i); };
    const items = [ro('Tanggal berakhir IUP OP', fmtD(W.akhir), 'dari Profil'), ro('Peringatan dini', `${fmtYr(W.I.warn)} tahun`, 'dari Profil'),
      sel('Status permohonan', 'status', PP_STATUS)];
    if (['Diajukan', 'Disetujui', 'Ditolak'].includes(W.st)) items.push(inp('Tanggal pengajuan', 'tgl_ajuan', 'date'));
    if (W.st === 'Disetujui') items.push(inp('Tanggal SK perpanjangan', 'tgl_sk', 'date'));
    items.push(inp('Target internal (bulan sebelum berakhir)', 'target_bln', 'number', { min: 12, max: 60, step: 1 }),
      inp('Estimasi evaluasi pemerintah (bulan)', 'eval_bln', 'number', { min: 1, max: 36, step: 1 }),
      inp('Mulai persiapan', 'mulai', 'date'), inp('PIC perpanjangan', 'pic', 'text', { placeholder: 'mis. Tim Perizinan', autocomplete: 'off' }),
      sel('Kapasitas AMDAL vs rencana masa perpanjangan', 'amdal', PP_AMDAL));
    set.replaceChildren(...items);
  };

  // tab Timeline (Gantt)
  const drawPPGantt = () => {
    const box = $('#pp-gantt'); if (!box || !prep(box, ['perpanjangan_info', 'tahap', 'izin'])) return;
    const W = ppWin(); const tools = $('#pp-gtools'), notes = $('#pp-gnotes');
    if (!W) { ppNeedProfil(box); tools.replaceChildren(); notes.replaceChildren(); return; }
    const S = ppSchedule(W);
    const seg = el('div', { class: 'cx-rek-seg', role: 'radiogroup', 'aria-label': 'Tampilkan' }, ...[['semua', 'Semua tugas'], ['kritis', 'Jalur kritis saja']].map(([v, l]) => {
      const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(state.ppG === v), text: l }); b.addEventListener('click', () => { state.ppG = v; drawPPGantt(); }); return b; }));
    tools.replaceChildren(seg);
    let list = S.list.slice();
    if (state.ppG === 'kritis') list = list.filter((o) => S.crit.has(o.id));
    const a = Math.min(S.t0, W.now) - 20 * DAY;
    const b = Math.max(W.akhir, ...list.map((o) => o.end)) + 35 * DAY;
    const X = (t) => Math.max(0, Math.min(100, ((t - a) / (b - a)) * 100));
    const months = []; let d = new Date(a); let mt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    while (mt < b) { months.push(mt); d = new Date(mt); mt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); }
    const step = months.length > 30 ? 6 : 3;
    const grid = months.map((m) => el('div', { class: `cx-pp-grid ${new Date(m).getUTCMonth() === 0 ? 'y' : ''}`, style: `left:${X(m)}%` }));
    const heads = months.filter((m) => new Date(m).getUTCMonth() % step === 0).map((m) => { const dd = new Date(m); return el('span', { class: `cx-pp-mo ${dd.getUTCMonth() === 0 ? 'y' : ''}`, style: `left:${X(m)}%`, text: `${BULAN[dd.getUTCMonth()]}${dd.getUTCMonth() === 0 ? ' ' + dd.getUTCFullYear() : ''}` }); });
    const VL = [[W.now, 'Hari ini', '#E5484D', true]];
    if (W.st === 'Belum diajukan') VL.push([W.target, 'Target internal', '#8A5A00', false]);
    VL.push([W.batas, 'Batas pengajuan', '#B42318', false], [W.akhir, 'IUP OP berakhir', 'var(--color-fg)', false]);
    const vl = VL.map(([t, , c, dsh]) => el('div', { class: `cx-pp-vl ${dsh ? 'dash' : ''}`, style: `left:${X(t)}%;border-left-color:${c}` }));
    const vlab = VL.map(([t, l, c], i) => { const x = X(t); return el('span', { class: 'cx-pp-vlab', style: `left:${x}%;color:${c};transform:translateX(${x < 8 ? '0' : x > 92 ? '-100%' : '-50%'});top:${24 + (i % 2) * 0}px`, text: l }); });
    const COL = { Lengkap: 'var(--color-ok)', 'Tidak berlaku': 'var(--color-ok)', Disiapkan: '#D9A23A', Diajukan: '#3B82C4', 'Belum ada': '#C0392B', Kedaluwarsa: '#8E2A20', 'Belum dicek': '#98A2B3' };
    const rowsEl = []; let lastG = null;
    list.forEach((o) => {
      if (o.grp !== lastG) { rowsEl.push(el('div', { class: 'cx-pp-gr grp' }, el('span', { text: o.grp }), el('span'))); lastG = o.grp; }
      const c = S.crit.has(o.id);
      const tag = c ? el('span', { class: 'cx-pp-tag crit', text: 'kritis' }) : o.kind === 'cond' ? el('span', { class: 'cx-pp-tag cond', text: 'bila perlu' }) : o.kind === 'est' ? el('span', { class: 'cx-pp-tag est', text: 'estimasi' }) : null;
      const sub = [o.pic, o.st, o.kind === 'ms' ? fmtD(o.end) : `${fmtD(o.start)} – ${fmtD(o.end)}`].filter(Boolean).join(' · ');
      let mark;
      if (o.kind === 'ms') mark = el('span', { class: `cx-pp-ms ${c ? 'crit' : ''}`, style: `left:${X(o.end)}%;background:${c ? '#1F2A44' : COL[o.st] || '#98A2B3'}`, title: `${o.nama} · ${fmtD(o.end)}` });
      else mark = el('span', { class: `cx-pp-bar ${c && o.kind === 'bar' ? 'crit' : ''} ${o.kind}`, style: `left:${X(o.start)}%;width:${Math.max(0.5, X(o.end) - X(o.start))}%;background:${c ? '#1F2A44' : COL[o.st] || '#98A2B3'}`, title: `${o.nama} · ${fmtD(o.start)} – ${fmtD(o.end)}` });
      rowsEl.push(el('div', { class: 'cx-pp-gr' }, el('div', { class: 'cx-pp-gl' }, el('span', null, el('span', { class: 'id', text: o.id }), o.nama, tag), el('small', { text: sub })), el('div', { class: 'cx-pp-gt' }, mark)));
    });
    const overlay = el('div', { style: 'position:absolute;top:0;bottom:0;left:20rem;right:14px;pointer-events:none' }, ...grid, ...vl);
    const head = el('div', { class: 'cx-pp-gr head' }, el('span', { class: 'cx-pp-gl', text: 'Tugas · PIC · status' }), el('div', { class: 'cx-pp-gt' }, ...heads, ...vlab));
    const g = el('div', { class: 'cx-pp-g', role: 'img', 'aria-label': `Gantt perpanjangan IUP OP: pengajuan diperkirakan ${fmtD(S.ajuan)}, SK diperkirakan ${fmtD(S.sk)}` }, head, el('div', { style: 'position:relative' }, overlay, ...rowsEl));
    box.replaceChildren(el('div', { class: 'cx-rm-scroll' }, el('div', { style: 'min-width:760px' }, g)),
      el('div', { class: 'cx-pp-legend', style: 'margin-top:10px' },
        el('span', null, el('i', { style: 'background:#1F2A44;outline:2px solid #C0392B' }), 'Jalur kritis'), el('span', null, el('i', { style: 'background:#D9A23A' }), 'Disiapkan'),
        el('span', null, el('i', { style: 'background:#C0392B' }), 'Belum ada'), el('span', null, el('i', { style: 'background:#98A2B3' }), 'Belum dicek'),
        el('span', null, el('i', { style: 'background:repeating-linear-gradient(135deg,rgba(31,42,68,.55) 0 4px,rgba(31,42,68,.2) 4px 8px)' }), 'Estimasi evaluasi pemerintah'),
        el('span', null, el('i', { style: 'background:rgba(192,57,43,.2);outline:1.5px dashed #C0392B' }), 'Kondisional')));
    // catatan
    const critNames = S.list.filter((o) => S.crit.has(o.id) && !['E1', 'SK'].includes(o.id)).sort((x, y) => x.end - y.end).map((o) => o.id === 'A1' ? 'pengajuan OSS' : (ppInfo('dokumen').find((d) => d.id === o.id) || o).nama.toLowerCase());
    const late = dayDiff(S.ajuan, W.target), lateB = dayDiff(S.ajuan, W.batas), skLate = dayDiff(S.sk, W.akhir);
    let risk;
    if (W.st !== 'Belum diajukan') risk = `Permohonan berstatus ${W.st.toLowerCase()}. ${skLate > 0 ? `Dengan estimasi evaluasi ${ppGet('eval_bln')} bulan, SK baru terbit ${fmtD(S.sk)}, setelah IUP berakhir; koordinasikan dengan evaluator.` : `SK diperkirakan ${fmtD(S.sk)}, sebelum IUP berakhir.`}`;
    else if (lateB > 0) risk = `Pengajuan diperkirakan ${fmtD(S.ajuan)}, ${lateB} hari lewat batas pengajuan ${fmtD(W.batas)}. Percepat tugas di jalur kritis atau kerjakan paralel.`;
    else if (late > 0) risk = `Pengajuan diperkirakan ${fmtD(S.ajuan)}, ${late} hari lewat target internal tetapi masih sebelum batas ${fmtD(W.batas)}.`;
    else risk = `Pengajuan diperkirakan ${fmtD(S.ajuan)}, ${-late} hari sebelum target internal ${fmtD(W.target)}.`;
    if (ppGet('amdal') === 'Belum dicek' && W.st === 'Belum diajukan') risk += ' Bila kapasitas di rencana kerja melebihi AMDAL, adendum lingkungan (± 9 bulan) harus selesai lebih dulu dan akan menggeser pengajuan.';
    const card = (h, t, tone) => el('div', { class: 'cx-pp-kc', 'data-st': tone }, el('div', { class: 'h' }, el('span', { text: h })), el('span', { class: 'd', style: 'color:var(--color-fg);line-height:1.45', text: t }));
    notes.replaceChildren(
      card('Jalur kritis', critNames.length ? `${critNames.join(' → ').replace(/^./, (c) => c.toUpperCase())} → evaluasi → SK. Mempercepat tugas di jalur ini memajukan tanggal pengajuan.` : 'Semua dokumen sudah lengkap; pengajuan bisa dilakukan sekarang.', 'Belum dicek'),
      card('Risiko jadwal', risk, lateB > 0 || skLate > 0 ? 'Belum ada' : late > 0 ? 'Disiapkan' : 'Lengkap'),
      card('Asumsi', `Durasi penyiapan dokumen adalah estimasi (ubah di tab Dokumen permohonan). Regulasi tidak menetapkan lama evaluasi; persetujuan diberikan paling lambat sebelum OP berakhir. Estimasi evaluasi ${ppGet('eval_bln')} bulan bisa diubah di tab Status jendela.`, 'Belum dicek'));
  };

  // tab Dokumen permohonan
  const drawPPDocs = () => {
    const tb = $('#pp-doc'); if (!tb || !prep($('#pp-docbar'), ['perpanjangan_info', 'izin'])) return;
    const docs = ppInfo('dokumen');
    const cnt = (ss) => docs.filter((d) => ss.includes(ppDocSt(d.id))).length;
    const parts = [['Lengkap', ['Lengkap', 'Tidak berlaku'], '#2E9D62'], ['Diajukan / disiapkan', ['Diajukan', 'Disiapkan'], '#D9A23A'], ['Belum ada', ['Belum ada', 'Kedaluwarsa'], '#C0392B'], ['Belum dicek', ['Belum dicek'], '#98A2B3']].map(([l, ss, c]) => [l, cnt(ss), c]).filter((x) => x[1]);
    const W = ppWin();
    $('#pp-docbar').replaceChildren(el('div', { class: 'cx-pp-docbar', role: 'img', 'aria-label': parts.map(([l, n]) => `${l} ${n}`).join(', ') }, ...parts.map(([, n, c]) => el('span', { style: `flex:${n};background:${c}`, text: String(n) }))),
      el('div', { class: 'cx-pp-legend' }, ...parts.map(([l, n, c]) => el('span', null, el('i', { style: `background:${c}` }), `${l} ${n}`)), W && W.st === 'Belum diajukan' ? el('span', { style: 'margin-left:auto;font-weight:600;color:var(--color-fg)', text: `Target internal pengajuan: ${fmtD(W.target)}` }) : null));
    const trs = []; let lastG = null;
    docs.forEach((d, i) => {
      if (d.grup !== lastG) { trs.push(el('tr', { class: 'g' }, el('td', { colspan: 7, text: d.grup }))); lastG = d.grup; }
      const s = el('select', { class: 'cx-st', 'data-st': ppDocSt(d.id), 'aria-label': 'Status ' + d.nama }, ...STATUSES.map((x) => el('option', { value: x, text: x })));
      s.value = ppDocSt(d.id); s.addEventListener('change', () => { if (s.value === 'Belum dicek') state.pdoc.delete(d.id); else state.pdoc.set(d.id, s.value); renderAll(); });
      const pi = el('input', { class: 'cx-input', type: 'text', value: state.ppic.get(d.id) || '', 'aria-label': 'PIC ' + d.nama, autocomplete: 'off' });
      pi.addEventListener('change', () => { const v = pi.value.trim(); if (v) state.ppic.set(d.id, v); else state.ppic.delete(d.id); });
      const ti = el('input', { class: 'cx-input', type: 'date', value: state.ptgt.get(d.id) || '', 'aria-label': 'Target ' + d.nama });
      ti.addEventListener('change', () => { if (ti.value) state.ptgt.set(d.id, ti.value); else state.ptgt.delete(d.id); renderAll(); });
      const du = el('input', { class: 'cx-input', type: 'number', min: 0, max: 720, step: 1, value: state.pdur.has(d.id) ? state.pdur.get(d.id) : d.durasi, 'aria-label': 'Estimasi hari ' + d.nama, disabled: d.id === 'A1' });
      du.addEventListener('change', () => { const n = Math.round(Number(du.value)); if (Number.isFinite(n) && n >= 0 && n !== d.durasi) state.pdur.set(d.id, n); else state.pdur.delete(d.id); renderAll(); });
      const iz = d.izin ? rows('izin').find((x) => x.id === d.izin) : null;
      const tv = state.ptgt.get(d.id); const lateT = W && W.st === 'Belum diajukan' && tv && parseDay(tv) > W.target && !ppDocDone(d.id);
      trs.push(el('tr', null, el('td', { class: 'cx-muted', text: d.id }),
        el('td', null, el('b', { text: d.nama }), el('div', { class: 'cx-small cx-muted', text: d.dasar + (d.verifikasi ? ' · cek ulang ke teks regulasi' : '') })),
        el('td', null, s), el('td', null, pi), el('td', null, ti, lateT ? el('div', { class: 'cx-small', style: 'color:var(--color-bad);font-weight:600', text: 'Lewat target internal' }) : null), el('td', null, du),
        el('td', null, iz ? [el('span', { text: `${iz.singkat} (${iz.id})` }), el('div', { class: 'cx-small cx-muted', text: stOf(iz) })] : el('span', { class: 'cx-muted', text: '–' }))));
    });
    tb.replaceChildren(...trs);
    $('#pp-docnote').textContent = 'Daftar disusun dari PP 96/2021 Pasal 59 ayat (4) dan checklist Ditjen Minerba. PP 96/2021 telah diubah oleh PP 25/2024 dan PP 39/2025; cocokkan dengan teks terbaru di JDIH sebelum pengajuan.';
  };

  // tab Kesiapan kinerja
  const drawPPKin = () => {
    const box = $('#pp-kin'); if (!box || !prep(box, ['perpanjangan_info', 'izin', 'permen17'])) return;
    const ks = ppInfo('kinerja').map((r) => ({ r, ...ppKinSt(r) }));
    box.replaceChildren(...ks.map(({ r, st, note, src }) => {
      let ctl = null;
      if (r.sumber === 'manual') { const s = el('select', { class: 'cx-st', 'data-st': st, 'aria-label': r.nama }, ...PP_MANUAL.map((x) => el('option', { value: x, text: { 'Belum dicek': 'Belum dicek', Lengkap: 'Terpenuhi', 'Belum ada': 'Belum terpenuhi' }[x] }))); s.value = st; s.addEventListener('change', () => ppSet(r.id, s.value)); ctl = s; }
      return el('div', { class: 'cx-pp-kc', 'data-st': st }, el('div', { class: 'h' }, el('span', { text: r.nama }), ctl || el('span', { class: 'cx-st', 'data-st': st, style: 'font-size:12px;padding:2px 8px;border-radius:999px;white-space:nowrap', text: st })),
        el('span', { class: 'd', text: r.deskripsi }), el('span', { class: 'n', text: note }), el('span', { class: 's cx-muted', text: `Sumber: ${src}` }));
    }));
    const risks = [];
    const W = ppWin();
    const k = (id) => ks.find((x) => x.r.id === id) || {};
    if (k('K8').st !== 'Lengkap') risks.push(['Sanksi administratif aktif belum dipastikan.', k('K8').st === 'Belum ada' ? 'Tutup peringatan atau penghentian sementara yang masih aktif dan simpan bukti penutupannya sebelum pengajuan.' : 'Pastikan tidak ada peringatan tertulis atau penghentian sementara yang belum ditutup.']);
    if (k('K3').st !== 'Lengkap') risks.push(['Kapasitas di persetujuan lingkungan belum dipastikan.', 'Bila rencana masa perpanjangan melebihi kapasitas AMDAL, adendum lingkungan harus selesai sebelum pengajuan.']);
    if (k('K5').st !== 'Lengkap') risks.push(['Jaminan pascatambang belum lengkap.', W ? `Jaminan harus 100% pada tahun terakhir IUP OP (${new Date(W.akhir).getUTCFullYear()}); masukkan tambahan penempatan ke anggaran.` : 'Jaminan harus 100% pada tahun terakhir IUP OP.']);
    if (k('K1').st !== 'Lengkap') risks.push(['Bukti pelunasan PNBP 3 tahun belum lengkap.', 'Bukti pelunasan iuran tetap dan iuran produksi 3 tahun terakhir adalah dokumen wajib permohonan.']);
    if (k('K2').st !== 'Lengkap') risks.push(['Ketepatan laporan berkala belum dicek.', 'Kinerja pelaporan ikut dievaluasi; kumpulkan bukti penyampaian laporan 3 tahun terakhir.']);
    $('#pp-risk').replaceChildren(...(risks.length ? risks.slice(0, 3).map(([a, b], i) => el('div', { class: 'cx-pp-risk' }, el('b', { class: 'n', text: String(i + 1).padStart(2, '0') }), el('div', null, el('b', { text: a + ' ' }), b)))
      : [el('p', { class: 'cx-muted', text: 'Semua indikator kinerja terpenuhi.' })]));
  };

  // tab Setelah perpanjangan
  const drawPPAfter = () => {
    const box = $('#pp-after'); if (!box || !prep(box, ['perpanjangan_info', 'tahap', 'izin'])) return;
    const W = ppWin(); const S = W ? ppSchedule(W) : null;
    const skKnown = W && W.st === 'Disetujui' && isoOk(ppGet('tgl_sk'));
    const sk = skKnown ? parseDay(ppGet('tgl_sk')) : S ? S.sk : null;
    $('#pp-after-note').textContent = skKnown ? `Dihitung dari tanggal SK perpanjangan ${fmtD(sk)}.` : sk ? `Tanggal di bawah memakai perkiraan SK ${fmtD(sk)} dari tab Timeline; isi tanggal SK di tab Status jendela setelah terbit.` : 'Isi tanggal berakhir IUP OP di Profil kegiatan untuk menghitung tanggal.';
    const steps = [{ when: 'Hari 0', nama: 'SK perpanjangan IUP OP terbit', dasar: 'PP 96/2021 Pasal 59 ayat (5)', d: sk }]
      .concat(ppInfo('setelah').map((r) => ({ when: r.nilai != null ? `≤ ${r.nilai} ${r.satuan}` : r.satuan.charAt(0).toUpperCase() + r.satuan.slice(1), nama: r.nama, dasar: r.dasar, d: r.nilai != null && sk ? sk + r.nilai * DAY : null })));
    box.replaceChildren(...steps.map((s, i) => el('div', { class: 'cx-chain-step' },
      el('div', { class: 'cx-chain-card' }, el('span', { class: `cx-chain-when ${i === 0 ? 'first' : ''}`, text: s.when }), el('b', { text: s.nama }), s.d ? el('span', { class: 'cx-chain-date', text: (skKnown ? '' : '± ') + fmtD(s.d) }) : null, el('small', { text: s.dasar })),
      i < steps.length - 1 ? el('span', { class: 'cx-chain-arrow', 'aria-hidden': 'true' }, icon('M5 12h14M13 6l6 6-6 6', 18)) : null)));
    const akhirTxt = W ? fmtD(W.akhir) : 'tanggal berakhir';
    const fc = (h, t) => el('div', { class: 'cx-pp-kc' }, el('div', { class: 'h' }, el('span', { text: h })), el('span', { class: 'd', style: 'line-height:1.45', text: t }));
    $('#pp-fail').replaceChildren(fc('Kegiatan OP berhenti saat IUP berakhir', `Tidak ada dasar hukum untuk menambang atau menjual setelah ${akhirTxt}.`),
      fc('Kewajiban pascatambang tetap berjalan', 'Pascatambang diselesaikan setelah IUP OP berakhir; jaminan pascatambang 100% harus sudah ditempatkan.'),
      fc('Laporan akhir tahap OP', 'Wajib disampaikan sekali di akhir tahap Operasi Produksi (ada di Checklist izin).'));
  };
  const drawPerp = () => { drawPPTop(); drawPPGantt(); drawPPDocs(); drawPPKin(); drawPPAfter(); };

  const drawVisible = () => {
    if (state.page === 'peta' && visible('#graphbox')) drawGraph();
    if (state.page === 'kalender' && visible('#year')) drawYear();
    if (state.page === 'timeline' && visible('#gantt')) drawTimeline();
  };

  const renderAll = () => {
    drawStages(); drawConds();
    if (startIn !== document.activeElement) showStart();
    drawQuick(); drawLive();
    drawSummary(); drawSorotan();
    syncFilterUi(); drawTable(); drawProgress(); drawDetail();
    drawRecurring();
    drawBind(); drawImpact();
    drawRkDocs(); drawSyarat(); drawEval(); drawSkenarioSel(); drawLapIsi(); drawP17(); drawP17Sum(); drawGates('#after', true);
    drawDeadlines();
    drawRegStatus(); drawRegTable();
    drawPort(); drawRek(); drawReg442(); drawIupProfil(); drawIupAlert(); drawPerp(); applySub(state.page); drawTop();
    drawVisible();
  };

  let first = true;
  dash.onData(() => {
    renderAll();
    if (LANG === 'en') trTree(i18nRoot());
    if (first && allOk('izin', 'relasi', 'sanksi', 'regulasi', 'kalender', 'eskalasi', 'syarat_rkab', 'tahap', 'kondisi', 'dokumen_rkab', 'aspek_rkab', 'permen17', 'skenario_rkab', 'dokumen_pelabuhan', 'pelabuhan_info', 'sbr', 'reklamasi_info', 'perpanjangan_info')) {
      first = false;
      const h = location.hash.slice(1);
      if (h && $$('.cx-page').some((p) => p.id === h)) showPage(h);
    }
  });
})();
