// Work Journal & Kho kiến thức — giao diện chung, đọc dữ liệu từ data/index.js
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = MD.esc;
  let WJ = window.WJ;

  // ---------- Ngày tháng ----------
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dmy = s => s.split('-').reverse().join('/');
  const dm = s => { const p = s.split('-'); return p[2] + '/' + p[1]; };
  const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const wd = s => WD[parse(s).getDay()];
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  function weekKey(s) {
    const [y, m, d] = s.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-W' + pad(Math.ceil(((t - y0) / 864e5 + 1) / 7));
  }
  function weekRange(key) {
    const [y, w] = key.split('-W').map(Number);
    const j = new Date(y, 0, 4);
    j.setDate(j.getDate() - ((j.getDay() + 6) % 7) + (w - 1) * 7);
    const start = ymd(j);
    return { start, end: addDays(start, 6) };
  }

  // ---------- Nhãn ----------
  const STATUS = { done: 'Hoàn thành', doing: 'Đang xử lý', blocked: 'Bị chặn' };
  const PSTATUS = { active: 'Đang chạy', planned: 'Dự kiến', paused: 'Tạm dừng', done: 'Hoàn tất' };
  const BSTATUS = { open: 'Chưa hoàn thành', done: 'Hoàn thành' };
  const CTYPE = { added: 'Thêm mới', fixed: 'Sửa lỗi', improved: 'Nâng cấp', other: 'Khác' };

  const ICON = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    daily: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    weekly: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h9M7.5 17.5h5"/>',
    projects: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
    backlog: '<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    kb: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    changelog: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    print: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  };
  const icon = (n, c) => `<svg class="ic ${c || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

  // ---------- Dữ liệu ----------
  let daily, weekly, PROJ, CAT;
  function prepare() {
    daily = WJ.reports.filter(r => r.type === 'daily');
    weekly = WJ.reports.filter(r => r.type === 'weekly');
    PROJ = Object.fromEntries(WJ.projects.map(p => [p.id, p]));
    CAT = (WJ.config && WJ.config.categories) || {};
  }
  const pName = id => (PROJ[id] ? PROJ[id].title : id);
  const catName = c => CAT[c] || c;

  // Tìm kiếm không phân biệt dấu (giữ nguyên độ dài chuỗi để cắt đoạn trích)
  function fold(s) {
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const b = s[i].normalize('NFD')[0];
      o += b === 'đ' || b === 'Đ' ? 'd' : b;
    }
    return o.toLowerCase();
  }
  const terms = q => fold(q.normalize('NFC')).split(/\s+/).filter(Boolean);
  function hay(it) {
    if (!it._h) it._h = fold([it.title, it.summary, (it.tags || []).join(' '), it.body || it.text || ''].join(' \n ').normalize('NFC'));
    return it._h;
  }
  const hasAll = (it, ts) => { const h = hay(it); return ts.every(t => h.includes(t)); };

  function highlight(text, ts) {
    if (!ts.length) return esc(text);
    const f = fold(text), marks = [];
    for (const t of ts) { let i = f.indexOf(t); while (i !== -1) { marks.push([i, i + t.length]); i = f.indexOf(t, i + t.length); } }
    marks.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0;
    for (const [a, b] of marks) {
      if (b <= pos) continue;
      const s = Math.max(a, pos);
      out += esc(text.slice(pos, s)) + '<mark>' + esc(text.slice(s, b)) + '</mark>';
      pos = b;
    }
    return out + esc(text.slice(pos));
  }
  function markIn(root, ts) {
    if (!ts.length) return;
    const nodes = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (!/^(SCRIPT|STYLE|MARK)$/.test(w.currentNode.parentNode.nodeName)) nodes.push(w.currentNode);
    for (const n of nodes) {
      const html = highlight(n.nodeValue, ts);
      if (html.includes('<mark>')) { const span = document.createElement('span'); span.innerHTML = html; n.replaceWith(...span.childNodes); }
    }
  }

  // ---------- Thành phần giao diện nhỏ ----------
  // plain=true: dùng span thay vì link (không được lồng <a> trong <a>)
  const chips = (ids, plain) => (ids || []).map(id => PROJ[id] && !plain
    ? `<a class="chip" href="#/projects/${esc(id)}">${esc(PROJ[id].title)}</a>` : `<span class="chip">${esc(PROJ[id] ? PROJ[id].title : id)}</span>`).join('');
  const tagChips = t => (t || []).map(x => `<span class="chip tag">#${esc(x)}</span>`).join('');
  const pill = (cls, label) => `<span class="pill ${cls}">${esc(label)}</span>`;
  const statusPill = s => pill('s-' + s, STATUS[s] || s);
  const privBadge = it => (it.private ? pill('s-priv', 'Riêng tư') : '');
  const empty = html => `<div class="empty">${html}</div>`;
  function pageHead(title, sub, actions) {
    return `<header class="page-h"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${actions ? `<div class="acts">${actions}</div>` : ''}</header>`;
  }
  function counts(c) {
    const p = [];
    if (c.done) p.push(`${c.done} xong`);
    if (c.doing) p.push(`${c.doing} đang làm`);
    if (c.issues) p.push(`${c.issues} tồn đọng`);
    return p.join(' · ');
  }
  const ageText = b => {
    if (b.status === 'done') return b.resolved ? 'Xong ' + dm(b.resolved) : 'Đã xong';
    const n = daysBetween(b.firstSeen, today());
    return n <= 0 ? 'Hôm nay' : n + ' ngày';
  };

  // ---------- Bộ lọc ----------
  const F = {
    daily: { q: '', time: 'all', from: '', to: '', project: '', status: '' },
    weekly: { q: '', time: 'all', from: '', to: '', project: '' },
    backlog: { q: '', time: 'all', from: '', to: '', project: '', status: 'open' },
    changelog: { q: '', time: 'all', from: '', to: '', project: '', type: '' },
    kb: { q: '', category: '', tag: '' },
  };
  const FDEFAULT = JSON.parse(JSON.stringify(F));
  const TIME_OPTS = [['all', 'Mọi lúc'], ['week', 'Tuần này'], ['month', 'Tháng này'], ['30d', '30 ngày qua'], ['custom', 'Tùy chọn…']];

  function timeOk(start, f, end) {
    const e = end || start, t = today();
    if (f.time === 'week') { const r = weekRange(weekKey(t)); return e >= r.start && start <= r.end; }
    if (f.time === 'month') return e >= t.slice(0, 7) + '-01' && start <= t.slice(0, 7) + '-31';
    if (f.time === '30d') return e >= addDays(t, -29) && start <= t;
    if (f.time === 'custom') return (!f.from || e >= f.from) && (!f.to || start <= f.to);
    return true;
  }

  function filterBar(key, spec) {
    const f = F[key];
    const sel = (name, label, opts) => `<label class="fld"><span>${label}</span><select data-f="${name}">` +
      opts.map(([v, l]) => `<option value="${esc(v)}"${String(f[name]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('') + '</select></label>';
    let h = '<div class="fbar">';
    for (const s of spec) {
      if (s === 'q') h += `<label class="fld grow"><span>Từ khóa</span><input type="search" data-f="q" placeholder="Lọc theo nội dung…" value="${esc(f.q)}"></label>`;
      else if (s === 'time') {
        h += sel('time', 'Thời gian', TIME_OPTS) +
          `<span class="range${f.time === 'custom' ? '' : ' hide'}"><label class="fld"><span>Từ</span><input type="date" data-f="from" value="${esc(f.from)}"></label>` +
          `<label class="fld"><span>Đến</span><input type="date" data-f="to" value="${esc(f.to)}"></label></span>`;
      } else if (s === 'project') h += sel('project', 'Dự án', [['', 'Tất cả dự án']].concat(WJ.projects.map(p => [p.id, p.title])));
      else if (s === 'status:daily') h += sel('status', 'Trạng thái', [['', 'Tất cả']].concat(Object.entries(STATUS)));
      else if (s === 'status:backlog') h += sel('status', 'Trạng thái', [['', 'Tất cả'], ['open', 'Đang mở'], ['done', 'Đã xong']]);
      else if (s === 'type') h += sel('type', 'Loại', [['', 'Tất cả']].concat(Object.entries(CTYPE)));
      else if (s === 'category') h += sel('category', 'Chuyên mục', [['', 'Tất cả']].concat(Object.keys(CAT).map(c => [c, CAT[c]])));
      else if (s === 'tag') {
        const tags = [...new Set(WJ.knowledge.flatMap(k => k.tags))].sort();
        h += sel('tag', 'Thẻ', [['', 'Tất cả']].concat(tags.map(t => [t, '#' + t])));
      }
    }
    return h + '<button type="button" class="btn ghost" data-reset>Xóa lọc</button></div>';
  }
  function mountFilters(host, key, spec, onChange) {
    host.innerHTML = filterBar(key, spec);
    const f = F[key];
    host.addEventListener('input', e => {
      const name = e.target.dataset.f;
      if (!name) return;
      f[name] = e.target.value;
      if (name === 'time') $('.range', host).classList.toggle('hide', f.time !== 'custom');
      onChange();
    });
    $('[data-reset]', host).addEventListener('click', () => { F[key] = JSON.parse(JSON.stringify(FDEFAULT[key])); route(); });
  }

  // ---------- Hàng danh sách báo cáo ----------
  function reportRow(r, q) {
    const ts = q ? terms(q) : [];
    const isW = r.type === 'weekly';
    const left = isW
      ? `<b>${esc(r.id.slice(-3))}</b><span>${esc(dm(r.start) + '–' + dm(r.end))}</span>`
      : `<b>${esc(r.date.slice(8))}</b><span>${esc(WD_SHORT[parse(r.date).getDay()])} · Th${esc(String(+r.date.slice(5, 7)))}</span>`;
    return `<a class="row" href="#/${r.type}/${esc(r.id)}">
      <div class="row-d">${left}</div>
      <div class="row-m"><div class="row-t">${highlight(r.title, ts)}${r.auto ? ' ' + pill('s-auto', 'Tự tổng hợp') : ''} ${privBadge(r)}</div>
        <div class="row-s">${highlight(r.summary || '', ts)}</div>
        <div class="chips">${chips(r.projects, true)}</div></div>
      <div class="row-r">${statusPill(r.status)}<span class="muted sm">${esc(counts(r.counts))}</span></div></a>`;
  }
  function grouped(list, keyFn, labelFn, rowFn) {
    let h = '', cur = null;
    for (const it of list) {
      const k = keyFn(it);
      if (k !== cur) { cur = k; h += `<h2 class="grp">${esc(labelFn(k))}</h2>`; }
      h += rowFn(it);
    }
    return h;
  }

  // ---------- Điều hướng & khung ----------
  // Chế độ chỉ xem: bản đăng lên GitHub Pages chỉ cho đọc báo cáo; bản trên máy (localhost/file) giữ đủ chức năng sửa.
  const viewerMode=!(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname));
  if(viewerMode)document.documentElement.dataset.viewer='1';
  const VIEWER_ROUTES=new Set(['daily','weekly','calendar','today','projects','kb','kb-tgd','changelog','search']);
  function viewerClean(root){
    root.querySelectorAll('.neo-priorities,.wj-carry-summary,.neo-quick,.flow-edit-notice,.wj-carry').forEach(x=>x.remove());
    root.querySelectorAll('section.neo-dash-panel').forEach(x=>{if(x.querySelector('header a[href^="#/backlog"]'))x.remove();});
    const gone='a[href^="#/editor"],a[href^="#/builder"],a[href^="#/focus"],a[href^="#/settings"],a[href^="#/world"],a[href^="#/achievements"],a[href^="#/alerts"],a[href^="#/analytics"],a[href^="#/backlog"],a[href^="http://127.0.0.1"],a[href="#/projects/new"],a[href^="#/projects/edit"]';
    root.querySelectorAll(gone).forEach(a=>{
      if(!a.isConnected)return;
      const h=a.getAttribute('href')||'';
      if(a.matches('.btn,.neo-metric,.neo-dash-row,.flow-evidence-row,.neo-hero-actions a,.wj-hero-summary a')||/^#\/(editor|builder|focus|settings)/.test(h)||h.startsWith('http'))a.remove();
      else a.replaceWith(...a.childNodes);
    });
    root.querySelectorAll('.neo-hero-actions,.wj-hero-summary').forEach(x=>{if(!x.children.length)x.remove();});
  }
  const NAV_GROUPS = [
    ['Theo dõi & báo cáo', [
      ['', 'dashboard', 'Tổng quan'], ['daily','daily','Báo cáo ngày'], ['weekly','weekly','Báo cáo tuần'],
      ['analytics','dashboard','Hiệu suất & báo cáo kỳ'], ['alerts','backlog','Cảnh báo công việc'], ['projects','projects','Dự án'], ['calendar','weekly','Lịch công việc']
    ]],
    ['Tài nguyên tham khảo', [
      ['kb','kb','Kho kiến thức'], ['changelog','changelog','Lịch sử cập nhật'], ['world','dashboard','Bản đồ thế giới'], ['achievements','projects','Nhân vật & thành tựu']
    ]],
    ['Thực hiện & cập nhật', [
      ['today','daily','Công việc hôm nay'], ['backlog','backlog','Quản lý công việc'], ['editor','daily','Soạn báo cáo'], ['builder','projects','Tạo báo cáo trực quan'], ['focus','daily','Focus Mode'], ['settings','kb','Cài đặt & sao lưu']
    ]]
  ];
  const NAV=NAV_GROUPS.flatMap(g=>g[1]);
  function buildSidebar() {
    const n = { daily: daily.length, weekly: weekly.length, projects: WJ.projects.length, backlog: WJ.backlog.filter(b => b.status === 'open').length, kb: WJ.knowledge.length, changelog: WJ.changelog.length };
    n.alerts=alertGroups(WJ.backlog,today()).late.length;
    const cfg = WJ.config || {};
    const navLink=([h,ic,label])=>`<a href="#/${h}" data-nav="${h}">${icon(ic)}<span>${label}</span>${n[h]!==undefined?`<em class="${['backlog','alerts'].includes(h)&&n[h]?'warn':''}">${n[h]}</em>`:''}</a>`;
    $('#sb').innerHTML = `
      <a class="brand" href="#/" aria-label="Work Journal — trang tổng quan"><span class="logo wj-brand-logo" aria-hidden="true"><svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><g fill="#f5b8ce"><ellipse cx="16" cy="16" rx="5" ry="13" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="5" ry="13" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="3.1" fill="#3c2535"/></svg></span><span><b>flow<span style="color:var(--ac)">.</span></b><small>Personal workspace</small></span></a>
      <nav class="flow-nav-group" aria-label="Theo dõi và báo cáo"><div class="sb-sec">${NAV_GROUPS[0][0]}</div>${NAV_GROUPS[0][1].map(navLink).join('')}<a href="#/kb/seo-ads/tgd-cau-truc-site-flow" data-nav="kb-tgd">${icon('projects')}<span>Cấu trúc site TGD</span></a></nav>
      <details class="flow-nav-fold"><summary>Dự án nhanh · ${WJ.projects.length}</summary><nav class="pnav" aria-label="Dự án nhanh">${WJ.projects.map(p=>`<a href="#/projects/${esc(p.id)}" data-pn="${esc(p.id)}"><i class="dot ${esc(p.status)}"></i><span>${esc(p.title)}</span></a>`).join('')}</nav></details>
      <details class="flow-nav-fold"><summary>${NAV_GROUPS[1][0]}</summary><nav aria-label="Tài nguyên tham khảo">${NAV_GROUPS[1][1].map(navLink).join('')}</nav></details>
      <nav class="flow-nav-group flow-nav-work" aria-label="Thực hiện và cập nhật"><div class="sb-sec">${NAV_GROUPS[2][0]}</div>${NAV_GROUPS[2][1].map(navLink).join('')}${localEdit?'<div class="wj-quick-add"><a class="btn" href="#/backlog?new=1">+ Thêm việc nhanh</a></div>':''}</nav>
      <div class="sb-foot"><button type="button" class="btn ghost neo-motion-toggle" data-act="neo-motion" aria-pressed="${document.documentElement.dataset.neoMotion!=="off"}"><span aria-hidden="true">✧</span><span>${document.documentElement.dataset.neoMotion==="off"?"Bật hiệu ứng":"Tắt hiệu ứng"}</span></button><button type="button" class="btn ghost" data-act="theme" title="Đổi giao diện sáng/tối">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}<span>Giao diện</span></button>
        <small>${WJ.publicMode ? 'Bản công khai · ' : ''}Cập nhật ${esc(new Date(WJ.generated).toLocaleString('vi-VN'))}</small></div>`;
    if(viewerMode)viewerSidebar();
  }
  function viewerSidebar(){
    $$('#sb a[data-nav]').forEach(a=>{const k=a.dataset.nav;if(k!==''&&!VIEWER_ROUTES.has(k))a.remove();});
    $$('#sb .flow-nav-work').forEach(x=>{x.querySelectorAll('.wj-quick-add').forEach(q=>q.remove());if(!x.querySelector('a[data-nav]'))x.remove();});
    $$('#sb .flow-nav-fold').forEach(d=>{if(d.querySelector('.pnav'))d.remove();else d.open=true;});
  }
  function setActive(nav, pid) {
    $$('#sb [data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    $$('#sb [data-pn]').forEach(a => a.classList.toggle('on', a.dataset.pn === pid));
    $$('#sb .flow-nav-fold').forEach(d=>{if(d.querySelector('a.on'))d.open=true;});
  }
  const view = html => { const el=$('#view');el.classList.remove('flow-task-focused');el.onchange=null;el.ondragstart=null;el.innerHTML=html;decorateQuestPage(el);if(viewerMode)viewerClean(el);el.classList.remove('wj-enter');void el.offsetWidth;el.classList.add('wj-enter'); };
  const crumbs = list => `<nav class="crumbs">${list.map(([h, l]) => h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`).join('<i>/</i>')}</nav>`;

  // ---------- Trang: Tổng quan ----------
  function carryoverPanel(open, start, t) {
    const carry=open.filter(b=>b.firstSeen<start);
    const overdue=carry.filter(b=>b.deadline&&b.deadline<t);
    const due=carry.filter(b=>b.deadline&&b.deadline>=t&&b.deadline<=addDays(start,6));
    const unset=carry.filter(b=>!b.deadline);
    const rank=b=>b.deadline&&b.deadline<t?0:b.priority==='high'?1:b.deadline&&b.deadline<=addDays(start,6)?2:3;
    carry.sort((a,b)=>rank(a)-rank(b)||(a.deadline||'9999').localeCompare(b.deadline||'9999')||a.firstSeen.localeCompare(b.firstSeen));
    const rows=carry.map(b=>`<div class="wj-carry-row"><div class="wj-carry-copy"><b>${esc(MD.plain(b.text))}</b><small>${esc(b.project?pName(b.project):'Chưa gán dự án')} · Từ ${esc(dmy(b.firstSeen))} · ${esc(ageText(b))}</small><span class="wj-carry-tags">${b.deadline&&b.deadline<t?'<span class="wj-late">Quá hạn</span>':''}${b.priority==='high'?'<span>Ưu tiên cao</span>':''}${b.deadline?'<span>Hạn '+esc(dmy(b.deadline))+'</span>':'<span>Chưa đặt hạn</span>'}</span></div><div class="wj-carry-actions"><a class="btn" href="#/backlog?carry=1&task=${encodeURIComponent(b.id)}">Cập nhật</a>${b.source?`<a class="more" href="#/daily/${esc(b.source)}">Báo cáo gốc</a>`:''}</div></div>`);
    return `<section class="card wj-carry"><div class="wj-section-head"><h2>Việc chuyển tiếp từ tuần trước</h2><a class="btn" href="#/backlog?carry=1">Xem tất cả / cập nhật</a></div><p class="muted sm">Các việc chưa hoàn thành từ trước ${esc(dmy(start))} tự động chuyển tiếp. Không cần nhập lại báo cáo.</p><div class="wj-carry-stats"><div><strong>${carry.length}</strong><span>Còn phải xử lý</span></div><div><strong>${overdue.length}</strong><span>Quá hạn</span></div><div><strong>${due.length}</strong><span>Đến hạn tuần này</span></div><div><strong>${unset.length}</strong><span>Chưa đặt hạn</span></div></div>${carry.length?`<p class="wj-carry-suggestion">${overdue.length?'Xử lý việc quá hạn trước. ':''}${unset.length?'Rà soát và đặt hạn hoàn thành cho '+unset.length+' việc chưa có hạn. ':''}Cập nhật trạng thái khi hoàn thành hoặc thay đổi kế hoạch.</p>${rows.slice(0,3).join('')}${rows.length>3?`<details class="wj-carry-more"><summary>Xem thêm ${rows.length-3} việc chuyển tiếp</summary>${rows.slice(3).join('')}</details>`:''}`:empty('Không còn việc tồn đọng từ các tuần trước.')}</section>`;
  }
  function dashboard(){
    setActive('');
    const t=today(),wk=weekKey(t),w=weekRange(wk);
    let period='month',offset=0;
    const all=WJ.backlog,open=all.filter(b=>b.status==='open'),active=WJ.projects.filter(p=>p.status==='active');
    const rank=b=>b.deadline&&b.deadline<t?0:b.priority==='high'?1:b.phase==='blocked'?2:3;
    const priorities=[...open].sort((a,b)=>rank(a)-rank(b)||(a.deadline||'9999').localeCompare(b.deadline||'9999')||a.firstSeen.localeCompare(b.firstSeen));
    const card=(title,href,body,cls='')=>`<section class="card neo-dash-panel ${cls}"><header><h2>${title}</h2>${href?`<a href="${href}">Xem tất cả ↗</a>`:''}</header>${body}</section>`;
    const metric=(label,val,sub,href,glyph)=>`<a class="neo-metric" href="${href}"><div class="wj-kpi-label"><span aria-hidden="true">${glyph}</span><small>${label}</small><span aria-hidden="true">↗</span></div><b>${val}</b><span class="wj-kpi-sub">${sub}</span></a>`;
    const reportDate=r=>r.type==='weekly'?(r.end||r.date||''):r.date;
    const recent=[...WJ.reports].sort((a,b)=>String(reportDate(b)).localeCompare(String(reportDate(a)))).slice(0,5);
    const recentRows=recent.map(r=>`<a class="neo-dash-row" href="#/${r.type}/${esc(r.id)}"><span class="neo-row-icon">▤</span><div><b>${esc(r.title||r.id)}</b><small>${r.type==='weekly'?'Báo cáo tuần':'Báo cáo ngày'} · ${esc(reportDate(r)?dmy(reportDate(r)):'')}</small></div><span>↗</span></a>`).join('');
    const events=[...WJ.changelog.map(c=>({date:c.date,text:MD.plain(c.text),href:'#/changelog',kind:'Cập nhật'})),...all.filter(b=>b.updated).map(b=>({date:b.updated,text:b.text,href:'#/backlog?task='+encodeURIComponent(b.id),kind:'Cập nhật công việc'})),...recent.map(r=>({date:reportDate(r),text:r.title||r.id,href:'#/'+r.type+'/'+r.id,kind:'Báo cáo'}))].filter(e=>e.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
    const eventRows=events.map(e=>`<a class="neo-dash-row neo-timeline" href="${esc(e.href)}"><span class="neo-row-icon">✧</span><div><small>${esc(dmy(e.date))} · ${esc(e.kind)}</small><b class="wj-dash-preview" title="${esc(e.text)}">${esc(e.text)}</b></div></a>`).join('');
    const taskRows=priorities.slice(0,5).map(b=>`<a class="neo-dash-row" href="#/backlog?task=${esc(b.id)}"><span class="neo-row-icon">◇</span><div><b class="wj-dash-preview" title="${esc(b.text)}">${esc(b.text)}</b><small>${esc(pName(b.project||'')||'Chưa gán dự án')} · ${b.deadline?'Hạn '+esc(dmy(b.deadline)):'Chưa đặt hạn'}</small></div><span class="neo-task-rank">${b.deadline&&b.deadline<t?'Quá hạn':b.priority==='high'?'Ưu tiên cao':esc(PHASE[b.phase]||'Chưa làm')}</span></a>`).join('');
    const projectRows=WJ.projects.map(p=>`<a class="neo-project-row" href="#/projects/${esc(p.id)}"><span class="neo-row-icon">✦</span><div><b>${esc(p.title)}</b><small>${esc(PSTATUS[p.status]||p.status)} · ${p.taskProgress?p.taskProgress.done+'/'+p.taskProgress.total+' công việc':'Chưa có danh sách công việc'}</small>${progress(p)}</div></a>`).join('');
    const knowledge=WJ.knowledge.slice().sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||''))).slice(0,3).map(k=>`<a class="neo-dash-row" href="#/kb/${esc(k.id)}"><span class="neo-row-icon">◈</span><div><b>${esc(k.title)}</b><small>${esc(catName(k.category))}</small></div></a>`).join('');
    const quick=[['#/today','◎','Việc hôm nay'],['#/editor','▤','Soạn báo cáo'],['#/backlog','◇','Công việc'],['#/projects','✦','Dự án'],['#/builder','▦','Báo cáo trực quan'],['#/kb','◈','Kho kiến thức']];if(localEdit)quick.splice(1,0,['#/backlog?new=1','＋','Thêm việc'],['#/projects/new','＋','Tạo dự án']);
    view(`<header class="neo-hero neo-command neo-fantasy-hero"><div class="neo-hero-art" aria-hidden="true"></div><div class="neo-hero-content"><span class="neo-kicker">TỔNG QUAN CÔNG VIỆC</span><h1>Tổng quan</h1><p>${esc(wd(t))}, ${dmy(t)} · ${esc(wk)}</p><div class="neo-hero-actions">${viewerMode?'<a class="btn neo-primary" href="#/daily">Xem báo cáo ngày</a><a class="btn neo-secondary" href="#/weekly">Xem báo cáo tuần</a>':'<a class="btn neo-primary" href="#/today">Xem công việc hôm nay</a><a class="btn neo-secondary" href="#/editor">Soạn báo cáo</a>'}</div></div><div class="neo-hero-progress wj-hero-summary"><a href="#/backlog"><small>Công việc chưa hoàn thành</small><b>${open.length}</b><span>Xem công việc ↗</span></a><a href="#/projects"><small>Dự án đang chạy</small><b>${active.length}</b><span>Xem dự án ↗</span></a></div></header><div class="neo-period"><div><button class="btn" id="neo-prev" aria-label="Kỳ trước">‹</button><div class="wj-period-caption"><strong id="neo-range"></strong><small id="wj-period-state" aria-live="polite"></small></div><button class="btn" id="neo-next" aria-label="Kỳ tiếp theo">›</button></div><div><button class="btn" data-period="week">Tuần</button><button class="btn" data-period="month">Tháng</button><button class="btn" id="neo-now" title="Quay về kỳ hiện tại">Về tháng này</button></div></div><div id="neo-metrics" class="neo-metrics"></div><div class="wj-dashboard-columns"><div class="wj-dashboard-column"><section class="card neo-dash-panel neo-chart-panel"><header><h2>Hoạt động công việc theo ngày</h2><span class="neo-chart-legend"><i></i> Hoàn thành <i></i> Đang xử lý</span></header><div id="neo-chart"></div></section>${card('Tiến độ dự án','#/projects',projectRows||empty('Chưa có dự án.'),'neo-projects')}<section class="card neo-dash-panel"><header><h2>Phân bố công việc hiện tại</h2><a href="#/backlog">Xem tất cả ↗</a></header><div class="wj-status-breakdown">${Object.entries(PHASE).map(([key,label])=>{const n=all.filter(b=>(b.phase||(b.status==='done'?'done':'todo'))===key).length;return `<div><span>${label}</span><div class="wj-status-track"><i data-phase="${key}" style="width:${all.length?100*n/all.length:0}%"></i></div><b>${n}</b></div>`;}).join('')}</div><p class="muted sm">Công việc chưa lưu trữ, tính theo trạng thái hiện tại.</p></section>${card('Kho kiến thức','#/kb',knowledge||empty('Chưa có tài liệu.'),'neo-knowledge')}</div><div class="wj-dashboard-column">${card('Công việc ưu tiên','#/backlog',taskRows||empty('Không còn công việc đang mở.'),'neo-priorities')}${card('Hoạt động gần đây','#/changelog',eventRows||empty('Chưa có hoạt động.'),'neo-activity')}</div><div class="wj-dashboard-column">${card('Báo cáo gần đây','#/daily',recentRows||empty('Chưa có báo cáo.'),'neo-reports')}${card('Thao tác nhanh','', '<div class="neo-quick-grid">'+quick.map(([href,glyph,label])=>`<a href="${href}"><i>${glyph}</i><span>${label}</span></a>`).join('')+'</div>','neo-quick')}<section class="card neo-dash-panel wj-carry-summary"><header><h2>Việc chuyển tiếp</h2><a href="#/backlog?carry=1">Xem chi tiết ↗</a></header><strong>${open.filter(b=>b.firstSeen<w.start).length}</strong><p class="muted sm">Công việc chưa hoàn thành từ trước tuần này.</p><div class="wj-carry-minis"><span>Quá hạn <b>${open.filter(b=>b.firstSeen<w.start&&b.deadline&&b.deadline<t).length}</b></span><span>Chưa đặt hạn <b>${open.filter(b=>b.firstSeen<w.start&&!b.deadline).length}</b></span></div></section></div></div>`);
    const hero=$('.neo-fantasy-hero');
    const art=document.createElement('div');art.className='neo-illustration';art.setAttribute('aria-hidden','true');hero.prepend(art);
    const artKey='neo-dashboard-art-v1';
    function setArt(src){art.style.backgroundImage=src?'url("'+src+'")':'';hero.classList.toggle('neo-has-art',Boolean(src));}
    if(localEdit){
      try{setArt(localStorage.getItem(artKey)||'');}catch(e){}
      const controls=document.createElement('div');controls.className='neo-art-controls';
      controls.innerHTML='<button type="button" class="btn neo-secondary" aria-label="Chọn ảnh nền anime">✧ Ảnh nền</button><button type="button" class="btn neo-secondary" aria-label="Khôi phục ảnh nền mặc định">↺</button><input type="file" accept="image/png,image/jpeg,image/webp" hidden>';
      hero.append(controls);const [choose,reset]=controls.querySelectorAll('button');const file=controls.querySelector('input');
      choose.onclick=()=>file.click();reset.onclick=()=>{try{localStorage.removeItem(artKey);}catch(e){}setArt('');toast('Đã khôi phục hình nền mặc định');};
      file.onchange=()=>{const f=file.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024){toast('Chọn ảnh PNG, JPG hoặc WebP dưới 8 MB');return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');const scale=Math.min(1,1200/img.width,700/img.height);canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);const src=canvas.toDataURL('image/webp',.88);try{localStorage.setItem(artKey,src);setArt(src);toast('Đã lưu ảnh nền trên trình duyệt');}catch(e){toast('Không thể lưu ảnh nền; bộ nhớ trình duyệt đã đầy');}};img.onerror=()=>toast('Không đọc được hình ảnh');img.src=reader.result;};reader.readAsDataURL(f);file.value='';};
    }
    function drawPeriod(){
      let start,end;
      if(period==='week'){start=addDays(w.start,offset*7);end=addDays(start,6);}else{const d=parse(t);d.setDate(1);d.setMonth(d.getMonth()+offset);start=ymd(d);d.setMonth(d.getMonth()+1);d.setDate(0);end=ymd(d);}
      const cutoff=end<t?end:t, reports=daily.filter(d=>d.date>=start&&d.date<=cutoff);
      const sum=k=>reports.reduce((n,d)=>n+(d.counts?.[k]||0),0);
      const finished=all.filter(b=>b.status==='done'&&b.resolved>=start&&b.resolved<=cutoff).length;
      const total=all.length, rate=total?Math.round(all.filter(b=>b.status==='done').length/total*100):null;
      $('#neo-range').textContent=dmy(start)+' – '+dmy(end);
      $('#neo-next').disabled=offset>=0;
      $('#neo-now').textContent=period==='week'?'Về tuần này':'Về tháng này';
      $('#neo-now').disabled=offset===0;
      $('#wj-period-state').textContent=offset===0?(period==='week'?'Đang xem tuần này':'Đang xem tháng này'):'Đang xem kỳ trước · '+Math.abs(offset)+' '+(period==='week'?'tuần':'tháng');
      $$('[data-period]').forEach(b=>{b.classList.toggle('neo-period-active',b.dataset.period===period);b.setAttribute('aria-pressed',String(b.dataset.period===period));});
      $('#neo-metrics').innerHTML='<section class="wj-kpi-group"><h2>Kết quả trong kỳ</h2><div class="wj-kpi-grid">'+metric('Báo cáo trong kỳ',reports.length,'Báo cáo ngày','#/daily','▤')+metric('Hoàn thành trong kỳ',sum('done'),'Lượt ghi trong báo cáo','#/daily','✧')+metric('Đang xử lý trong kỳ',sum('doing'),'Lượt ghi trong báo cáo','#/daily','◈')+metric('Việc đã giải quyết trong kỳ',finished,'Công việc có ngày hoàn thành','#/backlog','✓')+'</div></section><section class="wj-kpi-group"><h2>Trạng thái hiện tại</h2><div class="wj-kpi-grid">'+metric('Tồn đọng hiện tại',open.length,open.filter(b=>b.deadline&&b.deadline<t).length+' quá hạn','#/backlog','◇')+metric('Dự án đang chạy',active.length,WJ.projects.length+' dự án toàn hệ thống','#/projects','✦')+metric('Tỷ lệ hoàn thành hiện tại',rate===null?'—':rate+'%',total+' công việc chưa lưu trữ','#/backlog','◎')+metric('Kho kiến thức',WJ.knowledge.length,WJ.changelog.length+' mục lịch sử cập nhật','#/kb','◈')+'</div></section>';
      const elapsed=Math.max(0,daysBetween(start,cutoff)+1), prevEnd=addDays(start,-1);
      const prevStart=period==='week'?addDays(start,-7):ymd(new Date(parse(start).getFullYear(),parse(start).getMonth()-1,1));
      const previous=daily.filter(x=>x.date>=prevStart&&x.date<=prevEnd);
      const coverage=`<div class="wj-chart-summary"><div><small>Hoàn thành</small><b>${reports.length?sum('done'):'—'}</b></div><div><small>Đang xử lý</small><b>${reports.length?sum('doing'):'—'}</b></div><div><small>Ngày có báo cáo</small><b>${reports.length}/${elapsed}</b></div></div>`;
      if(!reports.length){$('#neo-chart').innerHTML=coverage+`<div class="wj-chart-empty"><span aria-hidden="true">▥</span><b>Chưa có báo cáo trong kỳ này</b><small>${previous.length?'Kỳ trước có '+previous.length+' báo cáo ngày.':'Số liệu sẽ xuất hiện khi có báo cáo ngày.'}</small><div><button class="btn" id="wj-chart-prev">Xem kỳ trước</button> <a class="btn" href="#/editor">Soạn báo cáo</a></div></div>`;$('#wj-chart-prev').onclick=()=>{offset--;drawPeriod();};return;}
      const dates=Array.from({length:elapsed},(_,i)=>addDays(start,i));
      const max=Math.max(1,...reports.flatMap(d=>[d.counts?.done||0,d.counts?.doing||0]));
      $('#neo-chart').innerHTML=coverage+'<div class="neo-chart-scroll"><div class="neo-dual-chart" style="--days:'+dates.length+'">'+dates.map(date=>{const d=reports.find(x=>x.date===date);const x=d?.counts?.done||0,y=d?.counts?.doing||0;const inside=`<span>${d?x+'/'+y:'—'}</span><div class="neo-chart-bars" aria-hidden="true"><i style="height:${100*x/max}%"></i><i style="height:${100*y/max}%"></i></div><small>${dm(date)}</small>`;return d?`<a class="neo-chart-day wj-chart-link" href="#/daily/${esc(d.id)}" title="Mở báo cáo ${dmy(date)} · Hoàn thành ${x} · Đang xử lý ${y}" aria-label="Mở báo cáo ngày ${dmy(date)}, hoàn thành ${x}, đang xử lý ${y}">${inside}</a>`:`<div class="neo-chart-day wj-chart-no-report" title="Ngày ${dmy(date)} chưa có báo cáo">${inside}</div>`;}).join('')+'</div></div><p class="muted sm">Bấm vào cột có dữ liệu để mở báo cáo ngày. Dấu — nghĩa là chưa có báo cáo.</p>';

      if(viewerMode)viewerClean($('#view'));
    }
    $('#neo-prev').onclick=()=>{offset--;drawPeriod();};$('#neo-next').onclick=()=>{if(offset<0){offset++;drawPeriod();}};$('#neo-now').onclick=()=>{offset=0;drawPeriod();toast(period==='week'?'Đã về tuần này':'Đã về tháng này');};$$('[data-period]').forEach(b=>b.onclick=()=>{period=b.dataset.period;offset=0;drawPeriod();});drawPeriod();
  }
  function progress(p) {
    if (p.progress === null || p.progress === undefined) return '<div class="prog none"><span>Chưa đặt tiến độ</span></div>';
    return `<div class="prog" role="progressbar" aria-valuenow="${p.progress}" aria-valuemin="0" aria-valuemax="100"><div class="bar"><i style="width:${p.progress}%"></i></div><span>${p.progress}%</span></div>`;
  }

  // ---------- Trang: danh sách báo cáo ----------
  function collectionHero(title,description,eyebrow,theme,stats,action=''){
    return `<header class="wj-collection-hero wj-collection-${theme}"><div class="wj-collection-art" aria-hidden="true"></div><div class="wj-collection-copy"><span class="wj-collection-kicker">${esc(eyebrow)}</span><h1>${esc(title)}</h1><p>${esc(description)}</p>${action}</div><div class="wj-collection-stats">${stats.map(([label,value])=>`<div><b>${esc(String(value))}</b><small>${esc(label)}</small></div>`).join('')}</div></header>`;
  }
  // Keep date selection visible before the report content, in both reading modes.
  function latestDaily(){return [...daily].sort((a,b)=>b.date.localeCompare(a.date))[0];}
  function dailyDatePicker(id='',htmlMode=false){
    const dates=[...daily];
    const now=today();
    if(!dates.some(d=>d.id===now))dates.push({id:now,date:now,pending:true});
    if(validFlowDate(id)&&!dates.some(d=>d.id===id))dates.push({id,date:id,pending:true});
    dates.sort((a,b)=>b.date.localeCompare(a.date));
    const i=dates.findIndex(d=>d.id===id),current=dates[i],older=dates[i+1],newer=i>0?dates[i-1]:null;
    const url=d=>'#/daily/'+encodeURIComponent(d.id)+(htmlMode&&!d.pending?'?mode=html':'');
    const link=(d,label)=>d?`<a class="btn" href="${esc(url(d))}">${esc(label)}</a>`:`<span class="btn" aria-disabled="true" style="opacity:.45;cursor:default">${esc(label)}</span>`;
    return `<nav class="card no-print wj-day-picker" aria-label="Chọn ngày báo cáo" style="margin:0 0 16px;padding:12px 16px;display:flex;align-items:center;flex-wrap:wrap;gap:10px;max-width:100%"><div style="flex:1 1 190px;min-width:0"><small class="muted sm">${current?'ĐANG XEM BÁO CÁO NGÀY':'CHỌN BÁO CÁO NGÀY'}</small><div style="font-weight:700;font-size:18px">${current?esc(wd(current.date)+', '+dmy(current.date)):'Mở báo cáo theo ngày'}</div></div><label class="fld" style="flex:1 1 190px;min-width:0">Chọn ngày<select id="wj-daily-date" aria-label="Chọn ngày báo cáo" data-mode="${htmlMode?'html':'text'}" style="width:100%">${current?'':'<option value="">— Chọn ngày —</option>'}${dates.map(d=>`<option value="${esc(d.id)}" ${d.id===id?'selected':''}>${esc(dmy(d.date))}${d.date===today()?' · Hôm nay':''}${d.pending?' · Chưa có báo cáo':''}</option>`).join('')}</select></label><div style="display:flex;flex-wrap:wrap;gap:6px">${current?link(older,'← Ngày cũ hơn')+link(newer,'Ngày mới hơn →')+(latestDaily()?link(latestDaily(),'Báo cáo mới nhất'):''):link(dates[0],'Mở báo cáo mới nhất →')}</div></nav>`;
  }
  function bindDailyDatePicker(){
    const select=$('#wj-daily-date');if(!select)return;
    select.addEventListener('change',()=>{if(!validFlowDate(select.value))return;navigate('#/daily/'+encodeURIComponent(select.value)+(select.dataset.mode==='html'?'?mode=html':''));});
  }

  function reportList(kind) {
    setActive(kind);
    const all = kind === 'daily' ? daily : weekly;
    const isD = kind === 'daily';
    view((isD?dailyDatePicker():'')+collectionHero(isD?'Báo cáo ngày':'Báo cáo tuần',isD?'Theo dõi kết quả và nội dung công việc từng ngày.':'Tổng hợp kết quả, tiến độ và kế hoạch theo tuần.','NHẬT KÝ CÔNG VIỆC',isD?'daily':'weekly', [['Báo cáo',all.length],['Dự án liên quan',new Set(all.flatMap(r=>r.projects||[])).size]],localEdit?'<a class="btn wj-collection-action" href="#/editor?kind='+kind+'">＋ Soạn báo cáo</a>':'')+'<div id="fb"></div><div id="res" class="wj-report-collection"></div>'+(isD?dailyCarryPanel(today()):''));
    if(isD)bindDailyDatePicker();
    const f = F[kind];
    const draw = () => {
      const ts = terms(f.q);
      const list = all.filter(r => timeOk(r.date, f, r.end) && (!f.project || r.projects.includes(f.project)) &&
        (!f.status || r.status === f.status) && hasAll(r, ts));
      $('#res').innerHTML = `<p class="count muted sm">${list.length} / ${all.length} báo cáo</p>` + (list.length
        ? grouped(list, r => r.date.slice(0, 7), k => 'Tháng ' + k.slice(5) + '/' + k.slice(0, 4), r => reportRow(r, f.q))
        : empty(all.length ? 'Không có báo cáo khớp bộ lọc.' : 'Chưa có báo cáo. Mở mục Soạn báo cáo để bắt đầu.'));
    };
    mountFilters($('#fb'), kind, isD ? ['q', 'time', 'project', 'status:daily'] : ['q', 'time', 'project'], draw);
    draw();
  }

  // ---------- Trang tài liệu (báo cáo, dự án, kiến thức) ----------
  let spy = null;
  function tocHtml(toc) {
    if (toc.length < 2) return { side: '', mobile: '' };
    const links = toc.map(t => `<a href="#" class="l${t.level}" data-goto="${esc(t.id)}">${esc(t.text)}</a>`).join('');
    return { side: `<aside class="toc"><div class="toc-h">Mục lục</div>${links}</aside>`, mobile: `<details class="toc-m"><summary>Mục lục</summary>${links}</details>` };
  }
  // Private HTML is rendered in an opaque sandbox, never copied to public Pages.
  function secureReportHtml(html){
    const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; frame-src \'none\'">';
    return /<head(?:\s[^>]*)?>/i.test(html)?html.replace(/<head(?:\s[^>]*)?>/i,m=>m+policy):policy+html;
  }
  function staticDailyOverview(html){
    const t=document.createElement('template');t.innerHTML=html;
    for(const a of t.content.querySelectorAll('a.wj-day-metric-link')){const div=document.createElement('div');div.className=a.className.replace('wj-day-metric-link','').trim();if(a.dataset.tone)div.dataset.tone=a.dataset.tone;div.append(...a.childNodes);div.querySelector('.wj-day-link-hint')?.remove();a.replaceWith(div);}
    for(const a of t.content.querySelectorAll('a[href^="#/backlog"]')){if(a.classList.contains('btn')){a.remove();continue;}const span=document.createElement('span');span.className=a.className;span.append(...a.childNodes);a.replaceWith(span);}
    return t.innerHTML;
  }
  function dailyVisualContent(item,body){
  const template=document.createElement('template');template.innerHTML=body;
  const groups=Array.from(template.content.querySelectorAll('.wj-day-content-section'));
  const titleOf=g=>g.querySelector('.wj-day-section-label')?.textContent||'';
  const explicit=groups.find(g=>/tóm tắt|tổng quan công việc|summary/i.test(titleOf(g)));
  const completed=groups.find(g=>/công việc đã hoàn thành|đã hoàn thành/i.test(titleOf(g)));
  const focus=explicit||completed;
  const source=focus?.querySelector('.wj-day-content-inner');
  const metrics=explicit?.querySelector('.vj-block .vj-grid');
  const counts=item.counts||{};
  const labels=[['done','Mục hoàn thành','done'],['doing','Mục đang xử lý','doing'],['issues','Mục tồn đọng trong báo cáo','issues']];
  const cards=metrics?metrics.outerHTML:'<div class="vj-grid report-counts">'+labels.filter(([k])=>Number.isInteger(counts[k])&&counts[k]>=0).map(([k,label,tone])=>`<div class="vj-card" data-tone="${tone}"><strong>${esc(counts[k])}</strong><span>${esc(label)}</span></div>`).join('')+'</div>';
  const limit=explicit?6:4;
  const bullets=source?Array.from(source.querySelectorAll('li')).filter(li=>!li.closest('.vj-block')&&!li.parentElement?.closest('li')).slice(0,limit):[];
  const brief=bullets.map(li=>{
    const text=li.textContent.trim();
    const first=li.querySelector('strong');
    const title=first&&text.startsWith(first.textContent)?first.textContent.replace(/:$/,'').trim():'';
    const desc=title?text.slice(first.textContent.length).trim().replace(/^:\s*/,''):text;
    return `<article class="report-highlight">${title?`<h3>${esc(title)}</h3>`:''}${desc?`<p>${esc(desc)}</p>`:''}</article>`;
  }).join('');
  const summary=`<section class="report-summary"><h2>${explicit?'Tóm tắt cho quản lý':'Tổng quan báo cáo'}</h2>${cards}${brief?`<h3 class="report-subheading">${explicit?'Kết quả nổi bật':'Trích các mục hoàn thành đầu tiên'}</h3><div class="report-highlights">${brief}</div>`:''}</section>`;
  for(const group of groups)group.open=false;
  return {summary,details:template.innerHTML};
}
  function dailyFallbackHtml(item,body,overview){
    const visual=dailyVisualContent(item,body);
    return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(item.title)}</title><style>body{font:15px/1.65 system-ui,sans-serif;color:#263246;background:#f0f3f8;margin:0}main{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(22px,4vw,30px);overflow-wrap:anywhere}h2{font-size:21px;overflow-wrap:anywhere}main,section,details{min-width:0;overflow-wrap:anywhere}details>summary{cursor:pointer;white-space:normal;overflow-wrap:anywhere}.wj-day-content-section>summary{font-weight:650;display:flex;gap:10px;justify-content:space-between}.wj-day-content-section>summary small{color:#59657a;flex:none}.wj-day-content-inner>h2:first-child,.wj-day-content-inner>h1:first-child{margin-top:14px}.wj-day-task-title{overflow-wrap:anywhere;word-break:normal}section,details{background:white;border:1px solid #dbe2ec;padding:16px;border-radius:12px;margin:12px 0}button{padding:9px 14px}a{color:#234b8c}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #dbe2ec;padding:9px;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere}.wj-day-metrics,.wj-day-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.wj-day-metric{border:1px solid #dbe2ec;padding:12px;border-radius:8px}.wj-day-metric strong{display:block;font-size:36px;line-height:1.2;margin-top:8px}.wj-day-metric[data-tone=done]{border-color:#b8dfce;background:#eef8f2;color:#16684f}.wj-day-metric[data-tone=todo]{border-color:#dce4ef;background:#f4f7fa;color:#324359}.wj-day-metric small{font-size:14px}.wj-day-board .wj-day-group{margin:8px 0}.wj-day-board .wj-day-group summary{font-size:15px}.wj-day-task-main small{display:block;color:#59657a}.wj-day-board{padding:24px}header{margin-bottom:18px}header button{border:1px solid #dbe2ec;background:white;border-radius:8px;color:#263246}.wj-day-track{height:9px;background:#e5e9f1;border-radius:5px;overflow:hidden}.wj-day-track i{display:block;height:100%;background:#577ab5}.wj-day-track i[data-tone=late]{background:#c23b50}.wj-day-track i[data-tone=due]{background:#b47520}.wj-day-barrow{display:grid;grid-template-columns:1fr 1fr 26px;gap:6px;align-items:center;margin:8px 0}.wj-day-columns{display:flex;gap:8px}.wj-day-columns>div{flex:1;text-align:center}.wj-day-column{height:80px;display:flex;align-items:end;background:#edf1f7}.wj-day-column i{width:100%;background:#29916d}.wj-day-task{border-bottom:1px solid #dbe2ec;padding:10px 0}.wj-day-task dl{display:flex;flex-wrap:wrap;gap:12px}.wj-day-task dd{margin:0}.wj-day-task dt,.muted{color:#59657a;font-size:12px}.wj-day-badges span{display:inline-block;margin:2px 5px 2px 0;padding:2px 7px;background:#edf1f7;border-radius:5px;font-size:12px}.wj-day-task-title{display:block;font-weight:bold}.wj-day-group summary{cursor:pointer}.wj-day-group summary strong{float:right}.wj-day-group[data-tone=late] summary{color:#a82a40}.wj-day-group[data-tone=done] summary{color:#14754c}.wj-day-note{font-size:12px;color:#59657a}@media print{body{background:white}button,.no-print{display:none}details{break-inside:auto}}
body{background:#f5f7f9;color:#203043;font:15px/1.65 system-ui,Segoe UI,sans-serif}
main{max-width:1120px;padding:28px;margin:0 auto}
.report-head{display:flex;align-items:center;justify-content:space-between;gap:18px;border-bottom:1px solid #dce3e8;padding:0 0 20px;margin-bottom:22px}
.report-head h1{font-size:clamp(26px,4vw,38px);line-height:1.2;letter-spacing:-.035em;margin:4px 0}
.report-date{font-size:14px;color:#5c6877;font-weight:600;margin:0}
.report-actions{display:flex;gap:8px;flex-wrap:wrap}
.report-actions button,.report-detail button{font:inherit;cursor:pointer;padding:8px 14px;background:#fff;border:1px solid #ccd6da;border-radius:7px}
.report-summary{padding:24px;margin:0 0 20px;border:1px solid #dce3e8;border-radius:10px}
.report-summary h2,.report-detail h2{margin:0 0 16px;font-size:21px;line-height:1.35}
.vj-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px}
.vj-card{background:#f3f7f6;border:1px solid #e1e9e7;padding:16px;border-radius:8px;min-width:0;display:flex;flex-direction:column}
.vj-card strong{order:-1;font-size:clamp(27px,4vw,36px);font-weight:700;line-height:1.15;color:#116b55;overflow-wrap:anywhere}
.vj-card span{font-size:14px;line-height:1.4;margin-top:7px;font-weight:550}.vj-card small{font-size:12px;color:#52636b;margin-top:3px}
.vj-card[data-tone=doing] strong{color:#285b92}.vj-card[data-tone=issues] strong{color:#91590d}
.report-subheading{font-size:17px;margin:26px 0 12px}
.report-highlights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}
.report-highlight{padding:14px 0;border-bottom:1px solid #e3e8ec;min-width:0;overflow-wrap:anywhere}.report-highlight h3{font-size:16px;margin:0 0 4px;color:#174c47}.report-highlight p{margin:0;color:#3c4c59}
.report-detail{padding:24px;background:#fff;margin:20px 0;border:1px solid #dce3e8;border-radius:10px}
.report-detail-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.report-detail-head h2{margin:0}
.report-detail .wj-day-content-section{padding:14px 0;margin:0;border:0;border-bottom:1px solid #e3e8ec;border-radius:0}.report-detail .wj-day-content-section:last-child{border-bottom:0}.report-detail .wj-day-content-inner>h2{display:none}.report-detail h3{font-size:17px;margin:20px 0 8px}.report-detail li{padding:4px 0}.report-detail li::marker{color:#397d72}
.report-detail .vj-block{padding:12px;border:0;margin:12px 0}.report-backlog{padding:16px 24px;border:1px solid #dce3e8;border-radius:10px}.report-backlog>summary{font-weight:650;font-size:16px}.report-backlog .wj-day-board{border:0;padding:10px 0}
@media(max-width:640px){main{padding:14px}.report-head{align-items:flex-start;flex-direction:column}.report-highlights{grid-template-columns:1fr}.vj-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.report-detail,.report-summary{padding:16px}.report-backlog{padding:14px}.report-detail-head{align-items:flex-start}.report-date{font-size:13px}}
@media print{body{background:white}main{padding:0;max-width:none}.report-summary,.report-detail,.report-backlog{padding:12px 0;border:0}.report-highlight,.vj-card{break-inside:avoid}.report-highlight h3,h2,h3{break-after:avoid}.report-detail .wj-day-content-section{break-inside:auto}.report-actions,.no-print{display:none!important}}
</style></head><body><main><header class="report-head"><div><p class="report-date">${esc(dmy(item.date))}</p><h1>${esc(item.title)}</h1></div><div class="report-actions no-print"><button id="print-report">In / lưu PDF</button></div></header>${visual.summary}<section class="report-detail"><div class="report-detail-head"><h2>Chi tiết công việc</h2><button class="no-print" id="toggle-report" aria-expanded="false">Mở tất cả chi tiết</button></div><div id="report-sections">${visual.details}</div></section>${overview?`<details class="report-backlog"><summary>Tiến độ và danh sách công việc từ Backlog</summary>${overview}</details>`:""}</main><script>(function(){const button=document.getElementById("toggle-report"),details=Array.from(document.querySelectorAll("#report-sections .wj-day-content-section"));let before=[];button.onclick=function(){const open=button.getAttribute("aria-expanded")!=="true";details.forEach(d=>d.open=open);button.setAttribute("aria-expanded",String(open));button.textContent=open?"Thu gọn chi tiết":"Mở tất cả chi tiết";};document.getElementById("print-report").onclick=()=>window.print();window.addEventListener("beforeprint",()=>{before=Array.from(document.querySelectorAll("details")).map(d=>[d,d.open]);before.forEach(([d])=>d.open=true);});window.addEventListener("afterprint",()=>{before.forEach(([d,open])=>d.open=open);before=[];});})();</script></body></html>`;
  }
  // Collapse long Markdown sections without deleting any nodes or changing their IDs.
  function compactDailyBody(html){
    const template=document.createElement('template');template.innerHTML=html;
    const result=document.createElement('div');
    let heading=null,nodes=[];
    const flush=()=>{
      if(!heading){for(const node of nodes)result.append(node);nodes=[];return;}
      const length=nodes.reduce((n,node)=>n+(node.textContent||'').length,0);
      const items=nodes.reduce((n,node)=>n+(node.querySelectorAll?node.querySelectorAll('li').length:0),0);
      const section=document.createElement('details');section.className='wj-day-content-section';section.open=true;
      const summary=document.createElement('summary');
      const title=document.createElement('span');title.className='wj-day-section-label';title.textContent=heading.textContent;
      const count=document.createElement('small');count.textContent=items?items+' mục':(length>500?'Nội dung dài':'Chi tiết');
      summary.append(title,count);section.append(summary);
      const body=document.createElement('div');body.className='wj-day-content-inner';
      body.append(heading,...nodes);section.append(body);result.append(section);heading=null;nodes=[];
    };
    for(const node of Array.from(template.content.childNodes)){
      if(node.nodeType===1&&/^H[12]$/.test(node.tagName)){flush();heading=node;}
      else nodes.push(node);
    }
    flush();return result.innerHTML;
  }
  function docPage(o) {
    const r = MD.render(o.item.body, { dropFirstH1: true });
    const toc = tocHtml(r.toc);
    if(o.item.type==='daily')r.html=compactDailyBody(r.html);
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    const reportRoute=o.item.type==='daily'?'#/daily/'+encodeURIComponent(o.item.id):location.hash.split('?')[0];
    const safeVisual=p=>typeof p==='string'&&/^assets\/visual\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.html$/.test(p);
    const localVisual=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
    const docs=WJ.visualDocuments||{};
    const requested=params.get('visual');
    // Published daily design is bundled only for the explicitly public report.
    // Private designs continue to resolve solely via local files or decrypted snapshots.
    const shipped=o.item.type==='daily'&&window.WJDailyDesigns&&Object.hasOwn(window.WJDailyDesigns,o.item.id)?window.WJDailyDesigns[o.item.id]:null;
    const defaultPath=shipped&&safeVisual(shipped.path)?shipped.path:safeVisual(o.item.visualPath)?o.item.visualPath:'';
    const visualPath=safeVisual(requested)?requested:defaultPath;
    const shippedHtml=shipped&&visualPath===shipped.path&&typeof shipped.html==='string'?shipped.html:'';
    const embedded=shippedHtml||(visualPath&&Object.hasOwn(docs,visualPath)&&typeof docs[visualPath]==='string'?docs[visualPath]:'');
    const localPath=localVisual&&visualPath?visualPath:'';
    const hasVisual=Boolean(embedded||localPath||o.item.type==='daily');
    // Never let private HTML links resolve to a public static file. A stale
    // or incomplete encrypted snapshot must show a useful recovery message.
    if(!localVisual&&params.get('mode')==='html'&&safeVisual(requested)&&!embedded){
      view(`<section class="card"><h2>Chưa tải được báo cáo chi tiết</h2><p>File HTML này không có trong bản dữ liệu mã hóa đang mở. Hãy tải lại trang để nhận bản đồng bộ mới nhất.</p><p><button class="btn" id="wj-visual-reload">Tải lại dữ liệu</button> <a class="btn" href="${esc(reportRoute)}">Quay lại nhật ký</a></p></section>`);
      $('#wj-visual-reload').onclick=()=>location.reload();
      return;
    }
    if(hasVisual && params.get('mode')==='html'){
      view(`<section class="wj-html-workspace">${o.item.type==='daily'?dailyDatePicker(o.item.id,true):''}<div class="wj-html-toolbar no-print"><a class="btn" href="${esc(reportRoute)}">← Báo cáo chi tiết</a>${localPath? `<a class="btn" href="${esc(localPath)}" target="_blank" rel="noopener noreferrer">Mở toàn trang ↗</a>`:''}<span class="muted sm">${shippedHtml?'Bản thiết kế đầy đủ':embedded?'HTML đã giải mã trong tab':localPath?'HTML trên máy':'Báo cáo trực quan từ nhật ký'}</span></div><iframe id="wj-html-canvas" title="Báo cáo HTML" sandbox="allow-scripts allow-modals" referrerpolicy="no-referrer"></iframe></section>`);
      bindDailyDatePicker();
      const frame=$('#wj-html-canvas');
      if(embedded)frame.srcdoc=secureReportHtml(embedded);
      else if(localPath)frame.src=localPath;
      else frame.srcdoc=secureReportHtml(dailyFallbackHtml(o.item,r.html,staticDailyOverview(o.beforeBody||'')));
      document.title=o.item.title+' · Báo cáo HTML';
      document.body.classList.add('wj-html-view');
      return;
    }
    const expandAll=o.item.type==='daily'?'<button class="btn ghost no-print" id="wj-report-expand" data-expanded="true">Thu gọn các mục báo cáo</button>':o.item.type==='weekly'?'<button class="btn ghost no-print" id="wj-report-expand" data-expanded="false">Mở tất cả báo cáo ngày trong tuần</button>':'';
    view(`${o.item.type==='daily'?dailyDatePicker(o.item.id):''}<div class="doc-wrap${o.item.type==='daily'?' wj-day-document':''}${toc.side ? ' has-toc' : ''}"><article class="doc">
      ${crumbs(o.crumbs)}
      <header class="doc-h"><h1>${esc(o.item.title)}</h1><div class="meta">${o.meta}</div>
        <div class="acts no-print"><button type="button" class="btn" data-act="print">${icon('print')}In / Xuất PDF</button>
        <button type="button" class="btn ghost" id="vj-present" aria-pressed="false">Chế độ trình bày</button><button type="button" class="btn ghost" data-act="copy-md">${icon('copy')}Sao chép Markdown</button>${o.editLink?`<a class="btn" href="${esc(o.editLink)}">Sửa báo cáo tuần</a>`:""}</div></header>
      ${hasVisual ? `<div class="vj-switch no-print"><a class="btn" id="vj-html-mode" href="${esc(reportRoute)}?mode=html">${o.item.type==='daily'?'Xem báo cáo HTML':'Xem bản in'}</a></div>` : ""}<div id="vj-text-panel">${toc.mobile}${o.beforeBody || ""}${expandAll}<div class="md">${o.overview || ""}${o.bodyLabel?`<h2 class="wj-editorial-label">${esc(o.bodyLabel)}</h2>`:""}${o.item.counts && !o.overview && !o.beforeBody ? window.WJVisual.render("kpi", JSON.stringify({title:"Tổng quan công việc",items:[{label:"Hoàn thành",value:o.item.counts.done},{label:"Đang xử lý",value:o.item.counts.doing},{label:"Tồn đọng",value:o.item.counts.issues}]})) : ""}${r.html}</div>${o.extra || ''}${o.nav || ''}</div></article>${toc.side}</div>`);
    document.title = o.item.title + ' · ' + ((WJ.config && WJ.config.title) || 'Work Journal');
    bindDailyDatePicker();
    $('.doc').__item = o.item;
    if(!localVisual)document.querySelectorAll('.doc a').forEach(a=>{const p=a.getAttribute('href');if(safeVisual(p)){a.href=reportRoute+'?mode=html&visual='+encodeURIComponent(p);a.removeAttribute('target');}});
    const present = document.getElementById('vj-present');
    present.addEventListener('click', () => setPresentation(!document.body.classList.contains('vj-presenting')));
    if (o.q) markIn($('.md'), terms(o.q));
    watchToc(r.toc);
    const expandButton=$('#wj-report-expand');
    if(expandButton)expandButton.onclick=()=>{
      const next=expandButton.dataset.expanded!=='true';
      const selector=o.item.type==='daily'?'.wj-day-content-section':'.wj-week-day-detail';
      $(selector,$('#vj-text-panel')).forEach(d=>d.open=next);
      expandButton.dataset.expanded=String(next);
      expandButton.textContent=next?'Thu gọn '+(o.item.type==='daily'?'các mục báo cáo':'các báo cáo ngày'):'Mở tất cả '+(o.item.type==='daily'?'các mục báo cáo':'báo cáo ngày trong tuần');
    };
    const drill=$('#wj-day-drilldown');if(drill)requestAnimationFrame(()=>{if(drill.isConnected){drill.focus({preventScroll:true});drill.scrollIntoView({block:'start'});}});
  }
  function setPresentation(on) {
    document.body.classList.toggle('vj-presenting', on);
    const button = document.getElementById('vj-present');
    if (button) {
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? 'Thoát trình bày (Esc)' : 'Chế độ trình bày';
    }
    if (on) { closeMenu(); window.scrollTo(0, 0); }
  }
  function watchToc(toc) {
    if (spy) { window.removeEventListener('scroll', spy); spy = null; }
    if (toc.length < 2) return;
    let tick = false;
    spy = () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => {
        tick = false;
        let cur = toc[0].id;
        for (const t of toc) { const el = document.getElementById(t.id); if (el && el.getBoundingClientRect().top < 120) cur = t.id; }
        $$('.toc a').forEach(a => a.classList.toggle('on', a.dataset.goto === cur));
      });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }
  // list: danh sách đã sắp xếp; p = phần tử sau i, n = phần tử trước i
  function prevNext(list, i, href, label, names) {
    const p = list[i + 1], n = list[i - 1], nm = names || ['← Cũ hơn', 'Mới hơn →'];
    if (!p && !n) return '';
    return `<nav class="pn no-print">${p ? `<a href="${href(p)}"><small>${nm[0]}</small><b>${esc(label(p))}</b></a>` : '<span></span>'}${n ? `<a class="r" href="${href(n)}"><small>${nm[1]}</small><b>${esc(label(n))}</b></a>` : '<span></span>'}</nav>`;
  }

  function dailyCarryTasks(tasks, cutoff) {
    const seen=new Set();
    return tasks.filter(b=>{
      if(!b||b.archived||!b.firstSeen||b.firstSeen>=cutoff||seen.has(b.id))return false;
      if(b.status==='done'&&(!b.resolved||b.resolved<=cutoff))return false;
      if(b.status!=='open'&&b.status!=='done')return false;
      seen.add(b.id);return true;
    }).sort((a,b)=>{
      const rank=x=>x.deadline&&x.deadline<cutoff?0:x.deadline===cutoff?1:x.priority==='high'?2:3;
      return rank(a)-rank(b)||(a.deadline||'9999').localeCompare(b.deadline||'9999')||a.firstSeen.localeCompare(b.firstSeen);
    });
  }
  function dailyState(tasks,date,now){
   const seen=new Set(),open=[],done=[];
   for(const b of tasks||[]){
     if(!b||b.archived||!b.id||seen.has(b.id)||!b.firstSeen||b.firstSeen>date)continue;
     seen.add(b.id);
     if(b.status==='done'&&b.resolved&&b.resolved<=date){if(b.resolved===date)done.push(b);continue;}
     if(b.status!=='open'&&!(b.status==='done'&&b.resolved>date))continue;
     const phase=date<now?'historical':(['todo','doing','blocked'].includes(b.phase)?b.phase:'todo');
     const due=!b.deadline?'unset':b.deadline<date?'late':b.deadline===date?'due':'upcoming';
     const work=[...(Array.isArray(b.workDates)?b.workDates:[]),b.lastWorked||'',b.status==='done'?b.resolved||'':''].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=date).sort().at(-1)||'';
     open.push({...b,reportPhase:phase,reportDue:due,reportLastWork:work});
   }
   const rank={late:0,due:1,upcoming:2,unset:3},priority={high:0,normal:1,low:2};
   open.sort((a,b)=>rank[a.reportDue]-rank[b.reportDue]||(a.deadline||'9999').localeCompare(b.deadline||'9999')||(priority[a.priority]??1)-(priority[b.priority]??1)||a.firstSeen.localeCompare(b.firstSeen));
   return {open,done,groups:Object.fromEntries(Object.keys(rank).map(k=>[k,open.filter(b=>b.reportDue===k)])),carry:open.filter(b=>b.firstSeen<date),newOpen:open.filter(b=>b.firstSeen===date)};
  }
  // Use the same task sets for chart totals and linked detail views.
  function dailyMetricGroups(state){
    const {open,done,groups,carry,newOpen}=state;
    return {done,open,late:groups.late,due:groups.due,upcoming:groups.upcoming,unset:groups.unset,carry,new:newOpen,
      todo:open.filter(b=>b.reportPhase==='todo'),doing:open.filter(b=>b.reportPhase==='doing'),blocked:open.filter(b=>b.reportPhase==='blocked'),historical:open.filter(b=>b.reportPhase==='historical')};
  }
  function dailyProjectNameKey(value){
    return String(value||'').normalize('NFC').trim().toLowerCase();
  }
  function dailyProjectByLabel(label){
    const key=dailyProjectNameKey(label);
    if(!key)return '';
    if(/^(?:tgd\s*[/+&]\s*uco|uco\s*[/+&]\s*tgd)$/.test(key)&&PROJ['texas-glass-door']&&PROJ['usa-cabinets-outlet'])return '__shared-tgd-uco';
    const match=Object.values(PROJ).find(p=>[p.id,p.title,...(Array.isArray(p.alias)?p.alias:[])].some(v=>dailyProjectNameKey(v)===key));
    return match?.id||'';
  }
  function dailyProjectFromText(text,heading=false){
    let plain=MD.plain(String(text||'')).trim();
    if(heading)plain=plain.replace(/^[A-Z0-9]+\.\s*/i,'');
    const colon=plain.match(/^([^:：]{1,70})[:：]\s*/);
    if(colon){
      const id=dailyProjectByLabel(colon[1]);
      if(id)return id;
    }
    if(heading)return dailyProjectByLabel(plain.split(/\s+[—–-]\s+/)[0]);
    return '';
  }
  function dailyTaskProject(task){
    return (task.project&&(PROJ[task.project]||task.project==='__shared-tgd-uco')?task.project:'')||dailyProjectFromText(task.text)||'';
  }
  function dailyProjectDisplay(id){return id==='__shared-tgd-uco'?'TGD / UCO (dùng chung)':id?pName(id):'Khác / Chưa gán dự án';}
  function dailyProjectGroups(list){
    const groups=new Map();
    for(const task of list){
      const id=dailyTaskProject(task);
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(task);
    }
    const order=['texas-glass-door','usa-cabinets-outlet','business-automation','__shared-tgd-uco'];
    const rank=id=>id?(order.includes(id)?order.indexOf(id):order.length):order.length+1;
    return [...groups.entries()].sort(([a],[b])=>rank(a)-rank(b)||pName(a).localeCompare(pName(b),'vi')).map(([id,items])=>({
      id,items,label:dailyProjectDisplay(id),short:id==='__shared-tgd-uco'?'Dùng chung':id?(PROJ[id]?.alias?.[0]||pName(id)):'Khác'
    }));
  }
  // Show daily report entries alongside closed Backlog tasks; merge matching text across sources.
  function reportCompletion(date){
    const report=daily.find(r=>r.date===date);
    if(!report)return {report:null,count:null,items:[]};
    const items=[];let inSection=false,fence=false,current=-1,sectionProject='';
    const fallbackProject=report.projects?.length===1&&PROJ[report.projects[0]]?report.projects[0]:'';
    const normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
    for(const line of String(report.body||'').split(/\r?\n/)){
      if(/^\s*\x60\x60\x60/.test(line)){fence=!fence;current=-1;continue;}
      if(fence)continue;
      const heading=line.match(/^##\s+(.+?)\s*$/);
      if(heading){
        if(inSection)break;
        const title=normalize(heading[1]);
        inSection=title.startsWith('cong viec da hoan thanh')||title.startsWith('da hoan thanh');
        continue;
      }
      if(!inSection)continue;
      const subheading=line.match(/^###\s+(.+?)\s*$/);
      if(subheading){sectionProject=dailyProjectFromText(subheading[1],true);current=-1;continue;}
      const bullet=line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
      if(bullet){
        const raw=bullet[1].trim();
        current=-1;
        if(/^\[\s\]\s*/.test(raw)||/^\[CHƯA KIỂM CHỨNG\]/i.test(raw))continue;
        const text=raw.replace(/^\[[xX]\]\s*/,'');
        items.push({text,project:dailyProjectFromText(text)||sectionProject||fallbackProject});
        current=items.length-1;
      }else if(/^\s{2,}\S/.test(line)&&current>=0&&!/^\s*([-*+]|\d+[.)])\s/.test(line))items[current].text+=' '+line.trim();
      else if(line.trim())current=-1;
    }
    const valid=items.filter(t=>t.text&&!/^(chưa có|không có|không|none|n\/a|—|-|\.\.\.)\.?$/i.test(t.text));
    return {report,count:report.counts?.done??valid.length,items:valid};
  }
  // Keep distinct Backlog IDs; suppress matching report-only entries without mutating stored tasks.
  function completionKey(text){
    return MD.plain(String(text||'')).normalize('NFC').toLowerCase()
      .replace(/(^|:\s*)\[(?:nguồn|trí nhớ|người dùng)(?:[^\]]*)\]\s*/giu,'$1')
      .replace(/\s+/g,' ').replace(/[.!?;]+$/,'').trim();
  }
  function dailyCompletion(tracked,reportItems,date){
    const result=tracked.map(b=>({...b,completionSource:'backlog'}));
    const keyOf=b=>completionKey(b.text)+'|'+dailyTaskProject(b);
    const seen=new Set(result.map(keyOf));
    for(const item of reportItems){
      const entry={...item,resolved:date,completionSource:'report'};
      const key=keyOf(entry);
      if(!completionKey(entry.text)||seen.has(key))continue;
      seen.add(key);
      result.push(entry);
    }
    return result;
  }
  function dailyCarryPanel(date,reportId='') {
    const state=dailyState(WJ.backlog,date,today()), {open,done}=state;
    const baseRoute='#/daily/'+encodeURIComponent(reportId||date);
    const query=new URLSearchParams(location.hash.split('?')[1]||'');
    const requested=query.get('metric')||'';
    // Keep old report links usable, but show only two status groups.
    const selected=requested==='reportDone'||requested==='done'?'done':requested?'open':'';
    const info=reportCompletion(date);
    const completed=dailyCompletion(done,info.items,date);
    const reportOnly=completed.filter(b=>b.completionSource==='report').length;
    const summary='Hoàn thành trong ngày: '+done.length+' từ Backlog, '+reportOnly+' mục bổ sung từ báo cáo ngày (gộp nội dung trùng khớp). Chưa hoàn thành đến ngày này: từ Backlog.';
    const projectSummary=list=>dailyProjectGroups(list).map(g=>g.short+' '+g.items.length).join(' · ');
    const card=(label,list,key)=>`<a class="wj-day-metric wj-day-metric-link" data-tone="${key==='done'?'done':'todo'}" href="${esc(baseRoute+'?metric='+key)}" ${selected===key?'aria-current="true"':''}><small>${label}</small><strong>${list.length}</strong><small class="wj-day-link-hint">${esc(projectSummary(list)||'Không có công việc')}</small></a>`;
    const row=(b,complete)=>b.completionSource==='report' ? `<article class="wj-day-task" data-tone="done"><div class="wj-day-task-main"><span class="wj-day-task-title">${esc(MD.plain(b.text))}</span><small>${esc(dailyProjectDisplay(dailyTaskProject(b)))} · Báo cáo ngày · Hoàn thành ${esc(dmy(b.resolved))}</small></div></article>` : `<article class="wj-day-task" data-tone="${complete?'done':'todo'}"><div class="wj-day-task-main"><a class="wj-day-task-title" href="#/backlog?task=${encodeURIComponent(b.id)}">${esc(MD.plain(b.text))}</a><small>${esc(dailyProjectDisplay(dailyTaskProject(b)))}${complete&&b.resolved?' · Hoàn thành '+esc(dmy(b.resolved)):!complete&&b.deadline?' · Hạn '+esc(dmy(b.deadline)):''}</small></div>${complete&&b.result?`<details class="wj-day-result"><summary>Kết quả</summary><p>${esc(b.result)}</p></details>`:''}</article>`;
    const group=(label,list,key)=>`<details class="wj-day-group" data-tone="${key==='done'?'done':'todo'}" ${selected===key?'open id="wj-day-drilldown" tabindex="-1"':''}><summary><b>${label}</b><strong>${list.length}</strong></summary><div>${list.length?dailyProjectGroups(list).map(g=>projectGroup(g,key)).join(''):empty('Không có công việc.')}</div></details>`;
    const projectGroup=(g,key)=>`<details class="wj-day-group" data-tone="${key==='done'?'done':'todo'}" style="margin:10px 12px" ${key==='done'?'open':''}><summary><b>${esc(g.label)}</b><strong>${g.items.length}</strong></summary><div>${g.items.map(b=>row(b,key==='done')).join('')}</div></details>`;
    return `<section class="wj-day-board wj-simple-board"><div class="wj-section-head"><div><h2>Tình trạng công việc · ${esc(dmy(date))}</h2><p class="muted sm">${esc(summary)}</p></div>${viewerMode?'':`<a class="btn no-print" href="#/backlog">Quản lý công việc</a>`}</div><div class="wj-day-metrics">${card('Hoàn thành',completed,'done')}${card('Chưa hoàn thành',open,'open')}</div><div class="wj-day-groups">${group('Hoàn thành',completed,'done')}${group('Chưa hoàn thành',open,'open')}</div></section>`;
  }

  function dailyDoc(id, q) {
    setActive('daily');
    const i = daily.findIndex(d => d.id === id);
    if (i < 0) {
      if(!validFlowDate(id)||id>today())return notFound('Không có báo cáo ngày '+id);
      const att=attendanceStatus(id,today(),calendarDay(WJ.backlog,id,today()),null);
      view(dailyDatePicker(id)+pageHead('Công việc ngày '+dmy(id),'Chưa có Daily Report đã lưu. Dữ liệu công việc bên dưới được lấy từ Backlog.')+`<section class="card"><div class="flow-attendance-editor"><span class="flow-attendance-badge" data-attendance="${att}">${ATTENDANCE_LABELS[att]}</span><a class="btn" href="#/calendar?date=${id}">Mở lịch</a>${localEdit?`<a class="btn" href="#/editor?kind=daily&date=${id}">＋ Soạn báo cáo ngày</a>`:''}<a class="btn" href="#/today">Công việc hôm nay</a></div></section>`+dailyCarryPanel(id));
      bindDailyDatePicker();return;
    }
    const d = daily[i];
    const cutoff=d.date>today()?today():d.date;
    const state=dailyState(WJ.backlog,cutoff,today()), shownIds=new Set([...state.open,...state.done].map(b=>b.id));
    docPage({
      item: d, q, beforeBody: dailyCarryPanel(cutoff,d.id), crumbs: [['#/daily', 'Báo cáo ngày'], ['', dmy(d.date)]],
      meta: `<span>${esc(wd(d.date))}, ${dmy(d.date)}</span><a href="#/weekly/${esc(d.week)}">Tuần ${esc(d.week)}</a>${statusPill(d.status)}${privBadge(d)}<span class="muted">Nhật ký: ${esc(counts(d.counts))}</span>${chips(d.projects)}${tagChips(d.tags)}`,
      extra: '<details class="wj-day-content-section review"><summary>Công việc liên kết ngày này</summary>'+ (WJ.backlog.filter(b=>!shownIds.has(b.id)&&(b.source===d.id||b.firstSeen===d.date||b.resolved===d.date||b.deadline===d.date)).map(backlogRow).join('')||empty('Chưa có công việc liên kết.'))+'</details>',
      // Date navigation is at the top, above content and charts.
    });
  }

  function weeklyActivity(w,days){
    const cutoff=w.weekStats?.cutoff||[w.end,today()].sort()[0];
    const series=Array.from({length:7},(_,i)=>{
      const date=addDays(w.start,i),d=date<=cutoff?days.find(x=>x.date===date):null;
      const completed=date<=cutoff?dailyCompletion(dailyState(WJ.backlog,date,today()).done,reportCompletion(date).items,date):[];
      return {date,d,completed};
    });
    return {cutoff,series,completed:series.flatMap(s=>s.completed)};
  }
  function weeklyProjectSummary(items){
    return dailyProjectGroups(items).map(g=>g.short+' '+g.items.length).join(' · ');
  }
  function weeklyCompletedDetails(w,days){
    const {completed}=weeklyActivity(w,days);
    const rows=dailyProjectGroups(completed).map(g=>`<details class="wj-review-group ok"><summary><b>${esc(g.label)}</b><strong>${g.items.length}</strong></summary><ul>${g.items.map(b=>`<li><a href="#/daily/${esc(b.resolved)}">${esc(dmy(b.resolved))}</a> · ${esc(MD.plain(b.text))}<small class="muted"> · ${b.completionSource==='report'?'Báo cáo ngày':'Backlog'}</small></li>`).join('')}</ul></details>`).join('');
    return `<section class="review wj-review"><h2>Hoàn thành theo dự án · ${completed.length} lượt ghi nhận</h2><p class="muted sm">Gộp nội dung trùng khớp trong cùng ngày; giữ nguyên các mục được ghi nhận ở những ngày khác nhau.</p>${rows||empty('Chưa có công việc hoàn thành được ghi nhận.')}</section>`;
  }
  function weeklyFullDays(w,days){
    const {cutoff,series}=weeklyActivity(w,days);
    const n=series.filter(x=>x.d&&x.date<=cutoff).length;
    const rows=series.map(({date,d,completed})=>{
      const label=esc(wd(date)+', '+dmy(date));
      if(date>cutoff)return `<div class="wj-day-task"><b>${label}</b><small class="muted"> · Chưa đến ngày chốt</small></div>`;
      if(!d)return `<div class="wj-day-task"><b>${label}</b><small class="muted"> · Chưa có báo cáo ngày đã lưu${completed.length?' · '+completed.length+' công việc Backlog đã hoàn thành':''}</small><p><a href="#/daily/${date}">Xem công việc ngày này</a></p></div>`;
      // Prefix rendered heading IDs so multiple full reports can coexist in the same page.
      const prefix='week-day-'+date+'-';
      const html=MD.render(d.body,{dropFirstH1:true}).html
        .replace(/\bid="([^"]+)"/g,(_m,id)=>'id="'+prefix+id+'"')
        .replace(/href="#([^/"#]+)"/g,(_m,id)=>'href="#'+prefix+id+'"');
      return `<details class="wj-review-group wj-week-day-detail"><summary><b>${label}</b><strong>${completed.length} hoàn thành</strong></summary><div class="md" style="padding:12px"><p class="muted sm">${esc(weeklyProjectSummary(completed)||'Chưa ghi nhận hoàn thành')}</p><p><a class="btn" href="#/daily/${date}">Mở báo cáo ngày gốc</a></p>${html}</div></details>`;
    });
    return `<section class="review wj-review"><h2>Chi tiết đầy đủ từng ngày · ${n}/7 ngày có báo cáo</h2><p class="muted sm">Mở từng ngày để xem toàn bộ nội dung đã lưu, không rút gọn danh sách, bảng số liệu hoặc phần kỹ thuật. Ngày thiếu dữ liệu không được coi là ngày nghỉ hoặc không có công việc.</p>${rows.join('')}</section>`;
  }
  function weeklyReview(w) {
    const cutoff=w.weekStats?.cutoff||w.end, bl=WJ.backlog;
    const opened=bl.filter(b=>b.firstSeen>=w.start&&b.firstSeen<=cutoff);
    const solved=bl.filter(b=>b.resolved&&b.resolved>=w.start&&b.resolved<=cutoff);
    const carried=bl.filter(b=>b.firstSeen<=cutoff&&(b.status==='open'||!b.resolved||b.resolved>cutoff));
    const row=(b,cls)=>`<li><div><a href="#/backlog?task=${esc(encodeURIComponent(b.id))}">${esc(b.text)}</a> ${taskRef(b)}${taskLinks(b)}</div><small class="muted">${esc(dailyProjectDisplay(dailyTaskProject(b)))} · ${esc(cls==='ok'?'Xong '+dm(b.resolved):'Từ '+dm(b.firstSeen))}${b.deadline?' · Hạn '+esc(dm(b.deadline)):''}</small></li>`;
    const group=(label,list,cls)=>`<details class="wj-review-group ${cls}" ${cls==='open'?'open':''}><summary><b>${label}</b><strong>${list.length}</strong></summary>${list.length?dailyProjectGroups(list).map(g=>`<details class="wj-review-group ${cls}" style="margin:8px 12px"><summary><b>${esc(g.label)}</b><strong>${g.items.length}</strong></summary><ul>${g.items.map(b=>row(b,cls)).join('')}</ul></details>`).join(''):'<p class="muted sm">Không có.</p>'}</details>`;
    return `<section class="review wj-review"><div class="wj-section-head"><h2>Rà soát tồn đọng</h2>${viewerMode?'':`<a class="btn no-print" href="#/backlog">Quản lý công việc</a>`}</div><p class="muted sm">Tính đến ${dmy(cutoff)}. Một mục có thể vừa phát sinh vừa còn mở; không cộng ba nhóm với nhau.</p>${group('Phát sinh trong tuần',opened,'new')}${group('Đã giải quyết trong tuần',solved,'ok')}${group('Còn tồn đọng đến ngày chốt',carried,'open')}</section>`;
  }
  function weeklyOverview(w, days) {
    const {cutoff,series,completed}=weeklyActivity(w,days),included=days.filter(d=>d.date<=cutoff);
    const max=Math.max(1,...series.map(({d,completed})=>Math.max(completed.length,d?.counts?.doing||0)));
    const kpi=(label,value,sub,cls)=>`<div class="wj-week-kpi ${cls}"><span>${label}</span><strong>${value}</strong><small>${esc(sub)}</small></div>`;
    return `<section class="wj-week-overview"><div class="wj-section-head"><h2>Tổng quan tuần</h2><span class="muted sm">Tự tổng hợp · đến ${dmy(cutoff)}</span></div>
      <div class="wj-week-kpis">${kpi('Hoàn thành',completed.length,weeklyProjectSummary(completed)||'Lượt ghi nhận báo cáo và Backlog','done')}${kpi('Đang xử lý',w.counts.doing,'Lượt ghi trong báo cáo ngày','doing')}${kpi('Tồn đọng mở',w.counts.issues,'Công việc tồn đọng tại ngày chốt','issues')}${kpi('Ngày có báo cáo',included.length+' / 7','Độ phủ dữ liệu','coverage')}</div>
      <div class="wj-week-graph"><div class="wj-section-head"><h3>Hoạt động theo ngày</h3><span class="wj-legend"><i></i> Hoàn thành <i></i> Đang xử lý</span></div><div class="wj-week-chart">${series.map(({date,d,completed})=>`<div class="wj-week-col"><span>${(d||completed.length)?completed.length+' / '+(d?.counts?.doing||0):'—'}</span><div class="wj-dual-bars"><div><i style="height:${100*completed.length/max}%"></i></div><div><i style="height:${d?100*d.counts.doing/max:0}%"></i></div></div>${(d||completed.length)?`<a href="#/daily/${esc(date)}">${dm(date)}</a>`:`<span>${dm(date)}</span>`}<small>${WD_SHORT[parse(date).getDay()]}</small></div>`).join('')}</div><p class="muted sm">— = chưa có báo cáo hoặc hoàn thành Backlog. Hoàn thành gộp theo từng ngày; đang xử lý lấy từ báo cáo ngày. Công việc xuất hiện nhiều ngày được tính theo lượt.</p></div></section>`;
  }
  function weeklyDoc(id, q) {
    setActive('weekly');
    const i=weekly.findIndex(d=>d.id===id);
    if(i<0)return notFound('Không có báo cáo tuần '+id);
    const w=weekly[i], days=daily.filter(d=>d.date>=w.start&&d.date<=w.end).slice().reverse();
    const daysHtml=weeklyFullDays(w,days);
    docPage({item:w,q,crumbs:[['#/weekly','Báo cáo tuần'],['',w.id]],meta:`<span>${dmy(w.start)} – ${dmy(w.end)}</span>${w.auto?pill('s-auto','Tự tổng hợp'):pill('s-auto','Nhận xét biên tập')}${privBadge(w)}${chips(w.projects)}${tagChips(w.tags)}`,overview:weeklyOverview(w,days),bodyLabel:w.auto?'Chi tiết tổng hợp':'Nhận xét và kế hoạch tuần',editLink:'#/editor?kind=weekly&date='+w.start,extra:weeklyCompletedDetails(w,days)+weeklyReview(w)+daysHtml,nav:prevNext(weekly,i,x=>'#/weekly/'+x.id,x=>x.id)});
  }

  // ---------- Dự án ----------
  function projectList(){
    setActive('projects');
    const all=WJ.projects, open=WJ.backlog.filter(b=>b.status==='open');
    view(collectionHero('Dự án','Theo dõi tiến độ, báo cáo và công việc của từng dự án.','QUẢN LÝ DỰ ÁN','projects',[['Tổng dự án',all.length],['Đang triển khai',all.filter(p=>p.status==='active').length],['Hoàn tất',all.filter(p=>p.status==='done').length]],localEdit?'<a class="btn wj-collection-action" href="#/projects/new">＋ Tạo dự án</a>':'')+
      '<div class="wj-collection-tools"><label>Tìm dự án<input type="search" id="pj-find" placeholder="Tên dự án…"></label><label>Trạng thái<select id="pj-filter"><option value="">Tất cả</option>'+Object.entries(PSTATUS).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')+'</select></label></div><div id="pj-cards" class="wj-project-gallery"></div>');
    const draw=()=>{const q=terms($('#pj-find').value),status=$('#pj-filter').value;
      $('#pj-cards').innerHTML=all.filter(p=>(!status||p.status===status)&&(!q.length||hasAll(p,q))).map((p,i)=>{
        const rep=daily.filter(d=>d.projects.includes(p.id)), ob=open.filter(b=>b.project===p.id).length;
        return `<a class="wj-project-tile" data-palette="${i%4}" href="#/projects/${esc(p.id)}"><div class="wj-project-cover"><div class="wj-project-emblem" aria-hidden="true">${icon('projects')}</div><div>${pill('p-'+p.status,PSTATUS[p.status]||p.status)}${p.sample?pill('s-auto','Mẫu'):''}</div><h2>${esc(p.title)}</h2></div><div class="wj-project-info"><p>${esc(p.summary||'Chưa có mô tả.')}</p>${progress(p)}<div class="wj-project-numbers"><div><b>${rep.length}</b><small>Báo cáo</small></div><div><b>${ob}</b><small>Việc đang mở</small></div><div><b>${p.taskProgress?esc(String(p.taskProgress.done)+'/'+String(p.taskProgress.total)):'—'}</b><small>Tiến độ danh sách</small></div></div><footer><span>${p.deadline?'Hạn '+esc(dmy(p.deadline)):'Chưa đặt hạn'}</span><span>Xem dự án ↗</span></footer></div></a>`;
      }).join('')||empty('Không có dự án phù hợp.');};
    $('#pj-find').oninput=draw;$('#pj-filter').onchange=draw;draw();
  }
  function projectDoc(id) {
    const p = PROJ[id];
    if (!p) return notFound('Không có dự án ' + id);
    setActive('projects', id);
    const rep = WJ.reports.filter(r => r.projects.includes(id));
    const bl = WJ.backlog.filter(b => b.project === id).sort((a, b) => (a.status === b.status ? a.firstSeen.localeCompare(b.firstSeen) : a.status === 'open' ? -1 : 1));
    const cl = WJ.changelog.filter(c => c.project === id);
    const extra = `<section class="review"><h2>Báo cáo liên quan <em class="cnt">${rep.length}</em></h2>${rep.length ? rep.map(r => reportRow(r)).join('') : empty('Chưa có báo cáo nào gắn dự án này. Thêm <code>projects: [' + esc(id) + ']</code> vào phần thông tin đầu báo cáo.')}</section>
      <section class="review"><h2>Công việc liên kết <em class="cnt">${bl.length}</em></h2>${viewerMode?'':`<a class="btn" href="#/backlog?project=${esc(id)}">Quản lý công việc</a>`}${bl.length ? bl.map(backlogRow).join('') : empty('Dự án chưa có tồn đọng.')}</section>
      ${cl.length ? `<section class="review"><h2>Lịch sử cập nhật</h2>${changelogHtml(cl)}</section>` : ''}`;
    docPage({
      item: p, crumbs: [['#/projects', 'Dự án'], ['', p.title]],
      meta: `${pill('p-' + p.status, PSTATUS[p.status] || p.status)}${p.sample ? pill('s-auto', 'Mẫu') : ''}${privBadge(p)}${p.start ? `<span>Bắt đầu ${esc(dmy(p.start))}</span>` : ''}${tagChips(p.tags)}<div class="meta-prog">${progress(p)}</div>`,
      overview: localEdit ? `<section class="wj-project-overview"><div class="wj-section-head"><h2>Quản lý dự án</h2><a class="btn" href="#/projects/edit/${esc(p.id)}">Chỉnh sửa / công việc</a></div><p class="muted sm">${p.deadline?'Hạn hoàn thành: '+esc(dmy(p.deadline)):'Chưa đặt hạn hoàn thành'} · ${p.tasks?.length||0} công việc</p>${progress(p)}${(p.tasks||[]).map(t=>`<div class="wj-project-task-read"><span>${t.done?'✓':'○'}</span><span>${esc(t.text)}</span></div>`).join('')}</section>` : '',
      extra,
    });
  }

  function projectEditor(id) {
    if(!localEdit)return notFound('Chỉ chỉnh sửa dự án trên bản nội bộ chạy bằng START.bat');
    const p=id?PROJ[id]:null;if(id&&!p)return notFound('Không tìm thấy dự án');
    setActive('projects',id);
    let tasks=(p?.tasks||[]).map(t=>({...t}));
    view(pageHead(p?'Chỉnh sửa dự án':'Tạo dự án','Lưu nội bộ trên máy; Tổng quan cập nhật ngay.')+`<section class="card wj-project-form"><div class="vjb-layout"><label class="vjb-field">Tên dự án<input id="pj-title" maxlength="200" value="${esc(p?.title||'')}"></label><label class="vjb-field">Mã dự án<input id="pj-id" maxlength="80" ${p?'readonly':''} value="${esc(p?.id||'')}" placeholder="vd: website-optimization"></label><label class="vjb-field">Trạng thái<select id="pj-status">${Object.entries(PSTATUS).map(([k,v])=>`<option value="${k}" ${(p?.status||'active')===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="vjb-field">Hạn hoàn thành<input id="pj-deadline" type="date" value="${esc(p?.deadline||'')}"></label></div><label class="vjb-field">Mô tả<textarea id="pj-summary" rows="4" maxlength="5000">${esc(p?.summary||'')}</textarea></label><div class="wj-section-head"><h2>Danh sách công việc</h2><button class="btn" id="pj-add">+ Thêm công việc</button></div><div id="pj-progress"></div><div id="pj-tasks"></div><div class="vjb-actions"><button class="btn" id="pj-save">Lưu dự án</button><a class="btn ghost" href="#/projects${p?'/'+esc(p.id):''}">Quay lại</a></div><p id="pj-msg" role="status"></p></section>`);
    const draw=()=>{const done=tasks.filter(t=>t.done).length;$('#pj-progress').innerHTML=progress({progress:tasks.length?Math.round(done/tasks.length*100):null})+'<p class="muted sm">'+done+' / '+tasks.length+' công việc hoàn thành</p>';$('#pj-tasks').innerHTML=tasks.map((t,i)=>`<div class="wj-project-task-edit" data-i="${i}"><input type="checkbox" aria-label="Hoàn thành" ${t.done?'checked':''}><input type="text" maxlength="1000" aria-label="Tên công việc" value="${esc(t.text)}"><button class="btn ghost" data-remove>Xóa</button></div>`).join('');};
    $('#pj-add').onclick=()=>{tasks.push({id:crypto.randomUUID(),text:'',done:false});draw();$('#pj-tasks').lastElementChild.querySelector('input[type=text]').focus();};
    $('#pj-tasks').oninput=e=>{const row=e.target.closest('[data-i]');if(!row)return;const t=tasks[+row.dataset.i];if(e.target.type==='checkbox'){t.done=e.target.checked;const n=tasks.filter(x=>x.done).length;$('#pj-progress').innerHTML=progress({progress:Math.round(n/tasks.length*100)})+'<p class="muted sm">'+n+' / '+tasks.length+' công việc hoàn thành</p>';}else t.text=e.target.value;};
    $('#pj-tasks').onclick=e=>{const btn=e.target.closest('[data-remove]');if(!btn)return;const i=+btn.closest('[data-i]').dataset.i;if(tasks[i].text&&!confirm('Xóa công việc này khỏi danh sách?'))return;tasks.splice(i,1);draw();};
    $('#pj-save').onclick=async()=>{const btn=$('#pj-save');btn.disabled=true;try{const title=$('#pj-title').value.trim();const code=$('#pj-id').value.trim()||fold(title).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);const res=await fetch('/api/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:code,create:!p,title,summary:$('#pj-summary').value,status:$('#pj-status').value,deadline:$('#pj-deadline').value,tasks})});const data=await res.json();if(!res.ok)throw Error(data.error);WJ=window.WJ=data;prepare();buildSidebar();location.hash='#/projects/'+code;toast('Đã lưu dự án');}catch(e){$('#pj-msg').textContent=e.message;btn.disabled=false;}};
    draw();
  }

  // ---------- Quản lý công việc ----------
  const localEdit=location.origin==='http://127.0.0.1:8765';
  window.WJLocalRefresh=async()=>{if(!localEdit)return false;const r=await fetch('/api/rebuild',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(!r.ok)throw Error('Không cập nhật được danh mục');WJ=window.WJ=await r.json();prepare();buildSidebar();return true;};
  const PHASE={todo:'Chưa làm',doing:'Đang làm',blocked:'Bị chặn',done:'Hoàn thành'};
  const backlogDraft=new Map();
  const draftKey='wj-backlog-draft-v2';
  if(localEdit){try{for(const x of JSON.parse(localStorage.getItem(draftKey)||'[]'))if(x&&typeof x.id==='string')backlogDraft.set(x.id,x);}catch(e){console.warn('Draft recovery',e);}}
  function persistDraft(){try{localStorage.setItem(draftKey,JSON.stringify([...backlogDraft.values()]));}catch(e){console.warn('Draft storage',e);}}
  async function commitTasks(changes){
    const res=await fetch('/api/backlog/bulk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({changes})});
    const data=await res.json();if(!res.ok)throw Error(data.error||'Không lưu được');WJ=window.WJ=data;prepare();buildSidebar();
  }
  function taskEvidence(b){
    const dates=knownWorkDates(b,today()),events=[];
    if(validFlowDate(b.firstSeen))events.push([b.firstSeen,'Ghi nhận công việc']);
    dates.forEach(d=>events.push([d,b.status==='done'&&d===b.resolved?'Hoàn thành theo dữ liệu hiện tại':'Có nhật ký làm việc']));
    const updated=String(b.updated||'').slice(0,10);
    if(validFlowDate(updated))events.push([updated,'Cập nhật gần nhất']);
    events.sort((a,b)=>a[0].localeCompare(b[0]));
    return `<details class="flow-task-evidence"><summary>Mốc hoạt động đã ghi nhận · ${events.length}</summary><div>${events.map(([d,label])=>`<p><b>${esc(dmy(d))}</b> · ${esc(label)}</p>`).join('')||'<p>Chưa có dữ liệu.</p>'}<p class="muted sm">Chỉ các mốc đã lưu; chưa phải lịch sử đầy đủ của mọi lần thay đổi trạng thái hoặc deadline.</p></div></details>`;
  }
  function taskLocation(b){
    const t=today(), {start,end}=weekRange(weekKey(t)), tomorrow=addDays(t,1);
    if(b.archived)return 'Lưu trữ';
    if((b.phase|| (b.status==='done'?'done':'todo'))==='done')return b.resolved===t?'Đã hoàn thành hôm nay':'Đã hoàn thành';
    if(b.deadline&&b.deadline<=t)return b.deadline<t?'Quá hạn':'Đến hạn hôm nay';
    if(b.firstSeen<t)return 'Chuyển tiếp từ ngày trước';
    if(b.firstSeen===tomorrow||b.deadline===tomorrow)return 'Kế hoạch ngày mai';
    if(b.firstSeen<=end&&(!b.deadline||b.deadline<=end))return 'Còn lại trong tuần';
    return 'Công việc các tuần sau';
  }
  function taskLinks(b,focused=false){
    const id=esc(encodeURIComponent(b.id)), week=weekKey(today()), report=weekly.find(w=>w.id===week);
    const showToday=!b.archived&&(b.status!=='done'||b.resolved===today());
    return '<div class="wj-task-nav" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;align-items:center">'+
      (focused?'':'<a class="btn" href="#/backlog?task='+id+'">Chi tiết công việc</a>')+
      (!b.archived&&b.status!=='done'?'<a class="btn flow-focus-link" href="#/focus?task='+id+'">Tập trung ↗</a>':'')+
      (showToday?'<a class="btn" href="#/today?task='+id+'">Vị trí: '+esc(taskLocation(b))+' ↗</a>':'')+
      '<a class="btn" href="'+(report?'#/weekly/'+esc(week):'#/backlog?week=1')+'">Tuần '+esc(week)+' ↗</a>'+
      (b.project&&PROJ[b.project]?'<a class="btn" href="#/projects/'+esc(encodeURIComponent(b.project))+'">Dự án ↗</a>':'')+
      (b.source&&daily.some(d=>d.id===b.source)?'<a class="btn" href="#/daily/'+esc(b.source)+'">Báo cáo gốc ↗</a>':'')+
      (!localEdit?'<a class="btn" href="http://127.0.0.1:8765/#/backlog?task='+id+'">Mở bản chỉnh sửa trên máy ↗</a>':'')+'</div>';
  }
  function flowStats(){
    const tasks=(WJ.backlog||[]).filter(b=>!b.archived), completed=tasks.filter(b=>b.status==='done');
    const dates=new Set(completed.map(b=>b.resolved).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&d<=today()));
    let cursor=dates.has(today())?today():addDays(today(),-1), streak=0;
    while(dates.has(cursor)){streak++;cursor=addDays(cursor,-1);}
    const xp=completed.length*20, level=1+Math.floor(xp/100);
    const week=weekRange(weekKey(today())), weeklyDone=completed.filter(b=>b.resolved>=week.start&&b.resolved<=today()).length;
    return {completed:completed.length,open:tasks.length-completed.length,xp,level,streak,weeklyDone,knowledge:(WJ.knowledge||[]).length,projects:(WJ.projects||[]).filter(p=>p.status==='done').length};
  }
  function flowPet(level){
    const unlocked=level>=5, kind=unlocked?'kitsune':'kodama';
    return '<svg class="flow-pet" viewBox="0 0 120 100" aria-hidden="true">'+(unlocked?
    '<g stroke="#754956" stroke-width="2.5" stroke-linejoin="round"><path d="M46 84Q5 76 9 37Q41 43 48 68" fill="#e6a17c"/><ellipse cx="66" cy="80" rx="30" ry="16" fill="#db966e"/><path d="M36 45L31 10 58 30H75L98 9 94 46Q96 75 66 78Q35 74 36 45" fill="#f4c6a3"/><path d="M40 57L66 72 91 57Q86 79 66 80Q44 78 40 57" fill="#fff3df"/><g class="flow-pet-eyes" fill="#754956"><circle cx="54" cy="49" r="3"/><circle cx="79" cy="49" r="3"/></g><path d="M63 62h7l-3 4z" fill="#754956"/></g>':
    '<g stroke="#6c796d" stroke-width="2.5"><ellipse cx="60" cy="82" rx="27" ry="12" fill="#dce5c9"/><path d="M45 32Q25 9 45 7Q62 4 65 33Q79 7 92 19Q101 35 77 42" fill="#9eb98f"/><path d="M28 63Q24 30 60 28Q96 29 92 63Q90 84 60 84Q30 83 28 63" fill="#f1efd8"/><g class="flow-pet-eyes" fill="#5f7064"><circle cx="47" cy="57" r="4"/><circle cx="73" cy="57" r="4"/></g><path d="M55 69q5 5 10 0" fill="none"/></g>')+'</svg><span>'+ (kind==='kitsune'?'Kitsune · Cáo linh':'Kodama · Linh hồn rừng')+'</span>';
  }
  function flowAchievementsPage(){
    setActive('achievements');const v=flowStats();
    const badges=[['✦','First Quest','Hoàn thành 1 công việc',v.completed,1],['✧','Quest Hunter','Hoàn thành 10 công việc',v.completed,10],['❖','Master of Flow','Hoàn thành 50 công việc',v.completed,50],['☀','Seven Days','Chuỗi 7 ngày hoàn thành công việc',v.streak,7],['月','Weekly Momentum','Hoàn thành 10 công việc tuần này',v.weeklyDone,10],['書','Wisdom Keeper','Có 10 tài liệu kiến thức',v.knowledge,10],['旗','Pathfinder','Hoàn tất 1 dự án',v.projects,1]];
    view('<section class="flow-feature-hero flow-character-hero"><div><small>旅人 · TRAVELER PROFILE</small><h1>Hành trình của bạn</h1><p>20 XP cho mỗi công việc hiện đang hoàn thành. 100 XP lên một cấp.</p><div class="flow-level"><b>LV. '+v.level+'</b><span>'+v.xp+' XP</span></div><div class="flow-xp"><i style="width:'+(v.xp%100)+'%"></i></div><small>'+ (100-v.xp%100)+' XP tới cấp tiếp theo</small></div><div class="flow-avatar">'+questCompanion(v.completed,v.completed+v.open)+'<div class="flow-pet-wrap">'+flowPet(v.level)+'</div></div></section>'+
    '<div class="flow-feature-grid">'+[['Nhiệm vụ hoàn thành',v.completed],['Chuỗi ngày hiện tại',v.streak],['Hoàn thành tuần này',v.weeklyDone]].map(([l,n])=>'<section class="card flow-score"><small>'+l+'</small><strong>'+n+'</strong></section>').join('')+'</div><h2 class="flow-feature-title">Bộ sưu tập thành tựu</h2><div class="flow-badge-grid">'+badges.map(([glyph,name,desc,val,target])=>'<section class="card flow-achievement '+(val>=target?'unlocked':'locked')+'"><span class="flow-badge-glyph">'+glyph+'</span><div><b>'+name+'</b><p>'+desc+'</p><small>'+(val>=target?'Đã mở khóa':val+' / '+target)+'</small><div class="flow-xp"><i style="width:'+Math.min(100,val/target*100)+'%"></i></div></div></section>').join('')+'</div><p class="muted sm">XP và thành tựu tính lại từ dữ liệu hiện có, không phải lịch sử thưởng vĩnh viễn. Mở lại hoặc lưu trữ task có thể làm thay đổi XP. Không tính trùng ID trong danh sách hiện tại.</p>');
  }
  function flowMapPage(){
    setActive('world');const v=flowStats();
    const places=[['','dashboard','Town Hub','Tổng quan',17,24],['today','today','Daily Quest','Hôm nay',49,20],['backlog','backlog','Guild Hall','Quản lý việc',80,28],['daily','daily','Journal Room','Báo cáo ngày',22,57],['weekly','weekly','Planning Shrine','Báo cáo tuần',50,53],['projects','projects','Adventure Isles','Dự án',79,64],['kb','kb','Wisdom Grove','Kiến thức',18,85],['changelog','changelog','Memory Trail','Lịch sử',48,87],['achievements','projects','Spirit Lodge','Nhân vật',79,87]];
    view('<section class="flow-feature-hero"><div><small>世界地図 · WORLD MAP</small><h1>Khám phá Flow World</h1><p>Mỗi địa điểm dẫn tới một khu vực làm việc thật.</p><a class="btn neo-primary" href="#/focus">Bắt đầu tập trung</a></div><div class="flow-map-mini">'+flowPet(v.level)+'</div></section><div class="flow-map" aria-label="Bản đồ điều hướng"><svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="flow-sea" x2="1" y2="1"><stop stop-color="#6b8d93"/><stop offset="1" stop-color="#3e596b"/></linearGradient></defs><rect width="1000" height="600" fill="url(#flow-sea)"/><g fill="#a9b397" stroke="#e7dcc0" stroke-width="4"><path d="M45 95Q140 20 280 55T490 115Q520 215 370 260T95 230Z"/><path d="M590 70Q825 15 940 105T890 270L620 250Z"/><path d="M48 338Q220 235 405 325T460 560L115 580Z"/><path d="M550 340Q735 255 925 340T935 580L570 565Z"/></g><g fill="#718b79" opacity=".7"><path d="M105 150l60-75 60 75zM680 174l80-95 80 95zM610 450l55-70 55 70zM185 450l60-80 60 80z"/></g><path class="world-route" d="M170 144Q350 90 490 120T800 168L790 384Q680 320 500 318L220 342L180 510H480L790 522" fill="none" stroke="#fff0c8" stroke-width="5" stroke-dasharray="10 14"/><g class="world-cloud" fill="#fff6e2" opacity=".5"><ellipse cx="30" cy="40" rx="70" ry="15"/><ellipse cx="540" cy="275" rx="80" ry="14"/></g></svg>'+places.map(([route,ic,label,vi,x,y])=>'<a class="flow-map-pin" style="left:'+x+'%;top:'+y+'%" href="#/'+route+'"><span>'+icon(ic)+'</span><b>'+label+'</b><small>'+vi+'</small></a>').join('')+'</div><p class="muted sm">Các tuyến đường chỉ mang tính minh họa, không biểu thị phụ thuộc giữa công việc.</p>');
  }
  const focusKey='flow-focus-active-v2',focusHistoryKey='flow-focus-history-v1';
  let focusState=null;
  function focusLoad(){
    if(focusState)return focusState;
    try{focusState=JSON.parse(localStorage.getItem(focusKey)||'null');}catch{}
    if(!focusState||!Number.isFinite(focusState.duration)||focusState.duration<=0||!Number.isFinite(focusState.elapsed)||focusState.elapsed<0)focusState={duration:1500,elapsed:0,since:0,task:'',title:'',note:'',active:false,kind:'work'};
    return focusState;
  }
  function focusPersist(){try{localStorage.setItem(focusKey,JSON.stringify(focusLoad()));return true;}catch{return false;}}
  function focusElapsed(){const f=focusLoad();return Math.min(f.duration,f.elapsed+(f.since?Math.max(0,Math.floor((Date.now()-f.since)/1000)):0));}
  function focusClock(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
  function focusPause(){const f=focusLoad();f.elapsed=focusElapsed();f.since=0;focusPersist();}
  function focusToggle(){
    const f=focusLoad();if(f.since)focusPause();else if(focusElapsed()<f.duration){f.active=true;f.since=Date.now();focusPersist();}focusPaint();
  }
  function focusReadHistory(){try{const a=JSON.parse(localStorage.getItem(focusHistoryKey)||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
  function focusHistoryPaint(){const el=$('#flow-focus-history');if(!el)return;el.innerHTML=focusReadHistory().slice(-12).reverse().map(x=>'<div class="flow-session"><span>'+esc(x.title||'Tập trung tự do')+'</span><b>'+Math.round(x.seconds/60*10)/10+' phút</b><small>'+esc(x.date)+(x.kind==='break'?' · Nghỉ':'')+'</small>'+(x.note?'<p class="flow-session-note">'+esc(x.note)+'</p>':'')+'</div>').join('')||'<p class="muted">Chưa có phiên tập trung.</p>';}
  function focusReset(n,kind){const f=focusLoad();Object.assign(f,{duration:n,elapsed:0,since:0,active:false,kind:kind||'work'});focusPersist();focusPaint();}
  function focusSave(){
    const f=focusLoad();focusPause();if(!f.elapsed){toast('Chưa có thời gian để lưu');focusPaint();return false;}
    const h=focusReadHistory();h.push({task:f.task,title:f.title||'Tập trung tự do',seconds:f.elapsed,date:today(),note:f.note,kind:f.kind});
    try{localStorage.setItem(focusHistoryKey,JSON.stringify(h.slice(-200)));}catch{toast('Không lưu được phiên tập trung');return false;}
    f.note='';try{localStorage.removeItem('flow-focus-note-v1');}catch{}const note=$('#flow-focus-note');if(note)note.value='';focusReset(f.duration,f.kind);focusHistoryPaint();toast('Đã lưu phiên tập trung');return true;
  }
  function focusPaint(){
    const f=focusLoad(),elapsed=focusElapsed(),left=f.duration-elapsed;
    if(f.since&&left===0){focusPause();toast('Hết giờ tập trung — hãy lưu phiên');}
    const label=left===0?'Hết giờ · Chờ lưu':f.since?(f.kind==='break'?'Đang nghỉ':'Đang tập trung'):f.active?'Đang tạm dừng':'Sẵn sàng';
    const clock=$('#flow-clock'),bar=$('#flow-time-bar'),status=$('#flow-focus-status'),btn=$('#flow-timer-start'),task=$('#flow-focus-task');
    if(clock)clock.textContent=focusClock(left);if(bar)bar.style.width=(elapsed/f.duration*100)+'%';if(status)status.textContent=label;if(btn){btn.textContent=f.since?'Tạm dừng':f.active?'Tiếp tục':'Bắt đầu';btn.disabled=left===0;}if(task)task.disabled=f.active;
    const dock=$('#flow-focus-dock');if(dock){dock.hidden=!f.active;dock.querySelector('.focus-dock-time').textContent=focusClock(left);dock.querySelector('.focus-dock-label').textContent=label;dock.querySelector('.focus-dock-task').textContent=f.title||'Tập trung tự do';const toggle=dock.querySelector('[data-focus-toggle]');toggle.textContent=f.since?'Ⅱ':'▶';toggle.disabled=left===0;toggle.setAttribute('aria-label',f.since?'Tạm dừng':'Tiếp tục');dock.querySelector('.focus-dock-bar i').style.width=(elapsed/f.duration*100)+'%';}
  }
  function quickNotesInit(){
    const key='flow-quick-notes-v1';let notes=[],active=null,query='',filter='all',storageOK=true,closing=null,motion=null;
    const colors=['rose','sage','amber','lavender','plain'];
    try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))notes=saved.filter(n=>n&&typeof n.id==='string'&&typeof n.body==='string');}catch{storageOK=false;}
    const launcher=document.createElement('button');launcher.type='button';launcher.id='flow-note-launcher';launcher.className='btn';launcher.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>';launcher.title='Ghi chú nhanh (Alt+N)';launcher.setAttribute('aria-label','Ghi chú nhanh');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','flow-note-popup');
    const panel=document.createElement('aside');panel.id='flow-note-popup';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Ghi chú nhanh');
    panel.innerHTML='<header class="flow-note-head"><div><small>手帳 · POCKET JOURNAL</small><h2>Sổ ghi chú</h2></div><div class="flow-note-head-actions"><button class="btn" type="button" data-note-export-all title="Sao lưu tất cả ghi chú">↓ Sao lưu</button><button class="btn" type="button" data-note-expand aria-label="Mở rộng">⤢</button><button class="btn" type="button" data-note-close aria-label="Thu nhỏ ghi chú">−</button></div></header><div class="flow-note-workspace"><div class="flow-note-sidebar"><div class="flow-note-tools"><input type="search" placeholder="Tìm ghi chú..." aria-label="Tìm ghi chú" data-note-search><button class="btn" type="button" data-note-new>＋ Mới</button></div><div class="flow-note-filters"><button class="btn" data-filter="all">Tất cả</button><button class="btn" data-filter="pinned">Đã ghim</button><button class="btn" data-filter="archived">Lưu trữ</button></div><div class="flow-note-list" data-note-list></div></div><div class="flow-note-editor" data-note-editor><input type="text" placeholder="Tiêu đề ghi chú" aria-label="Tiêu đề ghi chú" data-note-title><div class="flow-note-meta"><input placeholder="Nhãn, cách nhau bằng dấu phẩy" aria-label="Nhãn ghi chú" data-note-tags><div class="flow-note-colors">'+colors.map(c=>'<button type="button" data-note-color="'+c+'" title="'+c+'" aria-label="Màu '+c+'"></button>').join('')+'</div></div><div class="flow-note-toolbar"><button class="btn" data-insert="heading" title="Tiêu đề mục">H</button><button class="btn" data-insert="bullet">• Danh sách</button><button class="btn" data-insert="check">☑ Checklist</button><button class="btn" data-insert="date">Ngày giờ</button><button class="btn" data-insert="line">Đường kẻ</button><button class="btn" data-note-preview>Đọc / Tick</button></div><textarea placeholder="Ghi bất cứ điều gì..." aria-label="Nội dung ghi chú" data-note-body></textarea><div class="flow-note-preview" data-note-reading hidden></div><div class="flow-note-actions"><button class="btn" type="button" data-note-pin>Ghim</button><button class="btn" type="button" data-note-copy>Sao chép</button><button class="btn" type="button" data-note-duplicate>Nhân bản</button><button class="btn" type="button" data-note-task>→ Task</button><button class="btn" type="button" data-note-export>TXT ↓</button><button class="btn" type="button" data-note-archive>Lưu trữ</button><button class="btn" type="button" data-note-delete>Xóa</button></div><div class="flow-note-count" data-note-count></div></div></div><footer data-note-status role="status"></footer>';
    document.body.append(launcher,panel);
    const q=s=>panel.querySelector(s),current=()=>notes.find(n=>n.id===active),body=q('[data-note-body]');
    const status=t=>q('[data-note-status]').textContent=t;
    const persist=()=>{try{localStorage.setItem(key,JSON.stringify(notes));storageOK=true;status('Đã tự lưu trên thiết bị này');return true;}catch{storageOK=false;status('Không lưu được — hãy sao chép nội dung trước khi đóng trang.');return false;}};
    const renderList=()=>{const f=query.toLowerCase(),shown=notes.filter(n=>(filter==='archived'?!!n.archived:!n.archived&&(filter!=='pinned'||n.pinned))&&((n.title||'')+' '+n.body+' '+(n.tags||'')).toLowerCase().includes(f)).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.updated||0)-(a.updated||0));q('[data-note-list]').innerHTML=shown.map(n=>'<button type="button" class="flow-note-item '+(n.id===active?'selected':'')+'" data-note-id="'+esc(n.id)+'" data-paper="'+(colors.includes(n.color)?n.color:'plain')+'"><b>'+(n.pinned?'◆ ':'')+esc(n.title||n.body.trim().slice(0,32)||'Ghi chú mới')+'</b><small>'+esc(n.body.trim().slice(0,80)||'Chưa có nội dung')+'</small><small>'+esc(n.tags||'')+'</small></button>').join('')||'<p class="muted sm">Không có ghi chú.</p>';panel.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));};
    const count=()=>{const n=current();if(!n)return;const lines=n.body.split('\n'),all=lines.filter(l=>/^\s*[-*] \[[ xX]\]/.test(l)),done=all.filter(l=>/\[[xX]\]/.test(l));q('[data-note-count]').textContent=n.body.length+' ký tự · '+(n.body.trim()?n.body.trim().split(/\s+/).length:0)+' từ'+(all.length?' · Checklist '+done.length+'/'+all.length:'')+(n.updated?' · '+new Date(n.updated).toLocaleString('vi-VN'):'');};
    const reading=()=>{const n=current();if(!n)return;q('[data-note-reading]').innerHTML=n.body.split('\n').map((l,i)=>{const match=l.match(/^\s*[-*] \[([ xX])\]\s*(.*)$/);if(match)return '<label class="flow-note-check"><input type="checkbox" data-check-line="'+i+'" '+(match[1].toLowerCase()==='x'?'checked':'')+'><span>'+esc(match[2])+'</span></label>';if(/^#{1,3} /.test(l))return '<h3>'+esc(l.replace(/^#+ /,''))+'</h3>';if(/^---+$/.test(l))return '<hr>';return '<div>'+ (esc(l)||'&nbsp;')+'</div>';}).join('');};
    const preview=on=>{body.hidden=on;q('[data-note-reading]').hidden=!on;q('[data-note-preview]').textContent=on?'Chỉnh sửa':'Đọc / Tick';if(on)reading();};
    const select=id=>{active=id;const n=current();q('[data-note-editor]').hidden=!n;if(n){q('[data-note-title]').value=n.title||'';body.value=n.body;q('[data-note-tags]').value=n.tags||'';q('[data-note-pin]').textContent=n.pinned?'Bỏ ghim':'Ghim';q('[data-note-archive]').textContent=n.archived?'Khôi phục':'Lưu trữ';q('[data-note-editor]').dataset.paper=colors.includes(n.color)?n.color:'plain';panel.querySelectorAll('[data-note-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.noteColor===(n.color||'plain'))));preview(false);count();}renderList();};
    const add=(source={})=>{const id=typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);notes.push({id,title:source.title||'',body:source.body||'',tags:source.tags||'',color:source.color||'plain',pinned:false,updated:Date.now()});filter='all';query='';q('[data-note-search]').value='';select(id);persist();q('[data-note-title]').focus();};
    const animate=(from,to,done)=>{if(motion)motion.cancel();if(!panel.animate||document.documentElement.dataset.neoMotion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}const dx=from.left-to.left,dy=from.top-to.top,sx=from.width/to.width,sy=from.height/to.height;motion=panel.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.25,borderRadius:'28px'},{transform:'none',opacity:1,borderRadius:'22px'}],{duration:340,easing:'cubic-bezier(.22,.8,.2,1)',direction:closing?'reverse':'normal'});motion.onfinish=()=>{motion=null;done();};};
    const open=()=>{closing=null;panel.hidden=false;launcher.setAttribute('aria-expanded','true');if(!current()){if(notes.some(n=>!n.archived))select(notes.find(n=>!n.archived).id);else add();}if(!storageOK)status('Chưa thể đọc hoặc lưu ghi chú trên thiết bị này.');animate(launcher.getBoundingClientRect(),panel.getBoundingClientRect(),()=>{});};
    const close=()=>{if(panel.hidden||closing)return;closing=true;launcher.setAttribute('aria-expanded','false');animate(launcher.getBoundingClientRect(),panel.getBoundingClientRect(),()=>{if(closing){panel.hidden=true;closing=null;launcher.focus();}});};
    launcher.onclick=()=>panel.hidden||closing?open():close();
    q('[data-note-close]').onclick=close;q('[data-note-new]').onclick=()=>add();
    q('[data-note-expand]').onclick=()=>{panel.classList.toggle('flow-note-full');q('[data-note-expand]').textContent=panel.classList.contains('flow-note-full')?'⤡':'⤢';};
    q('[data-note-search]').oninput=e=>{query=e.target.value;renderList();};
    panel.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderList();});
    q('[data-note-list]').onclick=e=>{const b=e.target.closest('[data-note-id]');if(b)select(b.dataset.noteId);};
    const edit=()=>{const n=current();if(!n)return;n.title=q('[data-note-title]').value;n.body=body.value;n.tags=q('[data-note-tags]').value;n.updated=Date.now();persist();renderList();count();};
    q('[data-note-title]').oninput=edit;body.oninput=edit;q('[data-note-tags]').oninput=edit;
    panel.querySelectorAll('[data-note-color]').forEach(b=>b.onclick=()=>{const n=current();if(!n)return;n.color=b.dataset.noteColor;n.updated=Date.now();persist();select(n.id);});
    const inserts={heading:'# ',bullet:'- ',check:'- [ ] ',line:'---\n'};
    panel.querySelectorAll('[data-insert]').forEach(b=>b.onclick=()=>{if(!current())return;preview(false);const value=b.dataset.insert==='date'?new Date().toLocaleString('vi-VN'):inserts[b.dataset.insert];const pos=body.selectionStart,prefix=pos&&body.value[pos-1]!=='\n'&&b.dataset.insert!=='date'?'\n':'';body.setRangeText(prefix+value,pos,body.selectionEnd,'end');body.focus();edit();});
    q('[data-note-preview]').onclick=()=>preview(!body.hidden);
    q('[data-note-reading]').onchange=e=>{if(!e.target.hasAttribute('data-check-line'))return;const n=current(),lines=n.body.split('\n'),i=Number(e.target.dataset.checkLine);lines[i]=lines[i].replace(/^(\s*[-*] )\[[ xX]\]/,'$1['+(e.target.checked?'x':' ')+']');body.value=lines.join('\n');edit();};
    q('[data-note-pin]').onclick=()=>{const n=current();if(!n)return;n.pinned=!n.pinned;persist();select(n.id);};
    q('[data-note-copy]').onclick=()=>{const n=current();if(n)copyText([n.title,n.body].filter(Boolean).join('\n'),'Đã sao chép ghi chú');};
    q('[data-note-task]').onclick=async()=>{const n=current();if(!n)return;if(!localEdit){toast('Mở bản localhost để tạo công việc');return;}if(backlogBusy||backlogDraft.size){toast('Lưu các thay đổi công việc trước');return;}const existing=(WJ.backlog||[]).find(b=>b.id===n.taskId);if(existing){close();location.hash='#/backlog?task='+encodeURIComponent(existing.id);return;}const title=(n.title||n.body.split('\n')[0]).trim();if(!title){toast('Ghi chú chưa có nội dung');return;}if(!confirm('Tạo công việc từ ghi chú: '+title+'?'))return;const id='manual-'+crypto.randomUUID();backlogBusy=true;try{await commitTasks([{id,create:true,text:title,project:'',phase:'todo',priority:'normal',deadline:'',note:n.body,firstSeen:today(),archived:false}]);n.taskId=id;persist();close();toast('Đã tạo và liên kết công việc');}catch(e){toast('Chưa tạo được: '+e.message);return;}finally{backlogBusy=false;}location.hash='#/backlog?task='+encodeURIComponent(id);};
    q('[data-note-duplicate]').onclick=()=>{const n=current();if(n)add({...n,title:(n.title||'Ghi chú')+' (bản sao)'});};
    const download=(name,content,type)=>{const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);};
    q('[data-note-export]').onclick=()=>{const n=current();if(n)download((n.title||'note').replace(/[\\/:*?"<>|]/g,'-')+'.txt',[n.title,n.body].filter(Boolean).join('\n'),'text/plain;charset=utf-8');};
    q('[data-note-export-all]').onclick=()=>download('flow-notes-'+today()+'.json',JSON.stringify(notes,null,2),'application/json');
    q('[data-note-archive]').onclick=()=>{const n=current();if(!n)return;n.archived=!n.archived;persist();select(n.id);};
    q('[data-note-delete]').onclick=()=>{const n=current();if(!n||!confirm('Xóa ghi chú này?'))return;notes=notes.filter(x=>x.id!==n.id);persist();select(notes.find(x=>!x.archived)?.id||null);};
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
    document.addEventListener('keydown',e=>{if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();launcher.click();}});
    window.flowNotesOpen=id=>{if(panel.hidden||closing)open();if(id&&notes.some(n=>n.id===id)){filter=notes.find(n=>n.id===id).archived?'archived':'all';select(id);}};
    status(storageOK?'Lưu riêng trên trình duyệt':'Không đọc được dữ liệu ghi chú');
  }
  function focusInit(){
    focusLoad();const dock=document.createElement('aside');dock.id='flow-focus-dock';dock.hidden=true;dock.innerHTML='<div class="focus-dock-top"><span class="focus-dock-label"></span><a href="#/focus" aria-label="Mở Focus Mode">↗</a></div><div class="focus-dock-task"></div><div class="focus-dock-controls"><b class="focus-dock-time">25:00</b><button class="btn" data-focus-toggle>▶</button><button class="btn" data-focus-save>Lưu</button></div><div class="focus-dock-bar"><i></i></div>';document.body.append(dock);dock.querySelector('[data-focus-toggle]').onclick=focusToggle;dock.querySelector('[data-focus-save]').onclick=focusSave;focusPaint();setInterval(focusPaint,250);
    document.addEventListener('visibilitychange',focusPaint);
  }
  function flowFocusPage(){
    setActive('focus');const f=focusLoad();
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    const tasks=(WJ.backlog||[]).filter(b=>!b.archived&&b.status==='open');
    if(!f.active&&tasks.some(b=>b.id===params.get('task'))){f.task=params.get('task');f.title=tasks.find(b=>b.id===f.task).text;focusPersist();}
    if(f.task&&!tasks.some(b=>b.id===f.task))tasks.push({id:f.task,text:f.title||'Công việc đã chọn'});
    const selected=f.task;
    view('<section class="flow-feature-hero flow-focus-hero"><div><small>静寂 · FOCUS SANCTUARY</small><h1>Không gian tập trung</h1><p>Chọn nhiệm vụ, dành thời gian cho một việc duy nhất.</p></div>'+flowWorldScene('focus')+'</section><section class="card flow-focus-panel"><label>Công việc<select id="flow-focus-task"><option value="">Tập trung tự do</option>'+tasks.map(b=>'<option value="'+esc(b.id)+'" '+(b.id===selected?'selected':'')+'>'+esc(b.text)+'</option>').join('')+'</select></label><label class="flow-note-label">Ghi chú phiên tập trung<textarea id="flow-focus-note" rows="4" placeholder="Mục tiêu, ý tưởng, kết quả hoặc việc cần làm tiếp..."></textarea></label><p class="muted sm">Ghi chú nháp được lưu trên trình duyệt này.</p><div class="flow-focus-presets"><button class="btn" data-minutes="25">25 phút</button><button class="btn" data-minutes="50">50 phút</button><button class="btn" data-minutes="5">Nghỉ 5 phút</button></div><div class="flow-clock" id="flow-clock">25:00</div><div class="flow-xp"><i id="flow-time-bar" style="width:0%"></i></div><p id="flow-focus-status" role="status">Sẵn sàng</p><div class="flow-focus-actions"><button class="btn neo-primary" id="flow-timer-start">Bắt đầu</button><button class="btn" id="flow-timer-reset">Đặt lại</button><button class="btn" id="flow-timer-save">Kết thúc & lưu thời gian</button>'+(localEdit?'<button class="btn" id="flow-timer-done">Hoàn thành công việc</button>':'')+'</div></section><section class="card flow-focus-history"><h2>Nhật ký tập trung trên thiết bị này</h2><div id="flow-focus-history"></div></section>');
    const task=$('#flow-focus-task'),note=$('#flow-focus-note');
    if(!f.note&&!f.active){try{f.note=localStorage.getItem('flow-focus-note-v1')||'';}catch{}}
    note.value=f.note||'';note.oninput=()=>{f.note=note.value;focusPersist();};
    task.onchange=()=>{f.task=task.value;f.title=tasks.find(b=>b.id===f.task)?.text||'';focusPersist();};
    $('#flow-timer-start').onclick=focusToggle;
    $('#flow-timer-save').onclick=focusSave;
    $('#flow-timer-reset').onclick=()=>{if(f.active&&!confirm('Bỏ phiên chưa lưu?'))return;focusReset(f.duration,f.kind);};
    Array.from(document.querySelectorAll('[data-minutes]')).forEach(b=>b.onclick=()=>{if(f.active&&!confirm('Bỏ phiên chưa lưu?'))return;const n=Number(b.dataset.minutes);focusReset(n*60,n===5?'break':'work');});
    if(localEdit)$('#flow-timer-done').onclick=async()=>{const id=f.task;if(!id){toast('Chọn một công việc trước');return;}if(backlogDraft.size||backlogBusy){toast('Lưu bản nháp công việc trước');return;}backlogBusy=true;try{if(focusElapsed()&&!focusSave())return;await commitTasks([{id,phase:'done'}]);f.task='';f.title='';focusPersist();if(document.body.dataset.neoPage==='focus')flowFocusPage();neoCelebrate();}catch(e){toast('Chưa lưu: '+e.message);}finally{backlogBusy=false;}};
    focusHistoryPaint();focusPaint();
  }
  function personalRead(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
  function personalArray(key){const a=personalRead(key,[]);return Array.isArray(a)?a:[];}
  function personalDownload(name,data){const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
  function personalHead(k,title,description,scene){return '<section class="flow-feature-hero"><div><small>'+k+'</small><h1>'+title+'</h1><p>'+description+'</p></div>'+flowWorldScene(scene)+'</section>';}
  function flowCommandInit(){
    const d=document.createElement('dialog');d.id='flow-command';d.innerHTML='<header><b>⌘ Command Center</b><button type="button" class="btn" data-command-close>Esc</button></header><input type="search" placeholder="Tìm công việc, báo cáo, dự án, ghi chú..." aria-label="Tìm lệnh"><div data-command-results></div>';document.body.append(d);
    const input=d.querySelector('input'),results=d.querySelector('[data-command-results]');
    const items=()=>[...NAV.map(([r,ic,label])=>({label,sub:'Điều hướng',href:'#/'+r})),{label:'Mở Quick Note',sub:'Ghi chú',note:true},...(WJ.backlog||[]).map(t=>({label:t.text,sub:'Công việc',href:'#/backlog?task='+encodeURIComponent(t.id)})),...(WJ.projects||[]).map(p=>({label:p.title,sub:'Dự án',href:'#/projects/'+encodeURIComponent(p.id)})),...(WJ.reports||[]).map(r=>({label:r.title||r.id,sub:'Báo cáo',href:'#/'+r.type+'/'+encodeURIComponent(r.id)})),...personalArray('flow-quick-notes-v1').filter(n=>!n.archived).map(n=>({label:n.title||n.body?.slice(0,60)||'Ghi chú',sub:'Note',note:true,id:n.id}))];
    let found=[],selected=0;const draw=()=>{const term=fold(input.value);found=items().filter(x=>fold(String(x.label)+' '+x.sub).includes(term)).slice(0,30);selected=0;paint();};
    const paint=()=>{results.innerHTML=found.map((x,i)=>'<button type="button" data-command-index="'+i+'" class="'+(i===selected?'selected':'')+'"><b>'+esc(String(x.label))+'</b><small>'+esc(x.sub)+'</small></button>').join('')||'<p>Không tìm thấy kết quả.</p>';};
    const choose=i=>{const x=found[i];if(!x)return;d.close();if(x.note)window.flowNotesOpen?.(x.id);else location.hash=x.href;};
    const open=()=>{if(d.open)return;d.showModal();input.value='';draw();input.focus();};
    input.oninput=draw;d.querySelector('[data-command-close]').onclick=()=>d.close();results.onclick=e=>{const b=e.target.closest('[data-command-index]');if(b)choose(Number(b.dataset.commandIndex));};
    d.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,Math.min(found.length-1,selected+(e.key==='ArrowDown'?1:-1)));paint();results.querySelector('.selected')?.scrollIntoView({block:'nearest'});}else if(e.key==='Enter'&&e.target===input){e.preventDefault();choose(selected);}};
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(d.open)d.close();else open();}},true);
    const trigger=document.createElement('button');trigger.id='flow-command-launcher';trigger.className='btn';trigger.textContent='⌘';trigger.title='Command Center · Ctrl+K';trigger.setAttribute('aria-label','Mở bảng lệnh');trigger.onclick=open;document.body.append(trigger);
  }
  function calendarDay(tasks,date,now){
    const future=date>now;
    const state=future?null:dailyState(tasks,date,now);
    const unique=[...new Map(tasks.filter(b=>!b.archived&&b.id&&b.firstSeen<=date).map(b=>[b.id,b])).values()];
    const deadlines=unique.filter(b=>b.deadline===date);
    const due=future?deadlines.filter(b=>b.status==='open'):state.groups.due;
    const done=future?[]:state.done;
    const work=future?[]:unique.filter(b=>knownWorkDates(b,date).includes(date)&&!done.some(x=>x.id===b.id));
    return {future,deadlines,due,done,work,late:future?[]:state.groups.late,unset:future?[]:state.groups.unset,upcoming:future?[]:state.groups.upcoming,planned:future?unique.filter(b=>b.status==='open'&&b.firstSeen===date&&b.deadline!==date):[]};
  }
  // Attendance is separate from task deadlines and report counts.
  const ATTENDANCE_LABELS={work:'Đi làm',off:'Nghỉ cả ngày','am-off':'Nghỉ sáng · làm chiều','pm-off':'Làm sáng · nghỉ chiều',unknown:'Không có dữ liệu',rest:'Chủ nhật · nghỉ'};
  // Personal calendar policy: past/current days from Dec 2026 default to work.
  // Public catalogs do not expose or infer private attendance.
  const ATTENDANCE_START='2026-12-01';
  function attendanceStatus(date,now=today()){
    if(WJ.publicMode===true)return 'unknown';
    const value=WJ.attendance?.[date];
    // Chủ nhật là ngày làm thêm, không tính công dù đã ghi 'Đi làm'.
    if(date>=ATTENDANCE_START&&parse(date).getDay()===0&&(!value||value==='work'))return 'rest';
    if(['work','off','am-off','pm-off'].includes(value))return value;
    if(date>=ATTENDANCE_START&&date<=now)return parse(date).getDay()===0?'rest':'work';
    return 'unknown';
  }
  function attendanceLabel(status,date,now){
    if(date>now)return status==='unknown'?'Chưa đến ngày':'Dự kiến · '+ATTENDANCE_LABELS[status];
    return ATTENDANCE_LABELS[status];
  }
  function flowCalendarPage(){
    setActive('calendar');
    const now=today(),params=new URLSearchParams(location.hash.split('?')[1]||'');
    const chosen=validFlowDate(params.get('date'))?params.get('date'):now,mode=params.get('mode')==='week'?'week':'month',month=chosen.slice(0,7);
    const first=month+'-01',offset=(parse(first).getDay()+6)%7,start=mode==='week'?weekRange(weekKey(chosen)).start:addDays(first,-offset);
    const num=mode==='week'?7:Math.ceil((offset+new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate())/7)*7;
    const tasks=WJ.backlog,data=calendarDay(tasks,chosen,now),report=daily.find(r=>r.date===chosen);
    const href=(date=chosen,layout=mode,group='')=>'#/calendar?date='+encodeURIComponent(date)+'&mode='+layout+(group?'&group='+encodeURIComponent(group):'');
    const move=n=>{if(mode==='week')return addDays(chosen,n*7);const d=parse(first);d.setMonth(d.getMonth()+n);return ymd(d);};
    const attendance=attendanceStatus(chosen,now,data,report);
    const monthDays=new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate();
    const stats={work:0,off:0,'am-off':0,'pm-off':0,unknown:0,rest:0};
    for(let i=0;i<monthDays;i++){
      const date=addDays(first,i);if(date>now)continue;
      stats[attendanceStatus(date,now)]++;
    }
    const half=stats['am-off']+stats['pm-off'];
    const workUnits=stats.work+half/2,offUnits=stats.off+half/2;
    const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:1});
    const summary=`<section class="card flow-attendance-summary"><div class="wj-section-head"><div><h2>Ngày làm &amp; ngày nghỉ · ${month.slice(5)}/${month.slice(0,4)}</h2><p class="muted sm">Từ 01/12/2026, ngày đã đến mặc định đi làm (trừ Chủ nhật, không tính); chỉ cần ghi ngày nghỉ. Nửa ngày = 0,5 ngày.</p></div></div><div class="flow-attendance-stats"><div data-attendance="work"><small>Tổng ngày công</small><strong>${fmt(workUnits)}</strong><span>${stats.work} ngày đủ + ${half} nửa ngày</span></div><div data-attendance="off"><small>Tổng ngày nghỉ</small><strong>${fmt(offUnits)}</strong><span>${stats.off} ngày đủ + ${half} nửa ngày</span></div><div data-attendance="work"><small>Tổng số ngày</small><strong>${stats.work+stats.off+half}</strong><span>Tính cả ngày nghỉ và nửa ngày</span></div></div>${localEdit?'<div class="flow-attendance-controls"><button type="button" class="btn" id="attendance-export">Xuất JSON</button><label class="btn" for="attendance-import">Nhập JSON</label><input id="attendance-import" type="file" accept=".json,application/json" hidden><small class="muted">Lưu local, đồng bộ snapshot mã hóa; nhập chỉ cập nhật các ngày có trong file.</small></div>':''}</section>`;
    const attendancePanel=`<div class="flow-attendance-editor"><span class="flow-attendance-badge" data-attendance="${attendance}">${attendanceLabel(attendance,chosen,now)}</span>${localEdit?`<label class="fld">Ngày làm / ngày nghỉ<select id="attendance-select">${['unknown','work','off','am-off','pm-off'].map(k=>`<option value="${k}" ${attendance===k?'selected':''}>${k==='unknown'?'Theo mặc định':ATTENDANCE_LABELS[k]}</option>`).join('')}</select></label><button class="btn" id="attendance-save" type="button">Lưu trạng thái</button>`:'<small class="muted">Chỉnh sửa trên bản local.</small>'}</div>`;
    const labels={late:'Quá hạn chuyển tiếp',due:data.future?'Đã lên hạn':'Đến hạn, còn mở',done:'Hoàn thành trong ngày',work:'Có nhật ký làm việc',unset:'Chưa có deadline',upcoming:'Còn mở, hạn sau ngày này',deadlines:'Tất cả deadline gốc',planned:'Dự kiến phát sinh'};
    const keys=data.future?['due','planned']:['late','due','done','work','unset','upcoming'];
    const requested=params.get('group'),selected=keys.includes(requested)||requested==='deadlines'?requested:'';
    const row=b=>`<a class="flow-evidence-row" ${localEdit&&b.status==='open'?'draggable="true" data-drag-task="'+esc(b.id)+'"':''} href="#/backlog?task=${encodeURIComponent(b.id)}"><div><b>${esc(MD.plain(b.text))}</b><small>${esc(pName(b.project||'')||'Chưa gán dự án')}</small></div><div><small>Deadline: ${b.deadline?esc(dmy(b.deadline)):'Chưa đặt'}</small><small>${b.status==='done'&&b.resolved&&b.resolved<=chosen?'Xong '+esc(dmy(b.resolved)):b.deadline&&b.deadline<chosen?'Trễ hạn '+daysBetween(b.deadline,chosen)+' ngày tại ngày chốt':'Phát sinh '+esc(dmy(b.firstSeen))}</small></div><span>↗</span></a>`;
    const list=k=>data[k].length?data[k].map(row).join(''):empty('Không có công việc.');
    const firstGroup=keys.find(k=>data[k].length>0);
    const detail=k=>`<details class="flow-cal-detail-group" ${params.get('show')==='detail'&&k===firstGroup?'open':''}><summary><b>${labels[k]}</b><strong>${data[k].length}</strong></summary><div>${list(k)}</div></details>`;
    const tiles=Array.from({length:num},(_,i)=>{
      const date=addDays(start,i),d=calendarDay(tasks,date,now),hasReport=daily.some(r=>r.date===date);
      const att=attendanceStatus(date,now,d,daily.find(r=>r.date===date));
      const outside=mode==='month'&&date.slice(0,7)!==month;
      const shortLabel=att==='am-off'?'Nghỉ sáng':att==='pm-off'?'Nghỉ chiều':att==='off'?'Nghỉ':att==='work'?'Đi làm':att==='rest'?'CN':date>now?'Tương lai':'Chưa rõ';
      const attBadge=outside?'':`<span class="flow-attendance-badge" data-attendance="${att}" title="${esc(attendanceLabel(att,date,now))}">${shortLabel}</span>`;
      const badges=[d.due.length?`<span data-tone="due">${d.due.length} hạn mở</span>`:'',d.done.length?`<span data-tone="done">${d.done.length} xong</span>`:'',d.work.length?`<span data-tone="work">${d.work.length} task làm</span>`:'',hasReport?'<span data-tone="report">Báo cáo</span>':''].filter(Boolean).join('');
      return `<div class="flow-cal-day flow-cal-compact ${date===chosen?'selected':''} ${date===now?'today':''} ${outside?'outside':''}" data-cal-date="${date}" data-attendance="${att}"><a class="flow-cal-cell-link" href="${esc(href(date)+'&show=detail')}" ${date===chosen?'aria-current="date"':''} aria-label="${esc(dmy(date)+': '+d.due.length+' hạn còn mở, '+d.done.length+' hoàn thành, '+d.work.length+' có nhật ký'+(hasReport?', có báo cáo':'')+', '+attendanceLabel(att,date,now))}"><b>${Number(date.slice(-2))}</b>${attBadge}${outside?'':badges}</a></div>`;
    }).join('');
    view(pageHead('Lịch công việc','Theo dõi ngày làm, ngày nghỉ và công việc cần xử lý theo ngày.')+summary+
      `<section class="card flow-cal-agenda"><div class="wj-section-head"><div><small class="muted sm">${chosen===now?'HÔM NAY':data.future?'NGÀY TƯƠNG LAI':'NGÀY ĐANG XEM'}</small><h2>${esc(wd(chosen)+', '+dmy(chosen))}</h2></div><div class="flow-cal-actions">${report?`<a class="btn" href="#/daily/${encodeURIComponent(report.id)}">Mở báo cáo ngày ↗</a>`:'<span class="muted sm">Chưa có báo cáo ngày</span>'}<a class="btn" href="${esc(href(now))}">Hôm nay</a></div></div>
      ${attendancePanel}<div class="flow-report-kpis flow-cal-kpis">${keys.map(k=>`<a class="card flow-report-kpi" data-cal-tone="${k}" href="${esc(href(chosen,mode,k)+'&show=detail')}" ${selected===k?'aria-current="true"':''}><small>${labels[k]}</small><strong>${data[k].length}</strong><span>Xem chi tiết ↗</span></a>`).join('')}</div>
      <p class="muted sm">${data.future?'Chỉ hiển thị kế hoạch đã ghi nhận, không dự đoán hoàn thành.':chosen<now?'Tình trạng lịch sử suy ra từ ngày phát sinh, hoàn thành và deadline hiện lưu.':'Việc quá hạn vẫn cần xử lý hôm nay, nhưng deadline gốc không đổi.'}</p></section>
      <section class="card flow-cal-shell"><div class="flow-cal-toolbar"><a class="btn" href="${esc(href(move(-1)))}" aria-label="Kỳ trước">←</a><b>${mode==='week'?'Tuần '+weekKey(chosen):'Tháng '+month.slice(5)+'/'+month.slice(0,4)}</b><a class="btn" href="${esc(href(move(1)))}" aria-label="Kỳ sau">→</a><a class="btn" href="${esc(href(chosen,mode==='week'?'month':'week'))}">${mode==='week'?'Xem tháng':'Xem tuần'}</a><label class="fld flow-cal-date-input">Chọn ngày<input id="cal-jump" type="date" value="${chosen}"></label></div><div class="flow-cal-legend"><span class="flow-attendance-badge" data-attendance="work">Đi làm</span><span class="flow-attendance-badge" data-attendance="off">Nghỉ cả ngày</span><span class="flow-attendance-badge" data-attendance="am-off">Nghỉ nửa ngày</span></div><div class="flow-cal-legend"><span data-tone="due">Hạn còn mở</span><span data-tone="done">Hoàn thành</span><span data-tone="work">Task có nhật ký</span><span data-tone="report">Có báo cáo</span></div><div id="flow-calendar-grid">${['T2','T3','T4','T5','T6','T7','CN'].map(x=>'<div class="flow-cal-weekday">'+x+'</div>').join('')}${tiles}</div><p class="muted sm">Bấm vào ngày để xem chi tiết. Lịch không lặp lại toàn bộ backlog; việc quá hạn nằm ở tổng quan của ngày đang chọn.</p></section>
      ${`<section class="card flow-cal-agenda flow-evidence-panel" id="cal-detail" tabindex="-1"><div class="wj-section-head"><div><h2>Chi tiết ngày ${dmy(chosen)}</h2><p class="muted sm">${selected?labels[selected]+' · '+data[selected].length+' công việc':'Chọn nhóm để xem công việc'}</p></div><div class="flow-cal-actions">${report?`<a class="btn" href="#/daily/${encodeURIComponent(report.id)}">Mở báo cáo ngày ↗</a>`:''}${selected?`<a class="btn" href="${esc(href()+'&show=detail')}">Tất cả nhóm</a>`:''}</div></div>${selected?list(selected):[...keys,'deadlines'].map(detail).join('')}</section>`}
      <p class="muted sm">Các nhóm có thể giao nhau, không cộng thành tổng. ${localEdit?'Kéo việc còn mở từ danh sách vào ô lịch để đổi deadline sau khi xác nhận.':'Bản online chỉ xem; đổi deadline tại bản trên máy.'}</p>`);
    const saveAttendance=async changes=>{
      const res=await fetch('/api/attendance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({changes})});
      const result=await res.json();if(!res.ok)throw Error(result.error||'Không lưu được chấm công');
      WJ=window.WJ=result;prepare();flowCalendarPage();toast('Đã lưu chấm công trên máy');
    };
    if(localEdit){
      $('#attendance-save').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;try{await saveAttendance({[chosen]:$('#attendance-select').value});}catch(err){toast(err.message);}finally{btn.disabled=false;}};
      $('#attendance-export').onclick=()=>personalDownload('attendance-'+month+'.json',WJ.attendance||{});
      $('#attendance-import').onchange=async e=>{const input=e.target,file=input.files[0];if(!file)return;try{
        if(file.size>100000)throw Error('File quá lớn');
        const changes=JSON.parse(await file.text());
        if(!changes||typeof changes!=='object'||Array.isArray(changes))throw Error('File phải là đối tượng ngày → trạng thái');
        const entries=Object.entries(changes);
        if(!entries.length||entries.length>366||entries.some(([d,v])=>!validFlowDate(d)||!['work','off','am-off','pm-off','unknown'].includes(v)))throw Error('Ngày hoặc trạng thái không hợp lệ');
        if(confirm('Cập nhật '+entries.length+' ngày? Các ngày khác được giữ nguyên.'))await saveAttendance(changes);
      }catch(err){toast(err.message);}finally{input.value='';}};
    }
    $('#cal-jump').onchange=e=>{if(validFlowDate(e.target.value))navigate(href(e.target.value)+'&show=detail');};
    $('#view').ondragstart=e=>{const node=e.target.closest('[data-drag-task]');if(localEdit&&node)e.dataTransfer.setData('text/plain',node.dataset.dragTask);};
    $('#flow-calendar-grid').ondragover=e=>{if(localEdit&&e.target.closest('[data-cal-date]'))e.preventDefault();};
    $('#flow-calendar-grid').ondrop=async e=>{e.preventDefault();const cell=e.target.closest('[data-cal-date]'),id=e.dataTransfer.getData('text/plain');if(!localEdit||!cell||!WJ.backlog.some(b=>b.id===id&&b.status==='open'))return;if(backlogBusy||backlogDraft.size){toast('Lưu bản nháp trước');return;}if(!confirm('Đổi deadline sang '+dmy(cell.dataset.calDate)+'?'))return;backlogBusy=true;try{await commitTasks([{id,deadline:cell.dataset.calDate}]);flowCalendarPage();toast('Đã đổi deadline');}catch(err){toast(err.message);}finally{backlogBusy=false;}};
  }
  // Analytics and warnings use recorded task dates, never fabricate missing history.
  function validFlowDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&ymd(parse(d))===d;}
  function knownWorkDates(b,cutoff){
    return [...new Set([...(Array.isArray(b.workDates)?b.workDates:[]),b.lastWorked,b.status==='done'?b.resolved:''].filter(d=>validFlowDate(d)&&d<=cutoff))].sort();
  }
  function alertGroups(tasks,t){
    const active=(tasks||[]).filter(b=>!b.archived&&b.status==='open'&&validFlowDate(b.firstSeen)&&b.firstSeen<=t);
    const last=b=>knownWorkDates(b,t).at(-1)||'';
    return {late:active.filter(b=>b.deadline&&b.deadline<t),due:active.filter(b=>b.deadline===t),soon:active.filter(b=>b.deadline>t&&b.deadline<=addDays(t,7)),unset:active.filter(b=>!b.deadline),
      stale:active.filter(b=>last(b)&&daysBetween(last(b),t)>=3),unknown:active.filter(b=>!last(b)&&daysBetween(b.firstSeen,t)>=3),blocked:active.filter(b=>b.phase==='blocked')};
  }
  function flowPeriod(kind,anchor,now){
    const d=parse(anchor),y=d.getFullYear(),m=d.getMonth();
    let start,end,previousStart;
    if(kind==='week'){start=weekRange(weekKey(anchor)).start;end=addDays(start,6);previousStart=addDays(start,-7);}
    else {const step=kind==='year'?12:kind==='quarter'?3:1,month=kind==='year'?0:kind==='quarter'?Math.floor(m/3)*3:m;
      start=ymd(new Date(y,month,1));end=ymd(new Date(y,month+step,0));previousStart=ymd(new Date(y,month-step,1));}
    const cutoff=end>now?now:end;
    const prevEnd=addDays(start,-1),prevCutoff=addDays(previousStart,Math.max(0,daysBetween(start,cutoff)));
    return {start,end,cutoff,previousStart,previousCutoff:prevCutoff>prevEnd?prevEnd:prevCutoff};
  }
  function flowPeriodStats(tasks,start,end){
    const all=(tasks||[]).filter(b=>!b.archived&&validFlowDate(b.firstSeen)&&b.firstSeen<=end);
    const completed=b=>b.status==='done'&&validFlowDate(b.resolved)&&b.resolved<=end;
    const opened=all.filter(b=>b.firstSeen>=start),done=all.filter(b=>completed(b)&&b.resolved>=start);
    const open=all.filter(b=>!completed(b)),late=open.filter(b=>validFlowDate(b.deadline)&&b.deadline<end);
    const withDeadline=done.filter(b=>validFlowDate(b.deadline)),ontime=withDeadline.filter(b=>b.resolved<=b.deadline);
    return {opened,done,open,late,withDeadline,ontime};
  }
  function flowReadRows(list,t){
    return list.length?list.map(b=>{
      const last=knownWorkDates(b,t).at(-1);
      return `<a class="flow-evidence-row" href="#/backlog?task=${encodeURIComponent(b.id)}"><div><b>${esc(MD.plain(b.text))}</b><small>${esc(pName(b.project||'')||'Chưa gán dự án')}</small></div><div><small>Phát sinh: ${esc(dmy(b.firstSeen))}</small><small>Deadline: ${b.deadline?esc(dmy(b.deadline)):'Chưa đặt'}</small><small>Làm gần nhất: ${last?esc(dmy(last)):'Chưa có nhật ký'}${b.status==='done'&&b.resolved&&b.resolved<=t?' · Xong '+esc(dmy(b.resolved)):''}</small></div><span aria-hidden="true">↗</span></a>`;
    }).join(''):empty('Không có công việc trong nhóm này.');
  }
  function flowReadHeading(title,sub){return pageHead(title,sub);}
  function flowAnalyticsPage(){
    setActive('analytics');
    const query=new URLSearchParams(location.hash.split('?')[1]||''),now=today();
    const kind=['week','month','quarter','year'].includes(query.get('period'))?query.get('period'):'month';
    const anchor=validFlowDate(query.get('date'))&&query.get('date')<=now?query.get('date'):now;
    const project=query.get('project')||'',metric=query.get('metric')||'',period=flowPeriod(kind,anchor,now);
    const {start,cutoff,previousStart,previousCutoff}=period;
    const tasks=WJ.backlog.filter(b=>!project||(project==='unassigned'?!b.project:b.project===project));
    const stats=flowPeriodStats(tasks,start,cutoff),prev=flowPeriodStats(tasks,previousStart,previousCutoff);
    const labels={opened:'Phát sinh trong kỳ',done:'Hoàn thành trong kỳ',open:'Còn mở tại ngày chốt',late:'Quá hạn tại ngày chốt',ontime:'Hoàn thành đúng hạn'};
    const href=(m='',p=project,day='')=>'#/analytics?period='+kind+'&date='+encodeURIComponent(anchor)+'&project='+encodeURIComponent(p)+(m?'&metric='+encodeURIComponent(m):'')+(day?'&bucket='+encodeURIComponent(day):'');
    const bucket=query.get('bucket')||'';
    const buckets=[];let cursor=start;
    while(cursor<=cutoff){
      const end=kind==='year'?ymd(new Date(parse(cursor).getFullYear(),parse(cursor).getMonth()+1,0)):kind==='quarter'?addDays(cursor,6):cursor;
      const stop=end>cutoff?cutoff:end;
      buckets.push({start:cursor,end:stop,list:stats.done.filter(b=>b.resolved>=cursor&&b.resolved<=stop)});cursor=addDays(stop,1);
    }
    const max=Math.max(1,...buckets.map(x=>x.list.length));
    const chosenBucket=buckets.find(x=>x.start===bucket);
    const selection=Object.hasOwn(labels,metric)?(metric==='done'&&chosenBucket?chosenBucket.list:stats[metric]):null;
    const card=(k)=>`<a class="card flow-report-kpi" href="${esc(href(k))}" ${metric===k&&!chosenBucket?'aria-current="true"':''}><small>${labels[k]}</small><strong>${stats[k].length}</strong><span>${['opened','done'].includes(k)?'Kỳ trước: '+prev[k].length+' · ':''}Xem công việc ↗</span></a>`;
    const opts=(options,selected)=>options.map(([k,v])=>`<option value="${esc(k)}" ${k===selected?'selected':''}>${esc(v)}</option>`).join('');
    const projects=[...WJ.projects.map(p=>[p.id,p.title]),['unassigned','Chưa gán dự án']];
    const rows=(project?projects.filter(([id])=>id===project):projects).map(([id,label])=>{const x=flowPeriodStats(WJ.backlog.filter(b=>id==='unassigned'?!b.project:b.project===id),start,cutoff);return `<tr><th><a href="${esc(href('',id))}">${esc(label)}</a></th>${['opened','done','open','late'].map(k=>`<td><a href="${esc(href(k,id))}">${x[k].length}</a></td>`).join('')}</tr>`;}).join('');
    const focus=personalArray('flow-focus-history-v1').filter(x=>x.kind!=='break'&&x.date>=start&&x.date<=cutoff);
    view(flowReadHeading('Hiệu suất & báo cáo kỳ','Thống kê từ công việc đã lưu; bấm vào số hoặc cột để xem danh sách gốc.')+
      `<section class="card flow-report-filter"><label class="fld">Kỳ báo cáo<select id="flow-period">${opts([['week','Tuần'],['month','Tháng'],['quarter','Quý'],['year','Năm']],kind)}</select></label><label class="fld">Ngày thuộc kỳ<input id="flow-period-date" type="date" max="${now}" value="${anchor}"></label><label class="fld">Dự án<select id="flow-period-project">${opts([['','Tất cả dự án'],...projects],project)}</select></label><button class="btn" id="flow-period-now">Kỳ hiện tại</button></section>
      <p class="muted sm">Kỳ: <b>${dmy(start)} – ${dmy(cutoff)}</b> · So sánh: ${dmy(previousStart)} – ${dmy(previousCutoff)} (cùng số ngày nếu có).</p>
      <div class="flow-report-kpis">${['opened','done','open','late','ontime'].map(card).join('')}</div>
      ${selection!==null?`<section class="card flow-evidence-panel" id="flow-period-drill"><div class="wj-section-head"><h2>${labels[metric]}${metric==='done'&&chosenBucket?' · '+dmy(chosenBucket.start)+' – '+dmy(chosenBucket.end):''} · ${selection.length}</h2><a class="btn" href="${esc(href())}">Bỏ lọc</a></div>${flowReadRows(selection,cutoff)}</section>`:''}
      <section class="card flow-report-chart"><h2>Hoàn thành theo ${kind==='year'?'tháng':kind==='quarter'?'nhóm 7 ngày':'ngày'}</h2><div class="flow-report-bars">${buckets.map(x=>`<a href="${esc(href('done',project,x.start))}" aria-label="${esc(dmy(x.start)+' đến '+dmy(x.end)+': '+x.list.length+' công việc hoàn thành')}" ${chosenBucket?.start===x.start?'aria-current="true"':''}><b>${x.list.length}</b><span><i style="height:${100*x.list.length/max}%"></i></span><small>${esc(kind==='year'?x.start.slice(5,7)+'/'+x.start.slice(0,4):dm(x.start))}</small></a>`).join('')}</div></section>
      <section class="card"><h2>Theo dự án</h2><div class="flow-report-table"><table><thead><tr><th>Dự án</th><th>Phát sinh</th><th>Hoàn thành</th><th>Còn mở</th><th>Quá hạn</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <section class="card"><h2>Chất lượng hoàn thành</h2><p><b>${stats.withDeadline.length?Math.round(100*stats.ontime.length/stats.withDeadline.length)+'%':'Chưa đủ dữ liệu'}</b> đúng hạn trong ${stats.withDeadline.length} việc hoàn thành có deadline. ${stats.done.length-stats.withDeadline.length} việc hoàn thành không có deadline.</p><p>Focus ghi nhận trên thiết bị này: ${Math.round(focus.reduce((n,x)=>n+(Number(x.seconds)||0),0)/60)} phút (tất cả dự án).</p></section>
      <p class="muted sm">Số liệu dựa trên ngày phát sinh và ngày hoàn thành hiện lưu. Việc đã mở lại, lịch sử deadline đã sửa và việc lưu trữ không được khôi phục chính xác từ snapshot hiện có. Không coi thiếu dữ liệu là không có hoạt động. Kỳ này là thống kê động, không phải bản báo cáo chốt sổ.</p>`);
    const change=()=>navigate('#/analytics?period='+encodeURIComponent($('#flow-period').value)+'&date='+encodeURIComponent($('#flow-period-date').value||now)+'&project='+encodeURIComponent($('#flow-period-project').value));
    ['flow-period','flow-period-date','flow-period-project'].forEach(id=>$('#'+id).addEventListener('change',change));
    $('#flow-period-now').onclick=()=>navigate('#/analytics?period='+kind+'&date='+now+'&project='+encodeURIComponent(project));
    const drill=$('#flow-period-drill');if(drill)requestAnimationFrame(()=>{if(drill.isConnected)drill.scrollIntoView({block:'start'});});
  }
  function flowAlertsPage(){
    setActive('alerts');const t=today(),groups=alertGroups(WJ.backlog,t);
    const labels={late:'Quá hạn',due:'Đến hạn hôm nay',soon:'Đến hạn trong 7 ngày tới',unset:'Chưa đặt deadline',stale:'Nhật ký làm việc cách đây ít nhất 3 ngày',unknown:'Tồn ít nhất 3 ngày, chưa có nhật ký làm việc',blocked:'Bị chặn'};
    const params=new URLSearchParams(location.hash.split('?')[1]||''),key=params.get('group')||'late';
    const selected=Object.hasOwn(labels,key)?key:'late';
    view(flowReadHeading('Cảnh báo công việc','Rà soát các công việc cần chú ý · '+dmy(t))+
      `<div class="flow-report-kpis flow-alert-kpis">${Object.entries(labels).map(([k,label])=>`<a class="card flow-report-kpi" href="#/alerts?group=${k}" ${k===selected?'aria-current="true"':''}><small>${label}</small><strong>${groups[k].length}</strong><span>Xem công việc ↗</span></a>`).join('')}</div><section class="card flow-evidence-panel"><h2>${labels[selected]} · ${groups[selected].length}</h2>${flowReadRows(groups[selected],t)}</section><p class="muted sm">Các nhóm cảnh báo có thể trùng nhau, không cộng thành tổng. Chưa có nhật ký không có nghĩa là chưa làm. Ngưỡng 3 ngày tính theo ngày lịch. Cảnh báo cập nhật khi mở trang; không tự gửi email.</p>`);
  }
  function flowSettingsPage(){
    setActive('settings');const keys=['flow-quick-notes-v1','flow-focus-history-v1','flow-focus-active-v2','flow-focus-note-v1','wj-theme','neo-motion','flow-season'];
    view(personalHead('設定 · PERSONAL STUDIO','Cài đặt & sao lưu','Bảo vệ dữ liệu riêng trên trình duyệt. Không thay đổi file báo cáo hay công việc trên máy.','builder')+'<section class="card flow-personal-card"><h2>Backup & Recovery</h2><p>Xuất ghi chú, lịch sử Focus, phiên đang chạy và tùy chỉnh. Khôi phục sẽ thay thế các mục có trong bản sao lưu.</p><button class="btn" id="flow-backup">Tải bản sao lưu JSON</button> <label class="btn">Nhập bản sao lưu<input type="file" id="flow-restore" accept=".json,application/json" hidden></label><p id="flow-restore-status" role="status"></p></section><section class="card flow-personal-card"><h2>Không gian làm việc</h2><label>Mùa <select id="flow-season"><option value="spring">Xuân</option><option value="summer">Hè</option><option value="autumn">Thu</option><option value="winter">Đông</option></select></label> <button class="btn" data-act="theme">Đổi sáng/tối</button></section>');
    $('#flow-backup').onclick=()=>{const data={format:'flow-personal-v1',created:new Date().toISOString(),data:{}};try{keys.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)data.data[k]=v;});personalDownload('flow-backup-'+today()+'.json',data);}catch(e){toast('Không đọc được bộ nhớ: '+e.message);}};
    $('#flow-restore').onchange=async e=>{const file=e.target.files[0],status=$('#flow-restore-status');if(!file)return;try{if(file.size>10*1024*1024)throw Error('File quá lớn');const raw=JSON.parse(await file.text()),data=Array.isArray(raw)?{'flow-quick-notes-v1':JSON.stringify(raw)}:raw.format==='flow-personal-v1'?raw.data:null;if(!data||typeof data!=='object')throw Error('Sai định dạng');const entries=Object.entries(data).filter(([k])=>keys.includes(k));if(!entries.length)throw Error('Không có dữ liệu');for(const [k,v] of entries){if(typeof v!=='string')throw Error('Sai kiểu dữ liệu');if(k==='flow-quick-notes-v1'||k==='flow-focus-history-v1'){const a=JSON.parse(v);if(!Array.isArray(a)||a.some(x=>!x||typeof x!=='object'))throw Error('Danh sách không hợp lệ');if(k==='flow-quick-notes-v1'&&a.some(x=>typeof x.id!=='string'||typeof x.body!=='string'))throw Error('Ghi chú không hợp lệ');}if(k==='flow-focus-active-v2'){const f=JSON.parse(v);if(!f||!Number.isFinite(f.duration)||f.duration<=0||!Number.isFinite(f.elapsed))throw Error('Phiên Focus không hợp lệ');}}if(!confirm('Khôi phục '+entries.length+' mục? Các mục tương ứng hiện tại sẽ được thay thế.'))return;const old=entries.map(([k])=>[k,localStorage.getItem(k)]);try{entries.forEach(([k,v])=>localStorage.setItem(k,v));}catch(err){old.forEach(([k,v])=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch{}});throw err;}location.reload();}catch(err){status.textContent='Chưa khôi phục: '+err.message;}};
    const season=$('#flow-season');season.value=document.body.dataset.flowSeason||'spring';season.onchange=()=>{document.body.dataset.flowSeason=season.value;try{localStorage.setItem('flow-season',season.value);}catch{toast('Không lưu được mùa');}};
  }

  let flowSceneSerial=0;
  function flowLivingScene(page){
    const p='flscene'+(++flowSceneSerial), ref=k=>'url(#'+p+k+')';
    const palettes={daily:['#312a47','#89769b','#f9d6b3'],calendar:['#264b50','#789d87','#ffe0aa'],analytics:['#303950','#8b739d','#f6d6b0'],alerts:['#49344e','#9b716d','#ffcf9c'],weekly:['#393450','#8d829b','#ffe2ba'],focus:['#293647','#667c85','#f8d7ab'],editor:['#42354c','#9a7885','#f5d4b2']};
    const colors=palettes[page];if(!colors)return '';
    const [dark,light,gold]=colors;
    const defs='<defs><linearGradient id="'+p+'sky" x2=".9" y2="1"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient><radialGradient id="'+p+'light"><stop stop-color="'+gold+'" stop-opacity=".65"/><stop offset="1" stop-color="'+gold+'" stop-opacity="0"/></radialGradient><linearGradient id="'+p+'paper" x2="0" y2="1"><stop stop-color="#fff0d5"/><stop offset="1" stop-color="#d8bfa7"/></linearGradient><linearGradient id="'+p+'water" x2="0" y2="1"><stop stop-color="#91b8a8"/><stop offset="1" stop-color="#365e66"/></linearGradient></defs>';
    const bg='<rect width="480" height="260" rx="20" fill="'+ref('sky')+'"/><circle cx="378" cy="52" r="78" fill="'+ref('light')+'"/>';
    const star=(x,y,r,delay=0)=>'<g transform="translate('+x+' '+y+')"><path class="living-star" style="animation-delay:-'+delay+'s" d="M0 -'+r+'L'+r*.25+' -'+r*.25+' '+r+' 0 '+r*.25+' '+r*.25+' 0 '+r+' -'+r*.25+' '+r*.25+' -'+r+' 0 -'+r*.25+' -'+r*.25+'Z" fill="'+gold+'"/></g>';
    const stars=Array.from({length:9},(_,i)=>star(24+(i*79)%425,16+(i*31)%104,2+i%3, i*.51)).join('');
    const hills='<path d="M0 157L79 86l47 47 86-82 103 100 59-58 106 70V260H0Z" fill="'+dark+'" opacity=".46"/><path d="M0 181Q100 131 180 180T340 166T480 154V260H0Z" fill="'+dark+'" opacity=".7"/>';
    const petal=(x,y,i)=>'<g transform="translate('+x+' '+y+')"><path class="living-petal" style="animation-delay:-'+i*.7+'s" d="M0 0Q-7-5-5-10Q4-9 6-3Q4 1 0 0" fill="#f5c1c6" opacity=".8"/></g>';
    const lantern=(x,y)=>'<g transform="translate('+x+' '+y+')"><g class="living-lantern"><circle cy="19" r="33" fill="'+ref('light')+'"/><path d="M0-21V0M0 39v8" stroke="#f4cfa7" stroke-width="2"/><rect x="-12" width="24" height="37" rx="9" fill="#e7a17e" stroke="#765166" stroke-width="2"/><path d="M-10 7H10M-10 30H10" stroke="#b06d71"/></g></g>';
    let art='';
    if(page==='daily'||page==='editor'){
      const rain=Array.from({length:14},(_,i)=>'<g transform="translate('+(32+(i*13)%166)+' '+(26+(i*31)%135)+')"><path class="living-rain" style="animation-delay:-'+i*.13+'s" d="M0 0l-7 24" stroke="#f2ddef" stroke-width="1.6" opacity=".55"/></g>').join('');
      art=bg+'<rect x="19" y="15" width="197" height="163" rx="9" fill="#302942" stroke="#b99a91" stroke-width="7"/><circle cx="161" cy="57" r="28" fill="'+gold+'"/><path d="M24 130L72 79l41 39 48-38 51 39v55H24Z" fill="#837793"/><path d="M24 148l43-30 48 32 60-29 37 20v33H24Z" fill="#b4a0b3"/>'+rain+'<path d="M118 19v155M23 95h189" stroke="#b99a91" stroke-width="5"/><path d="M0 193h480v67H0Z" fill="#76574f"/><path d="M0 216h480M0 241h480" stroke="#a47e69" opacity=".45"/><ellipse cx="245" cy="222" rx="148" ry="17" fill="#312637" opacity=".36"/><g><path d="M106 168Q172 147 238 171Q308 147 373 168v58q-71-13-135 7-69-20-132-7Z" fill="#5b465a"/><path d="M110 162Q176 145 238 169Q304 145 368 162v56q-67-11-130 10-64-21-128-10Z" fill="'+ref('paper')+'" stroke="#c6a98e" stroke-width="2"/><path d="M238 169v59" stroke="#a68e7e" stroke-width="2"/><path d="M129 181q48-7 91 5m-91 11q48-7 84 5m43-16q48-13 91-5m-91 20q43-11 75-6" stroke="#ac9588" stroke-width="2" stroke-linecap="round"/><path class="living-ink" d="M263 211q22-8 49-7" stroke="#6e506d" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="55" fill="none"/></g><g transform="translate(321 204)"><g class="living-quill"><path d="M0 0Q10-31 69-79Q74-40 11-5" fill="#f2c9b0" stroke="#74566a" stroke-width="1.5"/><path d="M-3 4L58-64M18-19l4-20m13 6 23-10" stroke="#60475e" stroke-width="2" stroke-linecap="round"/></g></g><g transform="translate(414 190)"><ellipse cy="23" rx="23" ry="7" fill="#4c3745"/><path d="M-16-10h32l-4 30h-24Z" fill="#c3a59b" stroke="#e4c8ae"/><ellipse cy="-10" rx="16" ry="5" fill="#694854"/><path class="living-steam" d="M-5-19q-12-10 0-21t0-20M7-20q10-8 0-18" stroke="#f9e4cd" stroke-width="2.3" fill="none" opacity=".65"/></g>'+lantern(435,33);
    }else if(page==='calendar'){
      art=bg+hills+'<path d="M0 210Q120 175 215 210T480 190V260H0Z" fill="'+ref('water')+'"/><g class="living-water" stroke="#d0e0c4" stroke-width="1.7" opacity=".44"><path d="M25 226h83m31 14h61m129-21h99M239 250h81M20 249h42"/></g><path d="M32 193Q92 137 153 193M32 193h121" stroke="#c68e7a" stroke-width="9" fill="none"/><path d="M25 202h136" stroke="#564b55" stroke-width="3"/><g transform="translate(250 29)"><rect x="-8" y="8" width="169" height="153" rx="13" fill="#2b4352" opacity=".5"/><rect width="169" height="153" rx="13" fill="'+ref('paper')+'" stroke="#c5b89b" stroke-width="2"/><rect width="169" height="30" rx="13" fill="#bb8a85"/><path d="M33 -9v20M136 -9v20" stroke="#f5d4bb" stroke-width="5" stroke-linecap="round"/>'+Array.from({length:28},(_,i)=>'<rect x="'+(12+(i%7)*21)+'" y="'+(41+Math.floor(i/7)*24)+'" width="17" height="17" rx="3" fill="'+(i%7===5||i%7===6?'#d6baa8':'#c9c7ae')+'"/>').join('')+'<g transform="translate(76 89)"><rect class="living-date-ring" width="17" height="17" rx="4" fill="none" stroke="#a55b75" stroke-width="2.5"/><circle cx="8.5" cy="8.5" r="3" fill="#a55b75"/></g></g><path d="M0 3Q72 25 127 93M35 20L21 63M68 41l49-17" stroke="#564854" stroke-width="5" stroke-linecap="round" fill="none"/>'+Array.from({length:10},(_,i)=>'<g transform="translate('+(8+i*14)+' '+(17+i*6%56)+')"><circle r="9" fill="#e6b5b7"/><circle cx="4" cy="-3" r="6" fill="#f6d7c8"/><circle r="2" fill="#a56b7b"/></g>').join('')+Array.from({length:6},(_,i)=>petal(35+i*70,70+i%3*37,i)).join('');
    }else if(page==='analytics'){
      art=bg+hills+'<circle cx="340" cy="62" r="32" fill="'+gold+'" opacity=".8"/><g stroke="#f1c9b4" stroke-width="1" opacity=".38"><path d="M29 179H447M29 143H447M29 107H447M29 71H447"/></g><path d="M0 225Q120 187 240 222T480 203V260H0Z" fill="#40374f"/>'+[44,75,61,108,93,147,174].map((n,i)=>'<g transform="translate('+(48+i*56)+' 215)"><rect class="living-tower" style="animation-delay:'+i*.12+'s" x="0" y="'+(-n)+'" width="30" height="'+n+'" rx="5" fill="'+(i%2?'#a9c5ac':'#d9a3b2')+'" opacity=".9"/><path d="M6 -8h18" stroke="#fff1d3" opacity=".55"/></g>').join('')+'<path class="living-trail" d="M63 167L119 136 175 150 231 101 287 114 343 62 399 35" fill="none" stroke="#f8dab0" stroke-width="3" stroke-linecap="round" stroke-dasharray="400"/>'+[[63,167],[119,136],[175,150],[231,101],[287,114],[343,62],[399,35]].map(([x,y],i)=>star(x,y,5,i*.3)).join('')+'<g transform="translate(435 190)"><circle r="19" fill="'+ref('light')+'"/><path class="living-star" d="M0-13l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="'+gold+'"/></g>';
    }else if(page==='alerts'){
      art=bg+hills+'<path d="M0 218Q120 186 240 217T480 199V260H0Z" fill="#493c50"/><path d="M155 210L177 70h118l24 140Z" fill="#a98a86" stroke="#5a465d" stroke-width="3"/><path d="M155 70L236 18l82 52Z" fill="#66485e" stroke="#e2b7a0" stroke-width="3"/><rect x="191" y="89" width="89" height="82" rx="9" fill="#46364e" stroke="#d0aa97" stroke-width="3"/><circle cx="236" cy="128" r="59" fill="'+ref('light')+'"/><g transform="translate(236 92)"><g class="living-bell"><path d="M-21 27Q-20 4 0 4Q20 4 21 27L28 37H-28Z" fill="#f0c28f" stroke="#9b6e66" stroke-width="2.5"/><circle cy="43" r="6" fill="#dca178"/><path d="M0-12v16" stroke="#f5d8ba" stroke-width="3"/></g></g><g transform="translate(236 128)"><circle class="living-ring" r="48" fill="none" stroke="#ffdcaa" stroke-width="2"/><circle class="living-ring" style="animation-delay:-1.4s" r="48" fill="none" stroke="#ffdcaa" stroke-width="2"/></g><path d="M213 210v-26q23-26 46 0v26" fill="#644d63"/>'+lantern(57,108)+lantern(415,103);
    }else if(page==='weekly'){
      art=bg+hills+'<path d="M0 229Q115 197 240 226T480 202V260H0Z" fill="#50465c"/><g transform="translate(26 49)"><rect width="428" height="155" rx="12" fill="'+ref('paper')+'" stroke="#b69c8e" stroke-width="3"/>'+Array.from({length:7},(_,i)=>'<g transform="translate('+(13+i*58)+' 15)"><rect width="52" height="115" rx="7" fill="'+(i%2?'#dcc4b2':'#e9d7c0')+'"/><circle cx="26" cy="18" r="12" fill="#b99a9e"/><text x="26" y="22" text-anchor="middle" font-size="11" fill="#49384b">'+['T2','T3','T4','T5','T6','T7','CN'][i]+'</text><path d="M10 43h32m-32 10h24m-24 10h29" stroke="#aa9185" stroke-width="2" stroke-linecap="round"/></g>').join('')+'<path d="M39 113H387" stroke="#ac7b90" stroke-width="3" stroke-dasharray="5 6"/><g transform="translate(39 113)"><g class="living-week-token"><circle r="11" fill="#895a76" stroke="#fff1d7" stroke-width="2"/><path d="M-5 0l4 4 7-8" stroke="#fff1d7" stroke-width="2" fill="none"/></g></g></g>'+lantern(452,17);
    }else if(page==='focus'){
      art=bg+hills+'<path d="M0 220Q120 176 240 213T480 199V260H0Z" fill="#3e5359"/><circle cx="240" cy="122" r="94" fill="'+ref('light')+'"/><g transform="translate(240 127)"><circle class="living-breath" r="72" stroke="#f5d8b3" stroke-width="1.5" fill="none"/><circle class="living-breath" style="animation-delay:-2s" r="60" stroke="#d0c3d2" stroke-width="1.5" fill="none"/><path d="M-40 49Q0-19 40 49M-31 48Q0 2 31 48M0 48V-28" fill="none" stroke="#c8b8c9" stroke-width="3"/><path d="M-38 50Q0 16 38 50Q0 83-38 50" fill="#cb9fac" stroke="#f3d4c2" stroke-width="2"/><circle cy="-32" r="13" fill="'+gold+'"/></g>'+lantern(53,36)+lantern(432,36);
    }
    return defs+art+stars;
  }
  function flowSceneDetails(page){
    const star=(x,y,i)=>'<g transform="translate('+x+' '+y+')"><path class="living-star" style="animation-delay:-'+i*.65+'s" d="M0-5l1.4 3.6L5 0 1.4 1.4 0 5l-1.4-3.6L-5 0l3.6-1.4Z" fill="#ffe0ac"/></g>';
    const lights=Array.from({length:6},(_,i)=>star(19+(i*81)%442,15+(i*49)%75,i)).join('');
    if(page==='dashboard')return '<g fill="#ffdfaa" opacity=".75">'+Array.from({length:9},(_,i)=>'<circle class="living-firefly" style="animation-delay:-'+i*.57+'s" cx="'+(24+i*53)+'" cy="'+(170+i%3*23)+'" r="2.5"/>').join('')+'</g>'+lights;
    if(page==='projects'||page==='changelog')return '<g fill="#ffe5ba">'+Array.from({length:5},(_,i)=>'<circle class="living-firefly" style="animation-delay:-'+i*.8+'s" cx="'+(53+i*83)+'" cy="'+(103+i%3*37)+'" r="2.2"/>').join('')+'</g>'+lights;
    if(page==='backlog')return '<g transform="translate(379 169)"><circle class="living-ring" r="40" stroke="#ffdab2" stroke-width="2" fill="none"/></g>'+lights;
    if(page==='kb')return '<g class="living-dust" fill="#f9dfb1">'+Array.from({length:12},(_,i)=>'<circle cx="'+(24+(i*59)%430)+'" cy="'+(37+(i*31)%180)+'" r="'+(1+i%2)+'"/>').join('')+'</g>'+lights;
    return lights;
  }
  function flowWorldScene(page){
    if(window.wanoScene)return window.wanoScene(page);
    const sky=(a,b)=>'<rect width="480" height="260" rx="20" fill="'+a+'"/><circle cx="390" cy="52" r="35" fill="'+b+'" opacity=".8"/>';
    const mountain='<path d="M0 175L110 65 169 135 245 45 380 165 480 100V260H0Z" fill="#96879e" opacity=".38"/><path d="M210 85l35-40 40 45-22-8-19 9-14-11z" fill="#f8e8df"/>';
    const cloud='<g class="world-cloud" fill="#fff0de" opacity=".6"><ellipse cx="56" cy="50" rx="31" ry="10"/><ellipse cx="83" cy="49" rx="23" ry="8"/><ellipse cx="121" cy="76" rx="30" ry="7"/></g>';
    const lantern=(x,y)=>'<g transform="translate('+x+' '+y+')"><g class="world-lantern"><path d="M0 -20V0" stroke="#58404d" stroke-width="2"/><rect x="-12" width="24" height="31" rx="9" fill="#e5a17e" stroke="#784951" stroke-width="2"/><path d="M-9 6H9M-9 25H9" stroke="#a7635f"/><path d="M0 31v8" stroke="#f4d4a6" stroke-width="2"/></g></g>';
    const house=(x,y,w)=>'<g transform="translate('+x+' '+y+')"><rect y="27" width="'+w+'" height="68" rx="3" fill="#b98180"/><path d="M-10 29L'+w/2+' -7 '+(w+10)+' 29Z" fill="#493b52"/><rect x="'+(w/2-10)+'" y="55" width="20" height="40" fill="#68495d"/><rect x="9" y="41" width="16" height="18" fill="#ffe1a0" class="world-glow"/></g>';
    const paper=(x,y,rot)=>'<g transform="translate('+x+' '+y+') rotate('+rot+')"><g class="world-paper"><rect width="78" height="98" rx="5" fill="#f8e7c5" stroke="#a58269" stroke-width="2"/><circle cx="39" cy="7" r="4" fill="#a64e62"/><path d="M13 25H65M13 38H58M13 51H63M13 64H45" stroke="#b59a83" stroke-width="3" stroke-linecap="round"/><path d="M17 78l7 7 14-15" stroke="#76937d" stroke-width="4" fill="none"/></g></g>';
    const fox='<g class="world-fox"><path d="M196 208q-48-12-53-51q36 0 61 28" fill="#d78e61" stroke="#674653" stroke-width="2"/><ellipse cx="229" cy="206" rx="44" ry="27" fill="#c88166"/><path d="M186 166l-5-43 34 24 28-2 34-26-4 45q-7 38-43 38t-44-36" fill="#f3c3a2" stroke="#674653" stroke-width="3"/><path d="M187 129l20 21-17 4M271 128l-19 22 17 3" fill="#ad6571"/><path d="M193 172l20 2 17 15 17-15 20-2q-5 27-37 29t-37-29" fill="#fff2df"/><g class="world-fox-eyes" stroke="#624252" stroke-width="3" stroke-linecap="round"><path d="M205 166l8 3M248 169l8-3"/></g><circle cx="230" cy="183" r="3" fill="#624252"/></g>';
    let art='';
    switch(page){
    case 'dashboard':
      art=sky('#8d748c','#fce0b1')+mountain+cloud+'<path d="M0 210Q100 170 220 211T480 190V260H0Z" fill="#4d465c"/>'+house(28,105,90)+house(155,89,112)+house(316,120,95)+lantern(135,125)+lantern(290,116)+'<g class="world-bird" stroke="#f8deca" stroke-width="3" fill="none"><path d="M0 0q8-9 16 0q8-9 16 0M40 15q6-7 12 0q6-7 12 0"/></g><path d="M200 260l20-66h42l39 66" fill="#a58a83"/>';break;
    case 'backlog':
      art=sky('#65505e','#d4a382')+'<rect x="28" y="31" width="424" height="204" rx="10" fill="#795747" stroke="#b49070" stroke-width="8"/><path d="M45 71H435M45 166H435" stroke="#a17b60" stroke-width="2" opacity=".6"/>'+paper(65,60,-8)+paper(165,51,5)+paper(266,76,-5)+'<g class="world-stamp"><circle cx="379" cy="169" r="37" fill="#b64e62" stroke="#f3c5aa" stroke-width="4"/><path d="M363 168l11 12 24-28" stroke="#ffe4cd" stroke-width="6" stroke-linecap="round" fill="none"/></g>'+lantern(440,10);break;
    case 'projects':
      art=sky('#657e84','#e9cba0')+'<path d="M20 85Q86 20 159 77T166 160Q90 208 28 155Z M254 39Q333 14 421 72T393 150Q306 168 255 118Z M190 172Q260 129 335 199L308 251H190Z" fill="#a6b18a" stroke="#e0d6b5" stroke-width="3"/><path class="world-route" d="M90 113Q160 170 228 210T352 90" fill="none" stroke="#ffe3a7" stroke-width="4" stroke-dasharray="8 9"/>'+[[90,113],[228,210],[352,90]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><circle class="world-pin" style="animation-delay:'+i*.4+'s" r="17" fill="#edb9a3" opacity=".5"/><circle r="7" fill="#b65e73" stroke="#fff0d9" stroke-width="3"/></g>').join('')+cloud+'<g class="world-boat"><path d="M0 9h37l-9 10H8Z" fill="#66485b"/><path d="M18 8V-21L34 8Z" fill="#f6e1bf"/></g>';break;
    case 'daily':
    case 'editor':
      art=sky('#74607b','#f5c8ac')+'<rect x="34" y="24" width="156" height="153" rx="4" fill="#4b3b54" stroke="#c99d8a" stroke-width="6"/><path d="M37 127l53-49 38 32 59-62v126H37Z" fill="#aa90a8"/><path d="M112 27v147M37 100h150" stroke="#c99d8a" stroke-width="4"/><g class="world-rain" stroke="#e9d9ea" opacity=".6">'+Array.from({length:10},(_,i)=>'<path d="M'+(46+i*13)+' '+(40+i%3*18)+'l-5 19"/>').join('')+'</g><path d="M0 193h480v67H0Z" fill="#896554"/><path d="M146 177l91-12 91 12v57l-91-11-91 11z" fill="#f5e5c9" stroke="#ae9078" stroke-width="2"/><path d="M237 165v58M165 191l54-7m-54 18 54-7m37-11 54 7m-54 5 54 7" stroke="#b09884" stroke-width="2"/><g class="world-brush"><path d="M306 194l55-84" stroke="#594350" stroke-width="7" stroke-linecap="round"/><path d="M302 201l4-14 8 6z" fill="#372d43"/></g><ellipse class="world-ink" cx="308" cy="202" rx="9" ry="3" fill="#554459"/>'+lantern(420,35);break;
    case 'weekly':
      art=sky('#6b5a73','#f2cfb1')+'<rect x="35" y="35" width="410" height="190" rx="10" fill="#b99a81"/><rect x="50" y="48" width="380" height="165" rx="6" fill="#f4e2c8"/>'+Array.from({length:7},(_,i)=>'<g transform="translate('+(65+i*52)+' 72)"><rect width="43" height="112" rx="5" fill="'+(i===1?'#e9b7b5':'#e7d3ba')+'"/><text x="21" y="22" text-anchor="middle" font-size="13" fill="#725464">'+['月','火','水','木','金','土','日'][i]+'</text><path d="M9 39h25M9 50h20M9 61h22" stroke="#ad9584" stroke-width="2"/></g>').join('')+'<path class="world-route" d="M85 163H397" stroke="#ac657b" stroke-width="3" stroke-dasharray="6 6"/><g class="world-token"><circle cx="85" cy="163" r="12" fill="#8a536d" stroke="#fff1d7" stroke-width="3"/><path d="M80 163l4 4 7-8" fill="none" stroke="#fff1d7" stroke-width="2"/></g>';break;
    case 'kb':
      art=sky('#514657','#f1ca9d')+'<rect x="24" y="30" width="432" height="195" rx="6" fill="#6c514b"/>'+[40,115,345].map(x=>'<g transform="translate('+x+' 42)">'+Array.from({length:5},(_,i)=>'<rect x="'+i*13+'" y="'+(i%2*12)+'" width="10" height="'+(68-i%2*12)+'" rx="2" fill="'+['#c28e80','#e7c695','#94a69b','#b78ca5','#d4a49c'][i]+'"/>').join('')+'<path d="M-6 73h76" stroke="#c09a7c" stroke-width="5"/></g>').join('')+'<path d="M28 135H450" stroke="#c09a7c" stroke-width="5"/>'+fox+lantern(305,24)+'<g class="world-dust" fill="#f8db9e"><circle cx="168" cy="64" r="3"/><circle cx="293" cy="98" r="2"/><circle cx="325" cy="153" r="3"/></g>';break;
    case 'changelog':
      art=sky('#60556e','#f6d3ae')+mountain+cloud+'<path d="M0 200Q140 151 230 207T480 181V260H0Z" fill="#59516a"/><path class="world-route" d="M0 223Q115 172 225 220T480 200" stroke="#f6d4aa" stroke-width="4" stroke-dasharray="9 8" fill="none"/>'+[80,225,385].map((x,i)=>'<g transform="translate('+x+' '+(i===1?183:165)+')"><path d="M0 0v40" stroke="#d0ae91" stroke-width="5"/><rect x="-22" y="-10" width="44" height="22" rx="4" fill="#b17b87"/><circle class="world-pin" cy="40" r="8" fill="#f8d5a2"/></g>').join('')+lantern(450,35);break;
    case 'builder':
      art=sky('#80677f','#f6cfb2')+'<path d="M0 205h480v55H0Z" fill="#806054"/><rect x="115" y="35" width="210" height="167" rx="5" fill="#edd9b9" stroke="#a68573" stroke-width="5"/><path d="M145 168l62-92 40 59 35-30 24 63z" fill="#9a879f"/><circle cx="268" cy="75" r="19" fill="#db9e92"/><g class="world-brush"><path d="M284 165l65-82" stroke="#6a4b55" stroke-width="8" stroke-linecap="round"/><path d="M278 175l6-16 8 7z" fill="#9e617c"/></g><g class="world-dust" fill="#f8db9e"><circle cx="95" cy="86" r="4"/><circle cx="364" cy="53" r="3"/><circle cx="380" cy="144" r="4"/></g>'+lantern(420,24);break;
    default:
      art=sky('#70637d','#f5cfb8')+mountain+cloud+'<g class="world-lens" stroke="#f2dec5" stroke-width="7" fill="#bc9eb144"><circle cx="240" cy="128" r="47"/><path d="M274 163l45 45" stroke-linecap="round"/></g>';break;
    }
    const enhanced=flowLivingScene(page);
    if(enhanced)art=enhanced;
    const h=new Date().getHours(), night=h<6||h>=19;
    const ambient=night?'<rect width="480" height="260" rx="20" fill="#281c48" opacity=".22"/><g fill="#ffe8c0">'+Array.from({length:12},(_,i)=>'<circle class="world-glow" cx="'+(20+(i*73)%440)+'" cy="'+(12+(i*29)%70)+'" r="'+(1+i%2*.5)+'" style="animation-delay:'+i*.21+'s"/>').join('')+'</g>':'<path d="M480 0H360L240 260H360Z" fill="#fff0d0" opacity=".08"/>';
    const foreground='<g class="world-foreground" fill="#eab0b8" opacity=".8">'+Array.from({length:9},(_,i)=>'<ellipse class="world-drift" cx="'+(14+(i*57)%460)+'" cy="'+(18+(i*37)%215)+'" rx="3.5" ry="2" style="animation-delay:-'+i*.8+'s"/>').join('')+'</g>';
    return '<div class="quest-world world-illustration" aria-hidden="true"><svg viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" fill="none">'+art+ambient+(enhanced?'':foreground+flowSceneDetails(page))+'</svg></div>';
  }
  function decorateQuestPage(el){
    const page=document.body.dataset.neoPage||'dashboard';
    if(el.querySelector('.wj-html-workspace')||el.querySelector('.quest-hero'))return;
    // Compact themed artwork accompanies existing headings; never replaces the date picker.
    const compactScene=['daily','calendar','analytics','alerts','focus'].includes(page);
    if(compactScene){
      const header=page==='daily'?el.querySelector('.wj-day-document .doc-h'):el.querySelector('.page-h');
      if(header&&!header.querySelector('.flow-mini-scene')){
        const miniature=document.createElement('div');miniature.className='flow-mini-scene no-print';miniature.dataset.scene=page;miniature.setAttribute('aria-hidden','true');miniature.innerHTML=flowWorldScene(page);
        header.classList.add('flow-living-heading');header.append(miniature);
        if(page!=='daily')header.classList.add('flow-hero-heading');
        return;
      }
      if(page==='daily'||page==='focus')return;
    }
    const scenes={dashboard:['旅の拠点','HOME BASE','Tổng quan hành trình'],backlog:['任務','QUEST BOARD','Bảng nhiệm vụ'],daily:['日記','DAILY CHRONICLE','Nhật ký ngày'],weekly:['週間','WEEKLY JOURNEY','Hành trình tuần'],projects:['冒険','ADVENTURE MAP','Hành trình dự án'],kb:['知識','WISDOM LIBRARY','Kho kiến thức'],changelog:['記録','MEMORY TRAIL','Dấu mốc hành trình'],editor:['筆記','INK STUDIO','Soạn báo cáo'],builder:['創作','CREATIVE ATELIER','Xưởng sáng tạo'],search:['探索','DISCOVERY','Khám phá']};
    const scene=scenes[page];if(!scene)return;
    const hero=el.querySelector('.neo-hero,.wj-collection-hero');
    const art=flowWorldScene(page);
    const panel=document.createElement('div');panel.className='quest-page-scene';panel.dataset.scene=page;
    panel.innerHTML='<div class="quest-scene-tag">'+scene[1]+' · '+scene[0]+'</div>'+art;
    const destinations={dashboard:['today','Bắt đầu nhiệm vụ'],backlog:['weekly','Xem hành trình tuần'],daily:['weekly','Tổng kết tuần'],weekly:['backlog','Xử lý nhiệm vụ'],projects:['backlog','Mở bảng nhiệm vụ'],kb:['projects','Xem dự án'],changelog:['dashboard','Về căn cứ'],editor:['daily','Xem nhật ký'],builder:['daily','Xem báo cáo'],search:['kb','Khám phá thư viện']};
    const dest=destinations[page];
    if(dest){const link=document.createElement('a');link.className='world-portal';link.href='#/'+(dest[0]==='dashboard'?'':dest[0]);link.textContent=dest[1]+' ↗';panel.append(link);}
    if(hero){hero.classList.add('quest-expanded');hero.dataset.scene=page;const progress=hero.querySelector('.neo-hero-progress,.wj-collection-stats');hero.insertBefore(panel,progress||null);}
    else {if(page==='daily'&&el.querySelector('#wj-daily-date'))return;const strip=document.createElement('section');strip.className='quest-chapter no-print';strip.dataset.scene=page;strip.innerHTML='<div class="quest-chapter-copy"><small>'+scene[1]+' · '+scene[0]+'</small><h2>'+scene[2]+'</h2><a class="btn" href="#/today">Về nhiệm vụ hôm nay ↗</a></div>';strip.append(panel);el.prepend(strip);}
  }
  function questCompanion(done, total){
    if(window.wanoScene)return window.wanoScene('today');
    const mood=total>0&&done===total?'victory':done>0?'happy':'ready';
    return `<div class="quest-world" aria-hidden="true" data-mood="${mood}"><svg viewBox="0 0 320 230" xmlns="http://www.w3.org/2000/svg" fill="none">
      <circle cx="242" cy="57" r="37" fill="#fbd2c7" opacity=".9"/>
      <path d="M0 163L78 78 108 110 157 51 247 154 320 116V230H0Z" fill="#c49ab5" opacity=".42"/>
      <path d="M123 89l34-38 36 41-22-7-14 9-12-11z" fill="#fff4ef" opacity=".85"/>
      <path d="M0 177Q80 146 157 178T320 157V230H0Z" fill="#51394f"/>
      <path d="M0 191Q100 166 210 193T320 180V230H0Z" fill="#352a3f"/>
      <g fill="#d68f9b" stroke="#7c465a" stroke-width="3"><path d="M24 127h69v8H24zM19 118h79v8H19zM32 135h7v52h-7zM77 135h7v52h-7z"/><path d="M25 148h67v6H25z"/></g>
      <g class="quest-lantern" stroke="#f7c4ab" stroke-width="2"><path d="M278 26v18"/><rect x="267" y="44" width="22" height="29" rx="8" fill="#e99b91"/><path d="M270 50h16m-16 16h16M278 73v10"/></g>
      <ellipse cx="174" cy="209" rx="45" ry="8" fill="#1d1627" opacity=".5"/>
      <g class="quest-character" stroke="#392b3e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
        <g class="quest-feet" fill="#453344"><path d="M153 186v15q-13 1-12 8h25v-23z"/><path d="M182 186v15q13 1 12 8h-25v-23z"/></g>
        <path d="M147 130Q172 120 192 130l14 56q-35 17-70 0z" fill="#ad617d"/>
        <path d="M149 130l23 29 20-29M142 167h57" stroke="#f8d4cd" stroke-width="6"/>
        <path d="M169 162l-10 14 13-4 13 4-10-14" fill="#e6b185"/>
        <g class="quest-arm"><path d="M190 137q13-4 25-24l8 6q-5 30-28 40" fill="#ad617d"/><circle cx="220" cy="115" r="7" fill="#ffe1ce"/></g>
        <path d="M148 139q-18 5-18 23l12 5 13-20" fill="#ad617d"/><circle cx="135" cy="167" r="7" fill="#ffe1ce"/>
        <g class="quest-head"><path d="M128 100Q115 64 146 48Q178 27 205 52Q224 67 213 105L201 130H139Z" fill="#473344"/>
        <circle cx="169" cy="91" r="40" fill="#ffe1ce"/>
        <path d="M129 81Q123 39 170 42Q209 42 210 84Q188 79 178 60Q157 85 129 81" fill="#473344"/>
        <path d="M135 84q-7 8-4 24M204 82q8 11 3 26" stroke="#473344" stroke-width="7"/>
        <g class="quest-eyes" fill="#392b3e" stroke="none"><ellipse cx="153" cy="94" rx="4.5" ry="6"/><ellipse cx="185" cy="94" rx="4.5" ry="6"/></g>
        <g fill="#ed9da1" opacity=".85" stroke="none"><ellipse cx="145" cy="105" rx="7" ry="3.4"/><ellipse cx="192" cy="105" rx="7" ry="3.4"/></g>
        <path d="M163 109q6 7 12 0" stroke="#a85c71" fill="none"/>
        <g fill="#f5b8ce" stroke="#8c506e" stroke-width="1.2"><circle cx="199" cy="60" r="6"/><circle cx="207" cy="66" r="6"/><circle cx="198" cy="72" r="6"/><circle cx="191" cy="66" r="6"/><circle cx="199" cy="66" r="3" fill="#fbe0a5"/></g></g>
      </g>
      <g class="quest-sparkles" fill="#ffe0a6"><path d="M105 79l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M230 100l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g>
      </svg><div class="quest-caption">${mood==='victory'?'QUEST CLEAR!':mood==='happy'?'NICE PROGRESS!':'DAILY QUEST · はじめよう'}</div></div>`;
  }
  // Immediate actions save only their own fields, leaving unrelated drafts intact.
  async function saveTaskAction(changes){
    const payload=changes.map(c=>{const draft=backlogDraft.get(c.id);return draft?.create?{...draft,...c}:c;});
    await commitTasks(payload);
    for(const c of payload){const draft=backlogDraft.get(c.id);if(!draft)continue;if(c.create){backlogDraft.delete(c.id);continue;}const next={...draft};for(const k of Object.keys(c))if(k!=='id')delete next[k];if(Object.keys(next).length===1)backlogDraft.delete(c.id);else backlogDraft.set(c.id,next);}
    persistDraft();
  }
  function todayPage(){
    setActive('today');
    const t=today(),start=weekRange(weekKey(t)).start;
    const open=WJ.backlog.filter(b=>b.status==='open');
    const due=open.filter(b=>b.deadline&&b.deadline<=t);
    const carry=dailyCarryTasks(open,t).filter(b=>!due.includes(b));
    const tomorrow=addDays(t,1), next=open.filter(b=>b.firstSeen===tomorrow||b.deadline===tomorrow).filter(b=>!due.includes(b)&&!carry.includes(b));
    const weekEnd=addDays(start,6);
    const weekTasks=open.filter(b=>!due.includes(b)&&!carry.includes(b)&&!next.includes(b)&&b.firstSeen<=weekEnd&&(!b.deadline||b.deadline<=weekEnd));
    const rest=open.filter(b=>!due.includes(b)&&!carry.includes(b)&&!next.includes(b)&&!weekTasks.includes(b));
    const done=WJ.backlog.filter(b=>b.status==='done'&&b.resolved===t);
    
    const stat=(l,n)=>'<div class="stat"><span>'+l+'</span><b>'+n+'</b></div>';
    const rows=(list)=>list.length?list.map(b=>`<article data-today-task="${esc(b.id)}" class="neo-quest ${b.status==='done'?'neo-quest-done':''}"><div class="neo-check">${localEdit?`<input type="checkbox" data-finish="${esc(b.id)}" aria-label="Hoàn thành công việc" ${b.status==='done'?'checked':''}>`:'<span aria-hidden="true">◇</span>'}</div><div class="neo-quest-body"><a class="neo-quest-text" href="#/backlog?task=${esc(b.id)}">${esc(b.text)}</a>${taskRef(b)}<div class="neo-meta"><span>${esc(pName(b.project||'')||'Chưa gán dự án')}</span><span class="neo-phase ${esc(b.phase||'todo')}">${esc(b.status==='done'?'Hoàn thành':'Chưa hoàn thành')}</span>${b.priority==='high'?'<span class="neo-priority">Ưu tiên cao</span>':''}${b.deadline?`<span>Hạn ${esc(dmy(b.deadline))}</span>`:''}</div></div><a class="neo-quest-link" href="#/backlog?task=${esc(b.id)}" aria-label="Xem chi tiết công việc">↗</a></article>`).join(''):empty('Không có công việc.');
    const group=(title,sub,list,cls)=>`<section class="card neo-mission ${cls}"><header><div><small>${sub}</small><h2>${title}</h2></div><strong>${cls==='complete'?list.length:list.filter(b=>b.status!=='done').length}</strong></header>${rows(list)}</section>`;
    const total=open.length+done.length, percent=total?Math.round(done.length/total*100):0;
    const att=attendanceStatus(t,t,calendarDay(WJ.backlog,t,t),daily.find(r=>r.date===t));
    const currentReport=daily.find(r=>r.date===t);
    const dayNav=`<section class="card flow-attendance-editor no-print"><a class="btn" href="#/daily/${t}" aria-current="date">Hôm nay · ${dmy(t)}</a><span class="flow-attendance-badge" data-attendance="${att}">${ATTENDANCE_LABELS[att]}</span><a class="btn" href="#/daily/${addDays(t,-1)}">← Hôm qua</a><a class="btn" href="#/calendar?date=${t}">Lịch công việc</a>${currentReport?'':'<span class="muted sm">Chưa có báo cáo ngày đã lưu</span>'}</section>`;
    view(dayNav+`<header class="neo-hero quest-hero"><div class="neo-hero-art" aria-hidden="true"></div><div class="neo-hero-content"><span class="neo-kicker">DAILY QUEST · 今日の冒険</span><h1>Công việc hôm nay</h1><p>${esc(wd(t))}, ${dmy(t)} · ${esc(weekKey(t))}</p><div class="neo-hero-actions">${localEdit?'<a class="btn neo-primary" href="#/backlog?new=1">＋ Thêm công việc</a>':''}<a class="btn neo-secondary" href="#/backlog">Quản lý công việc</a></div></div>${questCompanion(done.length,total)}<div class="neo-hero-progress"><small>TIẾN ĐỘ CÔNG VIỆC</small><b>${percent}<sup>%</sup></b><div class="neo-meter"><i style="width:${percent}%"></i></div><span>${done.length} / ${total} việc đã xong hôm nay hoặc còn mở</span></div></header>`+
      '<section class="stats neo-stats">'+stat('Hoàn thành',done.length)+stat('Chưa hoàn thành',open.length)+'</section>'+
      (backlogDraft.size?'<p><a href="#/backlog">Có '+backlogDraft.size+' bản nháp chưa lưu · Mở Quản lý công việc</a></p>':'')+
      '<div class="neo-today-layout"><div class="neo-mission-stack">'+group('Chưa hoàn thành','',[...due,...carry,...next,...weekTasks,...rest],'normal')+group('Hoàn thành','',done,'complete')+'</div>'+
      '<aside class="neo-today-side"><section class="card neo-sidecard"><h2>Tóm tắt hôm nay</h2><p class="muted sm">Số công việc hoàn thành hôm nay và chưa hoàn thành.</p><button class="btn neo-primary" id="today-copy">Sao chép bản tóm tắt</button></section><section class="card neo-sidecard"><h2>Tiến độ dự án</h2>'+WJ.projects.filter(p=>p.status==='active').map(p=>`<a class="prow" href="#/projects/${esc(p.id)}"><div><b>${esc(p.title)}</b><small>${(p.tasks||[]).filter(t=>!t.done).length} việc chưa xong</small></div>${progress(p)}</a>`).join('')+'</section></aside></div>');
    const focusId=new URLSearchParams(location.hash.split('?')[1]||'').get('task');
    if(focusId){const target=Array.from(document.querySelectorAll('[data-today-task]')).find(el=>el.dataset.todayTask===focusId);
      if(target){target.style.outline='2px solid var(--ac)';target.style.outlineOffset='4px';requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));}
      else toast('Công việc không còn trong kế hoạch hiện tại');}
    $('#today-copy').onclick=()=>copyText(['# Công việc '+dmy(t),'## Hoàn thành',...done.map(b=>'- '+b.text),'## Chưa hoàn thành',...open.map(b=>'- '+b.text)].join('\n'),'Đã sao chép tóm tắt');
    $('#view').onchange=async e=>{const el=e.target;if(!el.hasAttribute('data-finish'))return;if(backlogBusy){el.checked=!el.checked;toast('Đang lưu công việc khác');return;}backlogBusy=true;el.disabled=true;try{await saveTaskAction([{id:el.dataset.finish,phase:el.checked?'done':'todo'}]);todayPage();toast(el.checked?'✓ Đã hoàn thành và lưu':'Đã mở lại công việc');}catch(err){el.checked=!el.checked;el.disabled=false;toast('Chưa lưu: '+err.message);}finally{backlogBusy=false;}};
  }
  let backlogBusy=false;
  function backlogRow(b) {
    const src=b.source?`<a href="#/daily/${esc(b.source)}">Báo cáo ${esc(dm(b.source))}</a>`:'Nhập tay';
    return `<div class="wj-task-read"><b>${esc(b.text)}</b><small class="muted">${esc(PHASE[b.phase]||BSTATUS[b.status])} · ${b.project?esc(pName(b.project)):'Chưa gán dự án'} · ${src}</small>${b.note?`<p>${esc(b.note)}</p>`:''}${taskRef(b,true)}${taskLinks(b)}</div>`;
  }
  // External task reference: Chrome/Edge text fragments highlight the exact quote.
  function taskHref(b) {
    try {
      const u=new URL(b.url||'');
      if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return '';
      if(b.targetText?.trim())u.hash=':~:text='+encodeURIComponent(b.targetText.trim()).replace(/-/g,'%2D');
      return u.href;
    } catch{return '';}
  }
  function taskRef(b, full=false) {
    const href=taskHref(b);
    return (href?'<a class="wj-task-source" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">↗ '+esc(b.targetText?'Mở đúng đoạn cần xử lý':'Mở trang liên quan')+'</a>':'')+
      (full&&b.targetText?'<blockquote class="wj-task-quote">'+esc(b.targetText)+'</blockquote>':'')+
      (full&&b.details?'<p><strong>Cần thực hiện:</strong> '+esc(b.details)+'</p>':'')+
      (full&&b.result?'<p><strong>Kết quả:</strong> '+esc(b.result)+'</p>':'');
  }
  function taskFields(b) {
    return '<details class="wj-task-details" '+(b.url||b.targetText||b.details||b.result?'open':'')+'><summary>Trang liên quan & chi tiết xử lý</summary><div class="wj-task-detail-grid">'+
      '<label class="vjb-field">URL trang cần xử lý<input data-key="url" type="url" maxlength="2048" placeholder="https://..." value="'+esc(b.url||'')+'"></label>'+
      '<label class="vjb-field">Đoạn chữ cần đánh dấu<input data-key="targetText" maxlength="500" placeholder="Dán nguyên văn đoạn cần tìm" value="'+esc(b.targetText||'')+'"></label>'+
      '<label class="vjb-field">Vấn đề / các bước cần làm<textarea rows="3" data-key="details" maxlength="8000">'+esc(b.details||'')+'</textarea></label>'+
      '<label class="vjb-field">Kết quả / file đã sửa<textarea rows="3" data-key="result" maxlength="8000">'+esc(b.result||'')+'</textarea></label>'+
      '</div><div class="wj-task-reference-preview">'+taskRef(b,true)+'</div></details>';
  }
  function backlogPage() {
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    const start=weekRange(weekKey(today())).start, end=addDays(start,6);
    setActive('backlog');
    let scope=['open','week','carry','future','late','done','all','archived'].includes(params.get('scope'))?params.get('scope'):params.get('carry')==='1'?'carry':params.get('week')==='1'?'week':'open', task=params.get('task')||'', q=params.get('q')||'', project=params.get('project')||'', phase=params.get('phase')||'', priority=params.get('priority')||'', board=params.get('mode')==='kanban';const picked=new Set();
    const merged=()=>[...WJ.backlog,...(WJ.archivedBacklog||[])].map(b=>({...b,...backlogDraft.get(b.id)})).concat([...backlogDraft.values()].filter(x=>x.create));
    const opt=(arr,val)=>arr.map(([k,v])=>`<option value="${esc(k)}" ${k===val?'selected':''}>${esc(v)}</option>`).join('');
    const projects=()=>[['','Chưa gán dự án'],...WJ.projects.map(p=>[p.id,p.title])];
    view(`<header class="neo-hero neo-board"><div class="neo-hero-art" aria-hidden="true"></div><div class="neo-hero-content"><span class="neo-kicker">THEO DÕI VÀ CẬP NHẬT</span><h1>Quản lý công việc</h1><p>Xem và cập nhật công việc.</p>${localEdit?'<button class="btn neo-primary" id="bl-add">＋ Thêm công việc</button>':''}</div></header>`+
      '<style>#view .wk-plan{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:16px 0}#view .wk-plan button{text-align:left;display:flex;flex-direction:column;gap:6px;padding:18px;border:1px solid var(--border,#8884);border-radius:16px;background:var(--surface,transparent);color:inherit;cursor:pointer}#view .wk-plan button:hover,#view .wk-plan button[aria-pressed=true]{outline:2px solid #8170dc;outline-offset:-2px}#view .wk-plan strong{font-size:30px;line-height:1.1}#view .wk-plan small{opacity:.75}#view .wk-card{padding:18px 20px;margin:12px 0;border:1px solid var(--border,#8884);border-left:4px solid #8170dc;border-radius:14px}#view .wk-card[data-priority=high]{border-left-color:#e08c49}#view .wk-card h3{font-size:1rem;margin:8px 0;line-height:1.5}#view .wk-card .wk-meta{display:flex;flex-wrap:wrap;gap:7px;font-size:12px}#view .wk-meta span{border:1px solid #8884;border-radius:6px;padding:4px 8px}#view .wk-card .wk-desc{margin-top:12px;line-height:1.6}#view .wk-card details{margin-top:12px}#view .wk-card summary{cursor:pointer;font-weight:600}#view .wk-card .wj-bl-task{margin:12px 0 0}#view .wk-flow{margin:0 0 14px;line-height:1.6}</style><div id="bl-stats" class="stats"></div><div class="card wj-bl-filters"><div class="wj-bl-tabs" id="bl-tabs"></div><div class="wj-bl-filter-grid"><label class="vjb-field">Tìm công việc<input id="bl-q" type="search" placeholder="Nhập từ khóa"></label><label class="vjb-field">Dự án<select id="bl-project">'+opt([['','Tất cả dự án'],...projects().slice(1)],'')+'</select></label><label class="vjb-field">Trạng thái<select id="bl-phase">'+opt([['','Tất cả'],...Object.entries(PHASE)],'')+'</select></label><label class="vjb-field">Ưu tiên<select id="bl-priority">'+opt([['','Tất cả'],['high','Cao'],['normal','Bình thường'],['low','Thấp']],'')+'</select></label></div></div><div id="bl-focus"></div><div class="wj-bl-mode"><button class="btn" id="bl-mode">Xem Kanban</button></div><div id="bl-list"></div>'+(localEdit?'<div class="wj-bl-savebar" id="bl-savebar"><span id="bl-dirty" role="status"></span><div class="vjb-actions"><button class="btn ghost" id="bl-discard">Hủy thay đổi</button><button class="btn" id="bl-save">Lưu tất cả thay đổi</button></div></div>':''));
    const ph=b=>b.phase||(b.status==='done'?'done':'todo');
    const isOpen=b=>!b.archived&&ph(b)!=='done';
    const inWeek=b=>b.firstSeen<=end&&(!b.deadline||b.deadline<=end||b.firstSeen<start);
    const current=()=>merged().filter(b=>{if(task)return b.id===task;if(scope==='archived')return b.archived&&matches(b);if(b.archived)return false;return (scope==='all'||scope==='open'&&isOpen(b)||scope==='carry'&&isOpen(b)&&b.firstSeen<start||scope==='week'&&isOpen(b)&&inWeek(b)||scope==='future'&&isOpen(b)&&!inWeek(b)||scope==='late'&&isOpen(b)&&b.deadline&&b.deadline<today()||scope==='done'&&ph(b)==='done')&&matches(b);});
    const matches=b=>(!project||b.project===project)&&(!phase||ph(b)===phase)&&(!priority||(b.priority||'normal')===priority)&&(!q||fold([b.text,b.note||'',b.url||'',b.targetText||'',b.details||'',b.result||'',pName(b.project||'')].join(' ')).includes(fold(q)));
    function updateBar(){if(!localEdit)return;const n=backlogDraft.size;$('#bl-dirty').textContent=backlogBusy?'Đang lưu…':n?n+' công việc có thay đổi chưa lưu':'Tất cả thay đổi đã lưu';$('#bl-save').disabled=!n||backlogBusy;$('#bl-discard').disabled=!n||backlogBusy;$('#bl-savebar').hidden=!n&&!backlogBusy;}
    function patch(id,key,value){const old=backlogDraft.get(id)||{id};backlogDraft.set(id,{...old,[key]:value});persistDraft();updateBar();const el=$('[data-task="'+id+'"]');if(el)el.classList.add('wj-bl-dirty');}
    const stat=(l,n,sub)=>`<div class="stat"><span>${l}</span><b>${n}</b><small>${sub}</small></div>`;
    const bulkBar=list=>localEdit&&list.length?'<div class="wj-bl-bulk flow-bulk"><label><input type="checkbox" id="bl-select-all" '+(list.every(b=>picked.has(b.id))?'checked':'')+'> Chọn tất cả đang hiện</label><strong id="bl-picked-count">'+picked.size+' đã chọn</strong><select id="bl-bulk-phase" aria-label="Trạng thái hàng loạt">'+opt(Object.entries(PHASE),'done')+'</select><button class="btn" id="bl-mark">Áp dụng trạng thái</button><select id="bl-bulk-priority" aria-label="Ưu tiên hàng loạt">'+opt([['high','Cao'],['normal','Bình thường'],['low','Thấp']],'normal')+'</select><button class="btn" id="bl-priority-apply">Đổi ưu tiên</button><input type="date" id="bl-bulk-date" aria-label="Deadline hàng loạt"><button class="btn" id="bl-date-apply">Đổi hạn</button><button class="btn" id="bl-clear-pick">Bỏ chọn</button></div>':'';
    const pick=b=>localEdit?'<label class="flow-task-pick"><input type="checkbox" data-pick-id="'+esc(b.id)+'" '+(picked.has(b.id)?'checked':'')+'> Chọn</label>':'';
    function rememberList(){const p=new URLSearchParams();p.set('scope',scope);if(q)p.set('q',q);if(project)p.set('project',project);if(phase)p.set('phase',phase);if(priority)p.set('priority',priority);if(board)p.set('mode','kanban');return '#/backlog?'+p.toString();}
    function draw(){
      $('#view').classList.toggle('flow-task-focused',Boolean(task));
      const all=merged(), active=all.filter(isOpen), carry=active.filter(b=>b.firstSeen<start), late=active.filter(b=>b.deadline&&b.deadline<today());
      $('#bl-stats').innerHTML=stat('Hoàn thành',all.filter(b=>!b.archived&&ph(b)==='done').length,'')+stat('Chưa hoàn thành',active.length,'');
      $('#bl-tabs').innerHTML=[['open','Chưa hoàn thành'],['done','Hoàn thành'],['archived','Lưu trữ']].map(([k,l])=>`<button class="btn ${scope===k?'wj-bl-active':''}" data-scope="${k}">${l}</button>`).join('');
      $('#bl-focus').innerHTML=task?'<section class="card flow-task-focus-head"><div><small class="muted">CHI TIẾT CÔNG VIỆC</small><h2>Thông tin và tiến độ</h2></div><a class="btn" href="'+esc(rememberList())+'">← Quay về danh sách</a></section>':'';
      const rank=b=>ph(b)==='done'?3:b.deadline&&b.deadline<today()?0:b.priority==='high'?1:2;
      const list=current().sort((a,b)=>rank(a)-rank(b)||(ph(a)==='done'&&ph(b)==='done'?(b.resolved||'').localeCompare(a.resolved||''):(a.deadline||'9999').localeCompare(b.deadline||'9999'))||a.firstSeen.localeCompare(b.firstSeen));
      $('#bl-mode').textContent=board?'Xem danh sách':'Xem Kanban';
      const visible=new Set(list.map(b=>b.id));for(const id of picked)if(!visible.has(id))picked.delete(id);
      if(board&&!task){
        $('#bl-list').innerHTML=bulkBar(list)+'<div class="wj-kanban">'+Object.entries(PHASE).map(([k,label])=>`<section class="card wj-kanban-col" data-column="${k}"><h3>${label} · ${list.filter(b=>ph(b)===k).length}</h3><div class="flow-kanban-scroll">${list.filter(b=>ph(b)===k).map(b=>`<div class="wj-kanban-task" draggable="${localEdit?'true':'false'}" data-drag="${esc(b.id)}">${pick(b)}<a href="${esc(rememberList()+'&task='+encodeURIComponent(b.id))}"><b>${esc(b.text)}</b></a><small>${esc(pName(b.project||'')||'Chưa gán dự án')}${b.deadline?' · Hạn '+esc(dmy(b.deadline)):' · Chưa đặt hạn'}</small>${ph(b)==='done'?`<small class="flow-kanban-done">Hoàn thành${b.resolved?' · '+esc(dmy(b.resolved)):''}</small>`:b.deadline&&b.deadline<today()?'<small class="flow-kanban-late">Quá hạn</small>':''}${localEdit?`<select aria-label="Đổi trạng thái" data-move="${esc(b.id)}">${opt(Object.entries(PHASE),k)}</select>`:''}</div>`).join('')||'<p class="muted sm">Không có công việc</p>'}</div></section>`).join('')+'</div>';
        updateBar();return;
      }
      if(!localEdit&&!task){
        $('#bl-list').innerHTML='<p class="muted sm">'+list.length+' công việc</p><div class="flow-compact-tasks">'+(list.length?list.map(b=>`<a class="flow-compact-task" href="${esc(rememberList()+'&task='+encodeURIComponent(b.id))}"><div><b>${esc(b.text)}</b><small>${esc(pName(b.project||'')||'Chưa gán dự án')}</small></div><div><span class="pill b-${ph(b)==='done'?'done':'open'}">${esc(ph(b)==='done'?'Hoàn thành':'Chưa hoàn thành')}</span><small>${ph(b)==='done'?'Hoàn thành '+(b.resolved?esc(dmy(b.resolved)):'—'):b.deadline?'Hạn '+esc(dmy(b.deadline)):'Chưa đặt hạn'}</small></div><span>↗</span></a>`).join(''):empty('Không có công việc phù hợp.'))+'</div>';return;
      }
      $('#bl-list').innerHTML=`<p class="muted sm">${list.length} công việc${backlogDraft.size?' · Bản xem trước gồm thay đổi chưa lưu':''}</p>`+bulkBar(list)+(list.length?list.map(b=>`<section class="card wk-card" data-priority="${esc(b.priority||'normal')}">${pick(b)}<div class="wk-meta"><span>${esc(PHASE[ph(b)])}</span><span>${esc(pName(b.project||'')||'Chưa gán dự án')}</span><span>${b.firstSeen?'Từ '+esc(dmy(b.firstSeen)):''}</span><span>${b.deadline?'Hạn '+esc(dmy(b.deadline)):'Chưa đặt hạn'}</span><span>Ưu tiên: ${esc(({high:'Cao',normal:'Bình thường',low:'Thấp'})[b.priority||'normal']||'Bình thường')}</span></div><h3>${esc(b.text||'Công việc mới')}</h3><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="pill">${esc(taskLocation(b))}</span>${localEdit&&!b.archived&&!b.create?`<label class="btn"><input type="checkbox" data-quick-finish="${esc(b.id)}" ${ph(b)==='done'?'checked':''}> Đã hoàn thành</label>`:''}</div>${taskLinks(b,task===b.id)}${taskRef(b)}${task===b.id?taskEvidence(b):''}${b.details?`<p class="wk-desc">${esc(b.details)}</p>`:''}${localEdit?`<details ${task===b.id||backlogDraft.has(b.id)?'open':''}><summary>Chỉnh sửa công việc / cập nhật tiến độ</summary>`+(localEdit?`<article class="card wj-bl-task ${backlogDraft.has(b.id)?'wj-bl-dirty':''}" data-task="${esc(b.id)}"><div class="wj-bl-title"><div><span class="wj-bl-phase">${esc(PHASE[ph(b)])}</span><small class="muted"> · Từ ${esc(dmy(b.firstSeen))}${b.firstSeen<start?' · Chuyển tiếp':''}</small></div><button class="btn ghost" data-archive>${b.archived?'Khôi phục':'Lưu trữ'}</button></div><label class="vjb-field">Nội dung<textarea rows="2" data-key="text" maxlength="4000">${esc(b.text)}</textarea></label>${taskFields(b)}<div class="wj-bl-fields"><label class="vjb-field">Trạng thái<select data-key="phase">${opt(Object.entries(PHASE),ph(b))}</select></label><label class="vjb-field">Ưu tiên<select data-key="priority">${opt([['high','Cao'],['normal','Bình thường'],['low','Thấp']],b.priority||'normal')}</select></label><label class="vjb-field">Hạn hoàn thành<input type="date" data-key="deadline" value="${esc(b.deadline||'')}"></label><label class="vjb-field">Dự án<select data-key="project">${opt(projects(),b.project||'')}</select></label></div><details ${b.note?'open':''}><summary>Ghi chú tiến độ</summary><textarea data-key="note" rows="3" maxlength="8000" placeholder="Đã xử lý đến đâu, cần làm gì tiếp?">${esc(b.note||'')}</textarea></details><div class="wj-bl-bottom"><label><input type="checkbox" data-done ${ph(b)==='done'?'checked':''}> Đã xong</label>${b.source?`<a href="#/daily/${esc(b.source)}">Báo cáo gốc</a>`:'<small class="muted">Công việc nhập tay</small>'}</div></article>`:backlogRow(b))+'</details>':b.note?`<p class="wk-desc">${esc(b.note)}</p>`:'<small class="muted">Bản chỉ xem</small>'}</section>`).join(''):empty('Không có công việc phù hợp.'));updateBar();
    }
    $('#bl-mode').onclick=()=>{board=!board;draw();};
    $('#bl-list').ondragstart=e=>{const el=e.target.closest('[data-drag]');if(el&&localEdit)e.dataTransfer.setData('text/plain',el.dataset.drag);};
    $('#bl-list').ondragover=e=>{if(localEdit&&e.target.closest('[data-column]'))e.preventDefault();};
    $('#bl-list').ondrop=e=>{const col=e.target.closest('[data-column]');if(!localEdit||!col)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(merged().some(b=>b.id===id&&!b.archived)){patch(id,'phase',col.dataset.column);draw();}};
    $('#bl-list').onchange=async e=>{
      const el=e.target;
      if(localEdit&&el.dataset.pickId){if(el.checked)picked.add(el.dataset.pickId);else picked.delete(el.dataset.pickId);const count=$('#bl-picked-count');if(count)count.textContent=picked.size+' đã chọn';const all=$('#bl-select-all');if(all)all.checked=$$('[data-pick-id]').every(c=>c.checked);return;}
      if(localEdit&&el.dataset.move){patch(el.dataset.move,'phase',el.value);draw();return;}
      if(!localEdit||!el.dataset.quickFinish)return;
      if(backlogBusy){el.checked=!el.checked;toast('Đang lưu công việc khác');return;}
      backlogBusy=true;el.disabled=true;
      try{const finished=el.checked;await saveTaskAction([{id:el.dataset.quickFinish,phase:finished?'done':'todo'}]);draw();toast(finished?'✓ Đã hoàn thành và lưu':'Đã lưu trạng thái công việc');}
      catch(err){el.checked=!el.checked;el.disabled=false;toast('Chưa lưu: '+err.message);}
      finally{backlogBusy=false;updateBar();}
    };
    $('#bl-tabs').onclick=e=>{const btn=e.target.closest('[data-scope]');if(!btn)return;scope=btn.dataset.scope;task='';draw();};
    $('#bl-q').oninput=e=>{q=e.target.value;draw();};$('#bl-project').onchange=e=>{project=e.target.value;draw();};$('#bl-phase').onchange=e=>{phase=e.target.value;draw();};$('#bl-priority').onchange=e=>{priority=e.target.value;draw();};
    $('#bl-focus').onclick=e=>{if(e.target.id==='bl-unfocus'){task='';draw();}};
    if(localEdit){
      $('#bl-list').oninput=e=>{const row=e.target.closest('[data-task]');if(!row)return;const id=row.dataset.task;if(e.target.dataset.key){patch(id,e.target.dataset.key,e.target.value);if(['url','targetText','details','result'].includes(e.target.dataset.key)){const preview=$('.wj-task-reference-preview',row);if(preview)preview.innerHTML=taskRef(merged().find(b=>b.id===id)||{},true);}if(e.target.dataset.key==='phase'){ $('[data-done]',row).checked=e.target.value==='done';$('.wj-bl-phase',row).textContent=PHASE[e.target.value];}}else if(e.target.hasAttribute('data-done')){const next=e.target.checked?'done':'todo';patch(id,'phase',next);$('[data-key="phase"]',row).value=next;$('.wj-bl-phase',row).textContent=PHASE[next];}};
      $('#bl-list').onclick=async e=>{const action=e.target.id;if(action==='bl-select-all'){$$('[data-pick-id]').forEach(c=>{c.checked=e.target.checked;if(c.checked)picked.add(c.dataset.pickId);else picked.delete(c.dataset.pickId);});$('#bl-picked-count').textContent=picked.size+' đã chọn';return;}if(action==='bl-clear-pick'){picked.clear();draw();return;}if(['bl-mark','bl-priority-apply','bl-date-apply'].includes(action)){if(!picked.size){toast('Chọn ít nhất một công việc');return;}const key=action==='bl-mark'?'phase':action==='bl-priority-apply'?'priority':'deadline',value=$(action==='bl-mark'?'#bl-bulk-phase':action==='bl-priority-apply'?'#bl-bulk-priority':'#bl-bulk-date').value;if(key==='deadline'&&!value&&!confirm('Xóa deadline của các việc đã chọn?'))return;if(backlogBusy){toast('Đang lưu công việc khác');return;}const changes=[...picked].map(id=>({id,[key]:value}));backlogBusy=true;updateBar();e.target.disabled=true;try{await saveTaskAction(changes);picked.clear();draw();toast('✓ Đã lưu '+changes.length+' công việc');}catch(err){toast('Chưa lưu: '+err.message);}finally{backlogBusy=false;e.target.disabled=false;updateBar();}return;}const btn=e.target.closest('[data-archive]');if(!btn)return;const id=btn.closest('[data-task]').dataset.task;const item=merged().find(b=>b.id===id);if(item.create){backlogDraft.delete(id);persistDraft();}else{patch(id,'archived',!item.archived);}draw();};
      $('#bl-add').onclick=()=>{const id='manual-'+crypto.randomUUID();backlogDraft.set(id,{id,create:true,text:'',project:'',phase:'todo',priority:'normal',deadline:'',note:'',firstSeen:today(),archived:false});persistDraft();board=false;scope='all';task=id;q=project=phase=priority='';$('#bl-q').value=$('#bl-project').value=$('#bl-phase').value=$('#bl-priority').value='';draw();$('[data-key="text"]').focus();};
      $('#bl-discard').onclick=()=>{if(confirm('Bỏ toàn bộ thay đổi chưa lưu?')){backlogDraft.clear();persistDraft();draw();}};
      $('#bl-save').onclick=async()=>{if(backlogBusy||!backlogDraft.size)return;backlogBusy=true;updateBar();const changes=[...backlogDraft.values()].map(x=>({...x}));const controls=$$('#view input,#view textarea,#view select,#view button');controls.forEach(el=>el.disabled=true);try{const res=await fetch('/api/backlog/bulk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({changes})});const data=await res.json();if(!res.ok)throw Error(data.error);WJ=window.WJ=data;backlogDraft.clear();persistDraft();prepare();buildSidebar();task='';draw();if(changes.some(x=>x.phase==='done'))neoCelebrate();else toast('Đã lưu '+changes.length+' công việc');}catch(e){toast('Chưa lưu: '+e.message);}finally{backlogBusy=false;controls.forEach(el=>el.disabled=false);updateBar();}};
    }
    $('#bl-project').value=project;$('#bl-q').value=q;$('#bl-phase').value=phase;$('#bl-priority').value=priority;
    if(!localEdit){const notice=document.createElement('div');notice.className='card flow-edit-notice';notice.innerHTML='<b>Đang ở chế độ chỉ xem</b><p>Để chọn nhiều, đổi trạng thái, kéo Kanban hoặc lưu thay đổi, mở bản chỉnh sửa trên máy.</p><a class="btn" href="http://127.0.0.1:8765/#/backlog'+(task?'?task='+encodeURIComponent(task):'')+'">Mở bản chỉnh sửa ↗</a>';$('#bl-stats').before(notice);}
    draw();
    if(localEdit&&params.get('new')==='1'){$('#bl-add').click();history.replaceState(null,'','#/backlog');lastRoute=location.hash;renderedRoute=location.hash;}
  }

  // ---------- Kho kiến thức ----------
  function kbPage(cat){
    setActive('kb');
    if(cat&&!CAT[cat]&&!WJ.knowledge.some(k=>k.category===cat))return notFound('Không có chuyên mục '+cat);
    F.kb.category=cat||'';
    const catsAll=[...new Set(Object.keys(CAT).concat(WJ.knowledge.map(k=>k.category)))];
    const glyph=['⌘','◇','▤','↔','⚙','↗','▧'];
    const categories=[['','Tất cả tài liệu',WJ.knowledge.length],...catsAll.map(c=>[c,catName(c),WJ.knowledge.filter(k=>k.category===c).length])];
    const cards=categories.map(([c,label,n],i)=>`<a class="wj-library-category ${(cat||'')===c?'on':''}" data-palette="${i%4}" href="#/kb${c?'/'+esc(c):''}"><span class="wj-library-symbol" aria-hidden="true">${glyph[i%glyph.length]}</span><span><b>${esc(label)}</b><small>${n} tài liệu</small></span></a>`).join('');
    view(collectionHero('Kho kiến thức','Kiến thức, giải pháp, quy trình và tài liệu kỹ thuật.','THƯ VIỆN TÀI LIỆU','library',[['Tài liệu',WJ.knowledge.length],['Chuyên mục',catsAll.length]])+
      '<div class="wj-library-layout"><aside class="wj-library-nav"><h2>Chuyên mục</h2>'+cards+'</aside><div class="wj-library-main"><div id="fb"></div><div id="res"></div></div></div>');
    const f=F.kb;
    const draw=()=>{const ts=terms(f.q);const list=WJ.knowledge.filter(k=>(!f.category||k.category===f.category)&&(!f.tag||k.tags.includes(f.tag))&&hasAll(k,ts));
      $('#res').innerHTML=`<div class="wj-collection-result"><h2>${esc(f.category?catName(f.category):'Tất cả tài liệu')}</h2><span>${list.length} tài liệu</span></div>`+(list.length?'<div class="wj-library-gallery">'+list.map((k,i)=>`<a class="wj-library-book" data-palette="${catsAll.indexOf(k.category)%4}" href="#/kb/${esc(k.id)}"><div class="wj-book-cover"><span aria-hidden="true">${icon('kb')}</span><small>${esc(catName(k.category))}</small></div><div class="wj-book-body"><div class="wj-book-heading">${highlight(k.title,ts)} ${privBadge(k)}</div><p>${highlight(k.summary||'Chưa có mô tả.',ts)}</p><div class="chips">${tagChips(k.tags)}</div><footer><span>${k.updated?'Cập nhật '+esc(dmy(k.updated)):''}</span><span>Đọc tài liệu ↗</span></footer></div></a>`).join('')+'</div>':empty('Không có tài liệu phù hợp.'));
    };
    mountFilters($('#fb'),'kb',['q','tag'],draw);draw();
  }
  function kbDoc(cat, slug, q) {
    setActive(cat+'/'+slug==='seo-ads/tgd-cau-truc-site-flow'?'kb-tgd':'kb');
    const id = cat + '/' + slug;
    const list = WJ.knowledge.filter(k => k.category === cat);
    const i = list.findIndex(k => k.id === id);
    if (i < 0) return notFound('Không có tài liệu ' + id);
    const k = list[i];
    docPage({
      item: k, q, crumbs: [['#/kb', 'Kho kiến thức'], ['#/kb/' + cat, catName(cat)], ['', k.title]],
      meta: `<a class="chip cat" href="#/kb/${esc(cat)}">${esc(catName(cat))}</a><span>Cập nhật ${esc(dmy(k.updated))}</span>${privBadge(k)}${chips(k.projects)}${tagChips(k.tags)}`,
      nav: prevNext(list.slice().reverse(), list.length - 1 - i, x => '#/kb/' + x.id, x => x.title, ['← Trước', 'Sau →']),
    });
  }

  // ---------- Lịch sử cập nhật ----------
  function changelogHtml(list){
    const byDate={};list.forEach(c=>(byDate[c.date+'|'+(c.version||'')]=byDate[c.date+'|'+(c.version||'')]||[]).push(c));
    return '<div class="wj-release-timeline">'+Object.keys(byDate).sort().reverse().map(k=>{const [date,version]=k.split('|');return `<section class="wj-release-group"><header><span class="wj-release-dot"></span><div><h2>${esc(dmy(date))}</h2><small>${byDate[k].length} thay đổi</small></div>${version?pill('s-auto',version):''}</header><div class="wj-release-entries">${byDate[k].map(c=>`<article class="wj-release-entry" data-type="${esc(c.type)}"><div class="wj-release-type">${pill('t-'+c.type,CTYPE[c.type]||'Khác')}</div><div class="wj-release-copy"><div>${MD.inline(c.text)}</div>${c.project?'<div class="chips">'+chips([c.project])+'</div>':''}</div></article>`).join('')}</div></section>`;}).join('')+'</div>';
  }
  function changelogPage(){
    setActive('changelog');
    const all=WJ.changelog;
    view(collectionHero('Lịch sử cập nhật','Theo dõi các thay đổi, bản sửa lỗi và cải tiến theo thời gian.','NHẬT KÝ THAY ĐỔI','history',[['Thay đổi',all.length],['Thêm mới',all.filter(c=>c.type==='added').length],['Sửa lỗi',all.filter(c=>c.type==='fixed').length],['Nâng cấp',all.filter(c=>c.type==='improved').length]])+'<div id="fb"></div><div id="res"></div>');
    const f=F.changelog;const draw=()=>{const ts=terms(f.q);const list=all.filter(c=>timeOk(c.date,f)&&(!f.project||c.project===f.project)&&(!f.type||c.type===f.type)&&(!ts.length||ts.every(t=>fold(c.text.normalize('NFC')).includes(t))));
      $('#res').innerHTML='<div class="wj-collection-result"><h2>Dòng thời gian</h2><span>'+list.length+' thay đổi</span></div>'+(list.length?changelogHtml(list):empty('Không có thay đổi phù hợp.'));
    };mountFilters($('#fb'),'changelog',['q','time','project','type'],draw);draw();
  }

  // ---------- Tìm kiếm ----------
  function plainText(md) {
    return md.replace(/```[\s\S]*?```/g, ' ').replace(/^\s*[#>|-]+\s*/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_~]/g, '').replace(/\s+/g, ' ').trim();
  }
  function searchPage(q) {
    setActive('');
    const ts = terms(q);
    if (!ts.length) return view(pageHead('Tìm kiếm', '') + empty('Nhập từ khóa ở ô tìm kiếm phía trên. Phím tắt: <kbd>/</kbd>'));
    const docs = [];
    daily.concat(weekly).forEach(r => docs.push({ it: r, kind: r.type === 'daily' ? 'Daily' : 'Weekly', href: `#/${r.type}/${r.id}`, meta: r.type === 'daily' ? dmy(r.date) : r.id, body: r.body }));
    WJ.projects.forEach(p => docs.push({ it: p, kind: 'Dự án', href: '#/projects/' + p.id, meta: PSTATUS[p.status] || '', body: p.body }));
    WJ.knowledge.forEach(k => docs.push({ it: k, kind: 'Kiến thức', href: '#/kb/' + k.id, meta: catName(k.category), body: k.body }));
    WJ.changelog.forEach(c => docs.push({ it: { title: CTYPE[c.type] + ' · ' + dmy(c.date), summary: '', tags: [], text: c.text }, kind: 'Lịch sử cập nhật', href: '#/changelog', meta: c.project ? pName(c.project) : '', body: c.text }));
    if(!viewerMode)WJ.backlog.forEach(b => docs.push({ it: { title: b.text, summary: '', tags: [], text: '' }, kind: 'Công việc', href: b.source ? '#/daily/' + b.source : '#/backlog', meta: BSTATUS[b.status], body: '' }));
    const res = [];
    for (const d of docs) {
      if (!hasAll(d.it, ts)) continue;
      const ft = fold(d.it.title.normalize('NFC')), tg = fold((d.it.tags || []).join(' '));
      let score = 0;
      for (const t of ts) { if (ft.includes(t)) score += 10; if (tg.includes(t)) score += 4; score += Math.min(5, (hay(d.it).split(t).length - 1)); }
      res.push({ d, score });
    }
    res.sort((a, b) => b.score - a.score);
    const out = res.slice(0, 60).map(({ d }) => {
      const text = plainText(d.body || ''), f = fold(text);
      let at = -1; for (const t of ts) { const i = f.indexOf(t); if (i !== -1 && (at === -1 || i < at)) at = i; }
      const from = at > 60 ? at - 60 : 0;
      const snip = text ? (from ? '…' : '') + text.slice(from, from + 200) + (from + 200 < text.length ? '…' : '') : '';
      return `<a class="row res" href="${d.href}${d.kind === 'Lịch sử cập nhật' || d.kind === 'Tồn đọng' ? '' : '?q=' + encodeURIComponent(q)}"><div class="row-d kind"><span>${esc(d.kind)}</span></div>
        <div class="row-m"><div class="row-t">${highlight(d.it.title, ts)}</div>${snip ? `<div class="row-s">${highlight(snip, ts)}</div>` : ''}</div><div class="row-r muted sm">${esc(d.meta)}</div></a>`;
    }).join('');
    view(pageHead('Kết quả cho “' + q + '”', res.length + ' kết quả' + (res.length > 60 ? ' (hiện 60 kết quả đầu)' : '')) + (out || empty('Không tìm thấy. Thử từ khóa ngắn hơn hoặc không dấu.')));
  }

  function notFound(msg) {
    setActive('');
    view(pageHead('Không tìm thấy', '') + empty(esc(msg) + '. <a href="#/">Về Tổng quan</a>'));
  }

  // ---------- Router ----------
  let lastRoute='';
  let renderedRoute=null;
  function navigate(hash){
    if(typeof hash!=='string'||!hash.startsWith('#/'))return;
    if(localEdit&&backlogBusy&&lastRoute&&hash!==lastRoute){toast('Đang lưu công việc, chưa thể chuyển trang');return;}
    if(localEdit&&backlogDraft.size&&lastRoute.startsWith('#/backlog')&&!hash.startsWith('#/backlog')&&!confirm('Quản lý công việc còn thay đổi chưa lưu. Rời trang? Bản nháp được giữ trên trình duyệt này.'))return;
    if(location.hash!==hash)history.pushState(null,'',hash);
    // Explicitly render on every menu click; do not depend on a delayed hashchange.
    lastRoute=location.hash;
    route();
  }
  function scrollFlowTarget(id){const el=document.getElementById(id),hash=location.hash;if(!el)return;requestAnimationFrame(()=>{if(el.isConnected&&location.hash===hash){el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}});}
  function onLocationChange(){if(renderedRoute!==location.hash)route();}
  function route() {
    if(localEdit&&backlogBusy&&lastRoute&&location.hash!==lastRoute){location.hash=lastRoute;return;}
    if(localEdit&&backlogDraft.size&&lastRoute.startsWith('#/backlog')&&!location.hash.startsWith('#/backlog')){if(!confirm('Quản lý công việc còn thay đổi chưa lưu. Rời trang? Bản nháp được giữ trên trình duyệt này.')){location.hash=lastRoute;return;}}
    lastRoute=location.hash;
    renderedRoute=location.hash;
    document.body.classList.remove('wj-html-view');
    setPresentation(false);
    const raw = location.hash.replace(/^#\/?/, '');
    const [pth, qs] = raw.split('?');
    const seg = pth.split('/').filter(Boolean).map(decodeURIComponent);
    document.body.dataset.neoPage=seg[0]||'dashboard';
    const q = new URLSearchParams(qs || '').get('q') || '';
    document.title = (WJ.config && WJ.config.title) || 'Work Journal';
    if (spy) { window.removeEventListener('scroll', spy); spy = null; }
    const box = $('#q');
    if (seg[0] === 'search') { if (document.activeElement !== box) box.value = seg.slice(1).join('/'); }
    else if (document.activeElement !== box) box.value = '';
    if(viewerMode&&seg[0]!==undefined&&!VIEWER_ROUTES.has(seg[0])){location.replace('#/');return;}
    try {
      switch (seg[0]) {
        case undefined: dashboard(); break;
        case 'today': todayPage(); break;
        case 'world': flowMapPage(); break;
        case 'achievements': flowAchievementsPage(); break;
        case 'focus': flowFocusPage(); break;
        case 'calendar': flowCalendarPage(); break;
        case 'analytics': flowAnalyticsPage(); break;
        case 'alerts': flowAlertsPage(); break;
        case 'settings': flowSettingsPage(); break;
        case 'daily': {const selected=seg[1]||today();dailyDoc(selected,q);break;}
        case 'weekly': seg[1] ? weeklyDoc(seg[1], q) : reportList('weekly'); break;
        case 'projects': seg[1]==='new' ? projectEditor() : seg[1]==='edit'&&seg[2] ? projectEditor(seg[2]) : seg[1] ? projectDoc(seg[1]) : projectList(); break;
        case 'backlog': backlogPage(); break;
        case 'kb': seg[2] ? kbDoc(seg[1], seg[2], q) : kbPage(seg[1]); break;
        case 'changelog': changelogPage(); break;
        case 'editor': setActive('editor'); view(pageHead('Soạn báo cáo', 'Viết, chèn biểu đồ và lưu vào thư mục trên máy') + '<div id="wje-root"></div>'); window.WJEditor.mount(document.getElementById('wje-root'),Object.fromEntries(new URLSearchParams(qs||''))); break;
        case 'builder': setActive('builder'); view(pageHead('Tạo báo cáo trực quan', 'Tạo báo cáo trực quan không cần viết code') + '<div id="vjb-root"></div>'); window.WJBuilder.mount(document.getElementById('vjb-root')); break;
        case 'search': searchPage(seg.slice(1).join('/')); break;
        default: notFound('Không có trang ' + raw);
      }
    } catch (e) {
      console.error(e);
      view(pageHead('Lỗi hiển thị', '') + empty('Có lỗi khi dựng trang này: ' + esc(e.message)));
    }
    window.scrollTo(0, 0);
    closeMenu();
    if(seg[0]==='calendar'&&new URLSearchParams(qs||'').get('show')==='detail')scrollFlowTarget('cal-detail');
  }

  // ---------- Hành động ----------
  function neoCelebrate(){
    toast('Đã hoàn thành công việc');
    if(document.documentElement.dataset.neoMotion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const old=document.querySelector('.neo-reward');if(old)old.remove();
    const e=document.createElement('div');e.className='neo-reward';e.setAttribute('aria-hidden','true');e.innerHTML='<div class="neo-reward-ring"></div><div class="neo-reward-icon">✓</div><strong>ĐÃ HOÀN THÀNH</strong><small>Tiến độ đã được lưu</small>'+Array.from({length:12},(_,i)=>'<i style="--angle:'+i*30+'deg"></i>').join('');document.body.append(e);setTimeout(()=>e.remove(),1700);
  }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800);
  }
  function copyText(text, ok) {
    const done = () => toast(ok);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Không sao chép được, hãy chọn và copy thủ công'); }
    ta.remove();
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('wj-theme', t); } catch (e) { /* bỏ qua */ }
  }
  const openMenu = () => document.body.classList.add('menu');
  const closeMenu = () => document.body.classList.remove('menu');

  function bindGlobal() {
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-copy],[data-goto],[data-act],#scrim,a[href^="#/"]');
      if (!t) return;
      if (t.hasAttribute('data-copy')) copyText($('code', t.closest('.code')).textContent, 'Đã sao chép code');
      else if (t.dataset.goto !== undefined) {
        e.preventDefault();
        const el = document.getElementById(t.dataset.goto);
        if(el){for(let parent=el.parentElement;parent;parent=parent.parentElement){if(parent.tagName==='DETAILS')parent.open=true;}el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });}
        const d = t.closest('details'); if (d) d.open = false;
      } else if (t.id === 'scrim') closeMenu();
      else if (t.dataset.act === 'neo-motion') {const off=document.documentElement.dataset.neoMotion!=='off';document.documentElement.dataset.neoMotion=off?'off':'on';try{localStorage.setItem('neo-motion',off?'off':'on');}catch(e){}t.setAttribute('aria-pressed',String(!off));t.lastElementChild.textContent=off?'Bật hiệu ứng':'Tắt hiệu ứng';}
      else if (t.dataset.act === 'theme') setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      else if (t.dataset.act === 'menu') openMenu();
      else if (t.dataset.act === 'print') {
        const old = document.title;
        const item = $('.doc') && $('.doc').__item;
        if (item) document.title = item.title;
        const collapsed=document.querySelectorAll('.wj-day-document details:not([open])');collapsed.forEach(d=>d.open=true);
        window.addEventListener('afterprint', () => { document.title = old;collapsed.forEach(d=>d.open=false); }, { once: true });
        window.print();
      } else if (t.dataset.act === 'copy-md') {
        const item = $('.doc') && $('.doc').__item;
        if (item) copyText(item.body.trim() + '\n', 'Đã sao chép Markdown');
      } else if (t.matches('a[href^="#/"]')) {
        if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||t.target==='_blank')return;
        e.preventDefault();navigate(t.getAttribute('href'));
      }
    });
    let timer;
    $('#q').addEventListener('input', e => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const v = e.target.value.trim();
        if (v) location.hash = '#/search/' + encodeURIComponent(v);
        else if (location.hash.startsWith('#/search')) location.hash = '#/';
      }, 200);
    });
    document.addEventListener('keydown', e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.nodeName);
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); $('#q').focus(); $('#q').select(); }
      else if (e.key === 'Escape') { if (document.body.classList.contains('vj-presenting')) { setPresentation(false); return; } closeMenu(); if (document.activeElement === $('#q')) $('#q').blur(); }
    });
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('beforeunload',e=>{if(backlogDraft.size||backlogBusy){e.preventDefault();e.returnValue='';}});
  }

  let started=false;
  function start() {
    if(started)return;started=true;
    try{document.documentElement.dataset.neoMotion=localStorage.getItem('neo-motion')||'on';}catch(e){}
    const layer=document.createElement('div');layer.className='neo-atmosphere';layer.setAttribute('aria-hidden','true');
    layer.innerHTML='<div class="fluid-mist"></div><div class="fluid-moon"></div><svg class="fluid-waves" viewBox="0 0 1440 320" preserveAspectRatio="none" fill="none"><path d="M-50 260 Q120 170 270 242 T600 220 T950 230 T1490 180" stroke="currentColor" stroke-width="2"/><path d="M-50 285 Q120 195 270 267 T600 245 T950 255 T1490 205" stroke="currentColor"/><path d="M-50 310 Q120 220 270 292 T600 270 T950 280 T1490 230" stroke="currentColor" stroke-width="2"/></svg><div class="fluid-petals">'+Array.from({length:24},(_,i)=>'<i class="fluid-petal" style="--x:'+((i*37+9)%100)+'%;--s:'+(9+i%8)+'px;--d:'+(13+i%11)+'s;--delay:-'+((i*7)%23)+'s"></i>').join('')+'</div>';document.body.prepend(layer);
    const clock=()=>{const h=new Date().getHours();document.body.dataset.worldTime=h<6||h>=19?'night':h>=16?'dusk':'day';};
    clock();setInterval(clock,60000);
    let frame=0, point=null;
    document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||document.documentElement.dataset.neoMotion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const scene=e.target.closest('.quest-page-scene,.quest-hero .quest-world');if(!scene)return;point={scene,x:e.clientX,y:e.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!point||!point.scene.isConnected)return;const r=point.scene.getBoundingClientRect();point.scene.style.setProperty('--world-x',((point.x-r.left)/Math.max(1,r.width)-.5)*10+'px');point.scene.style.setProperty('--world-y',((point.y-r.top)/Math.max(1,r.height)-.5)*8+'px');});},{passive:true});
    document.addEventListener('pointerout',e=>{const scene=e.target.closest('.quest-page-scene,.quest-hero .quest-world');if(scene&&!scene.contains(e.relatedTarget)){if(point?.scene===scene)point=null;scene.style.setProperty('--world-x','0px');scene.style.setProperty('--world-y','0px');}});
    prepare();
    buildSidebar();
    bindGlobal();
    if(!viewerMode){focusInit();quickNotesInit();}
    try{document.body.dataset.flowSeason=localStorage.getItem('flow-season')||'spring';}catch{}
    if(!viewerMode)flowCommandInit();
    route();
  }

  window.WJOpenSnapshot = function(catalog) {
    if(localEdit) return;
    // Preserve the explicitly published research entry when the encrypted snapshot predates it.
    const researchId = 'frontend/tgd-showroom-trade-design-2026-12-23';
    const published = WJ && WJ.publicMode === true && (WJ.knowledge || []).find(k => k.id === researchId && k.private === false);
    if (published && !(catalog.knowledge || []).some(k => k.id === researchId)) {
      catalog = {...catalog, knowledge: [...(catalog.knowledge || []), published]};
    }
    WJ=window.WJ=catalog; if(!started){start();return;} prepare(); buildSidebar(); route();
  };

  // ---------- Khởi động ----------
  if (WJ) start();
  else {
    fetch('data/index.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => { WJ = window.WJ = j; start(); })
      .catch(() => { $('#view').innerHTML = '<div class="empty">Chưa có danh mục dữ liệu. Chạy <code>node tools/build.mjs</code> rồi tải lại trang.</div>'; });
  }
})();
