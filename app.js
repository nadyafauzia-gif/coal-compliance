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

  const STATUSES = ['Belum dicek', 'Lengkap', 'Proses', 'Belum ada', 'Tidak berlaku'];
  const state = {
    page: 'ringkasan', sel: 'I28', gsel: null,
    q: '', fase: '', sifat: '', rkab: false, all: false, tlOpen: false,
    status: window.persistMap('status'), docs: window.persistMap('docs'), dur: window.persistMap('dur'),
  };
  const stOf = (r) => state.status.get(r.id) || r.status_awal || 'Belum dicek';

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
        stat('Belum ada / proses', fmtInt(st('Belum ada') + st('Proses')), `${st('Belum dicek')} belum dicek`, st('Belum ada') ? 'bad' : st('Proses') ? 'warn' : ''),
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
    }) : [el('p', { class: 'cx-ready ok', text: open.length ? 'Lengkapi prasyarat yang berstatus Proses terlebih dahulu.' : 'Tidak ada langkah tersisa untuk tahap ini.' })]));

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
    const segs = [['Lengkap', 'var(--color-ok)'], ['Proses', 'var(--color-warn)'], ['Belum ada', 'var(--color-bad)']];
    const bar = el('div', { class: 'cx-prog-bar', role: 'img', 'aria-label': 'Kemajuan kelengkapan' },
      ...segs.map(([s, c]) => el('span', { style: `width:${(cnt(s) / n) * 100}%;background:${c}` })));
    const txt = el('div', { class: 'cx-prog-txt' },
      el('span', null, el('b', { class: 'n', text: `${cnt('Lengkap') + cnt('Tidak berlaku')}/${items.length}` }), ` lengkap untuk tahap ${t ? t.nama.toLowerCase() : ''}`),
      el('span', { text: `${cnt('Proses')} proses` }), el('span', { text: `${cnt('Belum ada')} belum ada` }), el('span', { text: `${cnt('Belum dicek')} belum dicek` }));
    const blockers = items.filter((r) => ['Belum ada', 'Proses'].includes(stOf(r)));
    let ready;
    if (blockers.length) {
      ready = el('div', { class: 'cx-ready bad' }, el('b', { text: `Belum ${t ? t.siap : 'siap'}. ` }), 'Masih kurang: ',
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
      const lines = wrapText(r.singkat, maxChars);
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
    const s = el('select', { class: 'cx-st', 'data-st': { Patuh: 'Lengkap', Sebagian: 'Proses', 'Belum patuh': 'Belum ada', 'Tidak berlaku': 'Tidak berlaku' }[p17St(row)] || 'Belum dicek', 'aria-label': `Penilaian ${row.pasal}` },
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
    rkab: 'Kepmen ESDM 341.K/2025 & Permen ESDM 17/2025', pelabuhan: 'Permenhub PM 52/2021', reklamasi: 'Jaminan & standar biaya reklamasi · Kepmen ESDM 442.K/2026', kalender: 'Tenggat & laporan',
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
  const REK_SAMPLE = { zone: 'darat', prov: 'Kalimantan Utara', start: '2027', method: 'akhir', a0: '20', a1: '25', a2: '30', a3: '25', a4: '20', dijamin: '60', nilai: '9000', belum: '15', sisa: '8' };
  const REK_IN = ['a0', 'a1', 'a2', 'a3', 'a4', 'dijamin', 'nilai', 'belum', 'sisa'];
  const rekGet = (k) => (state.rek.has(k) ? state.rek.get(k) : REK_SAMPLE[k]);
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
    const terbit = tersusTerbit();
    const listItems = [];
    const lane = (ln) => {
      const items = [];
      if (ln.name !== 'Pelabuhan') {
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
      el('div', null, el('b', { text: it.label }), el('small', { text: `${it.lane.name}${it.r ? ' · ' + it.r.dasar : ''}` })))));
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
    drawPort(); drawRek(); drawReg442(); applySub(state.page); drawTop();
    drawVisible();
  };

  let first = true;
  dash.onData(() => {
    renderAll();
    if (first && allOk('izin', 'relasi', 'sanksi', 'regulasi', 'kalender', 'eskalasi', 'syarat_rkab', 'tahap', 'kondisi', 'dokumen_rkab', 'aspek_rkab', 'permen17', 'skenario_rkab', 'dokumen_pelabuhan', 'pelabuhan_info', 'sbr', 'reklamasi_info')) {
      first = false;
      const h = location.hash.slice(1);
      if (h && $$('.cx-page').some((p) => p.id === h)) showPage(h);
    }
  });
})();
