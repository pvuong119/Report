#!/usr/bin/env node
// Quét toàn bộ file Markdown và dựng danh mục data/index.js + data/index.json.
//   node tools/build.mjs            bản đầy đủ (xem trên máy)
//   node tools/build.mjs --public   bỏ mọi mục "private" (bản đưa lên GitHub Pages)
//   node tools/build.mjs --strict   có cảnh báo thì thoát mã 1
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {exportDailyHtml} from './daily-html.mjs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  parseFrontMatter, toArray, norm, stripMd, shorten, isDate, dmy, dm,
  isoWeekKey, weekRange,
} from './lib.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
const read = p => fs.readFileSync(p, 'utf8');

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '_local') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out.sort();
}

// ---------- Tách mục "## ..." và các gạch đầu dòng cấp 1 ----------
function sections(body) {
  const out = []; let cur = null, fence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fence = !fence;
    const m = !fence && line.match(/^##\s+(.+?)\s*$/);
    if (m) { cur = { name: m[1], key: norm(m[1]), lines: [] }; out.push(cur); }
    else if (cur) cur.lines.push(line);
  }
  return out;
}

const PLACEHOLDER = /^(chưa có|không có|không|none|n\/a|—|-|\.\.\.)\.?$/i;

function topItems(lines) {
  const items = []; let fence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (m) {
      let text = m[1].trim(), checked = null;
      const c = text.match(/^\[([ xX])\]\s*(.*)$/);
      if (c) { checked = c[1] !== ' '; text = c[2].trim(); }
      items.push({ text, checked });
    } else if (/^\s{2,}\S/.test(line) && items.length && !/^\s*([-*+]|\d+[.)])\s/.test(line)) {
      items[items.length - 1].text += ' ' + line.trim();
    }
  }
  return items.filter(i => i.text && !PLACEHOLDER.test(i.text));
}

const findSection = (secs, ...prefixes) =>
  secs.find(s => prefixes.some(p => s.key.startsWith(p)));
const itemsOf = (secs, ...prefixes) => {
  const s = findSection(secs, ...prefixes);
  return s ? topItems(s.lines) : [];
};

const DONE = ['cong viec da hoan thanh', 'da hoan thanh'];
const DOING = ['cong viec dang xu ly', 'dang xu ly'];
const ISSUES = ['van de ton dong', 'ton dong'];

const STATUS_ALIAS = {
  done: 'done', 'hoàn thành': 'done', xong: 'done',
  doing: 'doing', 'đang xử lý': 'doing', 'đang làm': 'doing',
  blocked: 'blocked', 'bị chặn': 'blocked', 'tồn đọng': 'blocked',
};

function firstH1(body) {
  const m = body.match(/^#\s+(.+?)\s*$/m);
  return m ? stripMd(m[1]) : '';
}

function firstParagraph(body) {
  for (const line of body.split(/\r?\n/)) {
    const t = line.trim();
    if (t && !/^(#|>|[-*+]\s|\d+[.)]\s|```|\||!\[)/.test(t)) return shorten(stripMd(t));
  }
  return '';
}

export function build({ publicMode = false, strict = false, quiet = false } = {}) {
  const warns = [];
  const warn = msg => warns.push(msg);

  const configPath = path.join(ROOT, 'data', 'config.json');
  const config = fs.existsSync(configPath) ? JSON.parse(read(configPath)) : {};

  const isPrivate = (file, meta) => meta.private === true || rel(file).split('/').includes('_local');

  // ---------- Dự án ----------
  const projects = [];
  for (const file of walk(path.join(ROOT, 'projects'))) {
    const { meta, body } = parseFrontMatter(read(file));
    if (meta.sample === true && publicMode) continue;
    if (isPrivate(file, meta) && publicMode) continue;
    const id = path.basename(file, '.md');
    const boxes = [...body.replace(/```[\s\S]*?```/g, '').matchAll(/^\s*[-*+]\s+\[([ xX])\]/gm)];
    let progress = typeof meta.progress === 'number' ? meta.progress : null;
    if (progress === null && boxes.length) {
      progress = Math.round(100 * boxes.filter(b => b[1] !== ' ').length / boxes.length);
    }
    projects.push({
      id, title: meta.title || firstH1(body) || id,
      alias: toArray(meta.alias), status: meta.status || 'active',
      start: meta.start || '', progress,
      summary: meta.summary || firstParagraph(body),
      tags: toArray(meta.tags), sample: meta.sample === true,
      private: isPrivate(file, meta), body, path: rel(file),
    });
  }
  // Local project edits are stored separately; never included in public builds.
  const projectStatePath = path.join(ROOT, '_local', 'project-state.json');
  const projectState = !publicMode && fs.existsSync(projectStatePath) ? JSON.parse(read(projectStatePath)) : {};
  for (const [id,v] of Object.entries(projectState)) {
    let p = projects.find(x=>x.id===id);
    if (!p) { p={id,alias:[],tags:[],body:'',path:'',private:true,sample:false,start:'',summary:''}; projects.push(p); }
    Object.assign(p,{title:v.title,status:v.status,deadline:v.deadline||'',summary:v.summary,managedTasks:v.tasks});
  }
  const projectIds = new Set(projects.map(p => p.id));
  const aliasMap = new Map();
  for (const p of projects) for (const a of [p.id, p.title, ...p.alias]) aliasMap.set(norm(a), p.id);

  const checkProjects = (list, where) => {
    for (const p of list) if (!projectIds.has(p)) warn(`${where}: dự án "${p}" chưa có file projects/${p}.md`);
  };

  // ---------- Báo cáo ngày ----------
  const daily = [];
  for (const file of walk(path.join(ROOT, 'reports', 'daily'))) {
    const { meta, body } = parseFrontMatter(read(file));
    const base = path.basename(file, '.md');
    const date = isDate(base) ? base : (meta.date || '');
    if (!isDate(date)) { warn(`${rel(file)}: thiếu ngày hợp lệ (date: YYYY-MM-DD hoặc tên file YYYY-MM-DD.md)`); continue; }
    if (isDate(base) && meta.date && base !== meta.date) warn(`${rel(file)}: tên file (${base}) khác date trong front matter (${meta.date}); dùng ngày tên file`);
    if (meta.sample === true && publicMode) continue;
    if (isPrivate(file, meta) && publicMode) continue;
    const secs = sections(body);
    const done = itemsOf(secs, ...DONE), doing = itemsOf(secs, ...DOING), issues = itemsOf(secs, ...ISSUES).filter(i => !i.checked);
    const prj = toArray(meta.projects ?? meta.project);
    checkProjects(prj, rel(file));
    const status = STATUS_ALIAS[String(meta.status || '').toLowerCase()] || (doing.length ? 'doing' : 'done');
    daily.push({
      type: 'daily', id: date, date, week: isoWeekKey(date),
      title: (meta.title || firstH1(body) || `Daily Report - ${dmy(date)}`).replace(/\b\d{2}\/\d{2}\/\d{4}\b/g, dmy(date)),
      projects: prj, status, tags: toArray(meta.tags),
      summary: shorten(stripMd((done[0] || doing[0] || issues[0] || { text: '' }).text)),
      counts: { done: done.length, doing: doing.length, issues: issues.length },
      resolved: toArray(meta.resolved), private: isPrivate(file, meta),
      body, path: rel(file),
    });
  }
  daily.sort((a, b) => a.date.localeCompare(b.date));
  const seen = new Set();
  for (const d of daily) { if (seen.has(d.id)) warn(`Trùng báo cáo ngày ${d.id}`); seen.add(d.id); }

  // ---------- Backlog: gom từ mục "Vấn đề tồn đọng" ----------
  const items = new Map();
  const projectOfItem = (report, text) => {
    const prefix = text.match(/^([^:：]{1,40})[:：]\s/);
    if (prefix && aliasMap.has(norm(prefix[1]))) return aliasMap.get(norm(prefix[1]));
    return report.projects.length === 1 ? report.projects[0] : '';
  };
  const resolveBy = (needle, date) => {
    const n = norm(needle);
    if (!n) return;
    for (const it of items.values()) {
      if (it.status === 'open' && it.firstSeen <= date && it.key.includes(n)) { it.status = 'done'; it.resolved = date; }
    }
  };
  const manualPath = path.join(ROOT, 'data', 'backlog.json');
  if (fs.existsSync(manualPath)) {
    for (const m of JSON.parse(read(manualPath))) {
      if (m.private === true && publicMode) continue;
      if (!m.text || !isDate(m.date || '')) { warn('data/backlog.json: mỗi mục cần "text" và "date" (YYYY-MM-DD)'); continue; }
      const key = norm(stripMd(m.text));
      if (items.has(key)) continue;
      if (m.project) checkProjects([m.project], 'data/backlog.json');
      items.set(key, {
        id: 'bl-' + crypto.createHash('sha1').update(key).digest('hex').slice(0, 8), key,
        text: m.text, project: m.project || '', firstSeen: m.date, lastSeen: m.date,
        status: m.status === 'done' ? 'done' : 'open', resolved: m.resolved || '', source: '', url:m.url||'', targetText:m.targetText||'', details:m.details||'', result:m.result||'', priority:m.priority||'normal', deadline:m.deadline||'', planned:m.planned===true,
      });
    }
  }
  for (const r of daily) {
    const secs = sections(r.body);
    for (const it of itemsOf(secs, ...ISSUES)) {
      const key = norm(stripMd(it.text));
      const old = items.get(key);
      if (it.checked) {
        if (old) { old.status = 'done'; old.resolved = r.date; }
        else items.set(key, mk(key, it.text, r, 'done', r.date));
      } else if (!old) items.set(key, mk(key, it.text, r, 'open', ''));
      else { old.lastSeen = r.date > old.lastSeen ? r.date : old.lastSeen; if (old.status === 'done' && (!old.resolved || r.date > old.resolved)) { old.status = 'open'; old.resolved = ''; } }
    }
    for (const needle of r.resolved) resolveBy(needle, r.date);
  }
  function mk(key, text, r, status, resolved) {
    return {
      id: 'bl-' + crypto.createHash('sha1').update(key).digest('hex').slice(0, 8), key,
      text, project: projectOfItem(r, text), firstSeen: r.date, lastSeen: r.date,
      status, resolved, source: r.id,
    };
  }
  const overridesPath = path.join(ROOT, '_local', 'backlog-state.json');
  const overrides = !publicMode && fs.existsSync(overridesPath) ? JSON.parse(read(overridesPath)) : {};
  for (const [id,v] of Object.entries(overrides)) {
    if (v.created && ![...items.values()].some(b=>b.id===id)) items.set('manual:'+id,{id,text:v.text,project:v.project||'',firstSeen:v.created,lastSeen:v.created,status:'open',resolved:'',source:''});
  }
  for (const b of items.values()) {
    const v=overrides[b.id]||{};
    if (['open','done'].includes(v.status)) { b.status=v.status; b.resolved=v.status==='done' ? v.resolved||'' : ''; }
    b.phase=b.status==='done'?'done':['todo','doing','blocked'].includes(v.phase)?v.phase:'todo';
    b.priority=['high','normal','low'].includes(v.priority)?v.priority:['high','normal','low'].includes(b.priority)?b.priority:'normal';
    b.deadline=typeof v.deadline==='string'?(isDate(v.deadline)?v.deadline:''):(isDate(b.deadline||'')?b.deadline:'');
    if(typeof v.text==='string'&&v.text.trim())b.text=v.text;
    if(typeof v.project==='string')b.project=v.project;
    b.note=typeof v.note==='string'?v.note:'';
    for(const k of ['url','targetText','details','result'])b[k]=typeof v[k]==='string'?v[k]:typeof b[k]==='string'?b[k]:'';
    b.archived=v.archived===true;
    b.updated=v.updated||'';
    // A task's creation or deadline is not proof that work was performed.
    // Keep only dated work/finish events from the actual task journal.
    b.workDates=[...new Set([
      ...Object.entries(v.journal||{}).filter(([date,event])=>isDate(date)&&['doing','done'].includes(event?.phase)).map(([date])=>date),
      ...(b.status==='done'&&isDate(b.resolved||'')?[b.resolved]:[])
    ])].sort();
    b.lastWorked=b.workDates.at(-1)||'';
  }
  const backlog = [...items.values()].filter(b=>!b.archived).map(({ key, ...rest }) => rest)
    .sort((a,b)=>a.firstSeen.localeCompare(b.firstSeen)||a.text.localeCompare(b.text));
  const archivedBacklog = [...items.values()].filter(b=>b.archived).map(({key,...rest})=>rest);

  // ---------- Nhật ký tự động: chỉ tổng hợp local, không sửa Markdown gốc ----------
  if (!publicMode) {
    const activity = new Map();
    const add = (date, id, v) => {
      if (!isDate(date) || !v || !v.text || !['done','doing','todo','blocked'].includes(v.phase)) return;
      if (!activity.has(date)) activity.set(date,new Map());
      activity.get(date).set(id,v);
    };
    // Explicit dates in the tracked backlog are legitimate creation/completion events.
    if (fs.existsSync(manualPath)) for (const m of JSON.parse(read(manualPath))) {
      if (!m.text || !isDate(m.date||'')) continue;
      const id='bl-'+crypto.createHash('sha1').update(norm(stripMd(m.text))).digest('hex').slice(0,8);
      if(!m.planned) add(m.date,id,{text:m.text,project:m.project,phase:'todo'});
      if(m.status==='done' && isDate(m.resolved||'')) add(m.resolved,id,{text:m.text,project:m.project,phase:'done'});
    }
    for(const [id,v] of Object.entries(overrides)){
      if(v.created) add(v.created,id,{text:v.text,project:v.project,phase:'todo'});
      if(v.resolved && v.status==='done') add(v.resolved,id,{text:v.text,project:v.project,phase:'done'});
      for(const [date,event] of Object.entries(v.journal||{})) add(date,id,event);
    }
    for(const [project,v] of Object.entries(projectState)) for(const [date,events] of Object.entries(v.journal||{}))
      for(const [id,event] of Object.entries(events||{})) add(date,'project:'+project+':'+id,event);
    // Final persisted status wins over a stale same-day creation/journal event.
    for(const b of items.values())if(b.status==='done'&&isDate(b.resolved||''))add(b.resolved,b.id,{...b,phase:'done'});
    const names={done:'Công việc đã hoàn thành',doing:'Công việc đang xử lý',issues:'Vấn đề tồn đọng'};
    const aliases={done:DONE,doing:DOING,issues:ISSUES};
    const keyOf=t=>norm(stripMd(t)).replace(/^(them cap nhat cong viec|bi chan) /,'').replace(/^texas glass door /,'tgd ').replace(/^usa cabinets outlet /,'uco ');
    const safe=t=>String(t).replace(/[\r\n]+/g,' ').replace(/</g,'&lt;').replace(/>/g,'&gt;').trim();
    for(const [date,events] of activity){
      let report=daily.find(d=>d.date===date);
      let raw=report?.body||'';
      // Move exact matching completed tasks out of stale issue/doing sections, without changing the source Markdown or past dates.
      const completed=new Map([...events.values()].filter(v=>v.phase==='done').map(v=>[keyOf(v.text),v]));
      if(raw&&completed.size){
        let section='',fence=false,skip=false;const kept=[];
        for(const line of raw.split(/\r?\n/)){
          if(/^\s*```/.test(line)){fence=!fence;skip=false;kept.push(line);continue;}
          const heading=!fence&&line.match(/^##\s+(.+)/);
          if(heading){section=norm(heading[1]);skip=false;kept.push(line);continue;}
          const bullet=!fence&&line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
          if(bullet){skip=[...DOING,...ISSUES].some(p=>section.startsWith(p))&&completed.has(keyOf(bullet[1].replace(/^\[[ xX]\]\s*/,'')));if(skip)continue;}
          else if(skip&&/^\s{2,}\S/.test(line))continue;
          else if(line.trim())skip=false;
          kept.push(line);
        }
        raw=kept.join('\n');
        if(report){const corrected=sections(raw);report.counts={done:itemsOf(corrected,...DONE).length,doing:itemsOf(corrected,...DOING).length,issues:itemsOf(corrected,...ISSUES).filter(i=>!i.checked).length};report.body=raw;}
      }
      const secs=sections(raw);
      const known=new Set(Object.values(aliases).flatMap(a=>itemsOf(secs,...a)).map(i=>keyOf(i.text)));
      const groups={done:[],doing:[],issues:[]};const prj=new Set(report?.projects||[]);
      for(const [id,v] of events.entries()){
        if(v.project && projectIds.has(v.project))prj.add(v.project);
        const k=keyOf(v.text);if(known.has(k))continue;known.add(k);
        const category=v.phase==='done'?'done':v.phase==='doing'?'doing':'issues';
        const label=category==='issues'?(v.phase==='blocked'?'Bị chặn: ':'Thêm / cập nhật công việc: '):'';
        const ref=[...items.values()].find(b=>b.id===id);
        const target=v.url||ref?.url||'', quote=v.targetText||ref?.targetText||'';
        let link='';
        try{const u=new URL(target);if(['http:','https:'].includes(u.protocol)){if(quote)u.hash=':~:text='+encodeURIComponent(quote).replace(/-/g,'%2D');link=' · [Mở vị trí]('+u.href.replace(/\)/g,'%29').replace(/\(/g,'%28')+')';}}catch{}
        groups[category].push(label+safe(v.text)+link);
        const detail=v.details||ref?.details||'', result=v.result||ref?.result||'';
        if(detail||result)groups[category][groups[category].length-1]+=' — '+[detail&&'Cần làm: '+safe(detail),result&&'Kết quả: '+safe(result)].filter(Boolean).join(' · ');
      }
      if(!Object.values(groups).some(a=>a.length)){if(report)report.status=report.counts.doing||report.counts.issues?'doing':'done';continue;}
      if(!report){
        report={type:'daily',id:date,date,week:isoWeekKey(date),title:'Daily Report - '+dmy(date),projects:[],status:'doing',tags:[],summary:'',counts:{done:0,doing:0,issues:0},resolved:[],private:true,auto:true,body:'',path:''};
        daily.push(report);
      }
      let body=raw;
      if(!body)body='# Daily Report - '+dmy(date)+'\n\n> Tự tổng hợp từ các công việc đã lưu trong Work Journal.\n';
      for(const [category,lines] of Object.entries(groups)){
        if(!lines.length)continue;
        const bullets=lines.map(t=>'- '+t).join('\n')+'\n';
        const section=findSection(sections(body),...aliases[category]);
        if(section){
          const src=body.split(/\r?\n/);
          const start=src.findIndex(line=>line.match(/^##\s+/)&&norm(line.replace(/^##\s+/,''))===section.key);
          let end=src.findIndex((line,i)=>i>start&&/^##\s+/.test(line));
          if(end<0)end=src.length;
          src.splice(end,0,'',bullets.trimEnd(),'');
          body=src.join('\n');
        }else body=body.trimEnd()+'\n\n## '+names[category]+'\n'+bullets;
        report.counts[category]+=lines.length;
      }
      report.body=body;report.projects=[...prj];report.autoActivity=groups;
      report.status=report.counts.doing||report.counts.issues?'doing':'done';
      if(!report.summary)report.summary=shorten(stripMd((groups.done[0]||groups.doing[0]||groups.issues[0]||'')));
    }
    daily.sort((a,b)=>a.date.localeCompare(b.date));
  }

  // ---------- Báo cáo tuần ----------
  const weekly = [];
  for (const file of walk(path.join(ROOT, 'reports', 'weekly'))) {
    const { meta, body } = parseFrontMatter(read(file));
    const base = path.basename(file, '.md');
    const week = /^\d{4}-W\d{2}$/.test(base) ? base : meta.week;
    if (!/^\d{4}-W\d{2}$/.test(week)) { warn(`${rel(file)}: tên file phải dạng YYYY-Www (vd 2026-W50)`); continue; }
    if (meta.sample === true && publicMode) continue;
    if (isPrivate(file, meta) && publicMode) continue;
    const { start, end } = weekRange(week);
    const prj = toArray(meta.projects ?? meta.project);
    checkProjects(prj, rel(file));
    const secs = sections(body);
    const done = itemsOf(secs, ...DONE), doing = itemsOf(secs, ...DOING), issues = itemsOf(secs, ...ISSUES).filter(i => !i.checked);
    const sum = itemsOf(secs, 'tong ket')[0];
    weekly.push({
      type: 'weekly', id: week, date: start, start, end, week,
      title: meta.title || firstH1(body) || `Weekly Report - ${week}`,
      projects: prj, status: STATUS_ALIAS[String(meta.status || '').toLowerCase()] || 'done',
      tags: toArray(meta.tags),
      summary: shorten(stripMd((sum || done[0] || { text: '' }).text)),
      counts: { done: done.length, doing: doing.length, issues: issues.length },
      auto: false, private: isPrivate(file, meta), body, path: rel(file),
    });
  }
  // Tuần chưa có file → tự gom từ báo cáo ngày
  const haveWeek = new Set(weekly.map(w => w.id));
  const byWeek = new Map();
  for (const d of daily) { if (!byWeek.has(d.week)) byWeek.set(d.week, []); byWeek.get(d.week).push(d); }
  for (const [week, days] of byWeek) {
    if (haveWeek.has(week)) continue;
    weekly.push(autoWeekly(week, days));
  }
  weekly.sort((a, b) => a.date.localeCompare(b.date));
  // Weekly KPI use daily entries and unique backlog records, not editorial bullet counts.
  for (const w of weekly) {
    const days = daily.filter(d => d.date >= w.start && d.date <= w.end);
    const cutoff = w.end < new Date().toLocaleDateString('sv-SE') ? w.end : new Date().toLocaleDateString('sv-SE');
    const eligible = days.filter(d => d.date <= cutoff);
    const sum = k => eligible.reduce((n,d) => n + (d.counts[k] || 0),0);
    const carried = backlog.filter(b => b.firstSeen <= cutoff && (b.status === 'open' || !b.resolved || b.resolved > cutoff));
    const opened = backlog.filter(b => b.firstSeen >= w.start && b.firstSeen <= cutoff);
    const solved = backlog.filter(b => b.resolved && b.resolved >= w.start && b.resolved <= cutoff);
    w.editorialCounts = w.counts;
    w.counts = {done:sum('done'),doing:sum('doing'),issues:carried.length};
    w.weekStats = {days:eligible.length,cutoff,opened:opened.length,solved:solved.length,carried:carried.length};
    w.status = w.counts.doing || w.counts.issues ? 'doing' : eligible.length ? 'done' : 'doing';
    w.projects = [...new Set([...w.projects,...eligible.flatMap(d=>d.projects)])];
    if(!w.auto&&!publicMode){
      const entries=eligible.filter(d=>d.autoActivity).flatMap(d=>Object.entries(d.autoActivity).flatMap(([kind,lines])=>lines.map(t=>'- **'+dm(d.date)+'** · '+({done:'Hoàn thành',doing:'Đang xử lý',issues:'Tồn đọng'}[kind])+': '+t)));
      if(entries.length)w.body=w.body.trimEnd()+'\n\n## Hoạt động tự động trong tuần\n'+entries.join('\n')+'\n';
    }
  }


  function autoWeekly(week, days) {
    const { start, end } = weekRange(week);
    const lines = [];
    const prj = [...new Set(days.flatMap(d => d.projects))];
    const sec = (title, names) => {
      const rows = [];
      for (const d of days) for (const it of itemsOf(sections(d.body), ...names)) {
        rows.push(`- **${dm(d.date)}** ${it.checked === null ? '' : it.checked ? '[x] ' : ''}${it.text}`);
      }
      lines.push(`## ${title}`, ...(rows.length ? rows : ['- Chưa có']), '');
    };
    const nDone = days.reduce((s, d) => s + d.counts.done, 0);
    lines.push(
      `> Tuần này chưa có file riêng nên trang tự gom từ ${days.length} báo cáo ngày. Muốn viết tay: \`node tools/new.mjs weekly ${week}\`.`, '',
      '## Tổng kết tuần',
      `- ${days.length} ngày có báo cáo, ${nDone} đầu việc hoàn thành.`, '');
    sec('Công việc đã hoàn thành', DONE);
    sec('Công việc đang xử lý', DOING);
    sec('Vấn đề tồn đọng', ISSUES);
    return {
      type: 'weekly', id: week, date: start, start, end, week,
      title: `Weekly Report - ${week}`, projects: prj, status: days.some(d=>d.counts.doing || d.counts.issues) ? 'doing' : 'done', tags: [],
      summary: `${days.length} ngày có báo cáo, ${nDone} đầu việc hoàn thành.`,
      counts: { done: nDone, doing: days.reduce((s, d) => s + d.counts.doing, 0), issues: days.reduce((s, d) => s + d.counts.issues, 0) },
      auto: true, private: days.some(d=>d.private), body: lines.join('\n'), path: '',
    };
  }

  // ---------- Knowledge Base ----------
  const knowledge = [];
  for (const file of walk(path.join(ROOT, 'knowledge'))) {
    const parts = rel(file).split('/');
    if (parts.length < 3) { warn(`${rel(file)}: đặt file trong knowledge/<chuyên-mục>/`); continue; }
    const { meta, body } = parseFrontMatter(read(file));
    if (meta.sample === true && publicMode) continue;
    if (isPrivate(file, meta) && publicMode) continue;
    const category = parts[1], slug = path.basename(file, '.md');
    const checkP = toArray(meta.projects ?? meta.project);
    checkProjects(checkP, rel(file));
    const mt = fs.statSync(file).mtime;
    const updated = meta.updated || meta.date ||
      `${mt.getFullYear()}-${String(mt.getMonth() + 1).padStart(2, '0')}-${String(mt.getDate()).padStart(2, '0')}`;
    knowledge.push({
      type: 'kb', id: `${category}/${slug}`, category, slug,
      title: meta.title || firstH1(body) || slug, tags: toArray(meta.tags), projects: checkP,
      updated, summary: meta.summary || firstParagraph(body),
      private: isPrivate(file, meta), body, path: rel(file),
    });
  }
  knowledge.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title, 'vi'));
  const cats = new Set(Object.keys(config.categories || {}));
  for (const k of knowledge) if (!cats.has(k.category)) warn(`knowledge/${k.category}: chưa khai báo tên hiển thị trong data/config.json → categories`);

  // ---------- Changelog ----------
  const changelog = [];
  const clPath = path.join(ROOT, 'CHANGELOG.md');
  const TYPE = {
    added: 'added', add: 'added', 'thêm': 'added', 'mới': 'added',
    fixed: 'fixed', fix: 'fixed', 'sửa': 'fixed', 'sửa lỗi': 'fixed',
    improved: 'improved', 'nâng cấp': 'improved', 'cải tiến': 'improved', changed: 'improved',
  };
  if (fs.existsSync(clPath)) {
    let date = '', version = '';
    for (const line of read(clPath).split(/\r?\n/)) {
      const h = line.match(/^##\s+(\d{4}-\d{2}-\d{2})(?:\s*[·|–—-]\s*(.+?))?\s*$/);
      if (h) { date = h[1]; version = h[2] || ''; continue; }
      const m = line.match(/^[-*]\s+\[([^\]]+)\]\s*(.+)$/);
      if (!m || !date) continue;
      const words = m[1].trim().split(/\s+/);
      const proj = (words.find(w => w.startsWith('@')) || '').slice(1);
      const typeWord = words.filter(w => !w.startsWith('@')).join(' ').toLowerCase();
      if (proj) checkProjects([proj], 'CHANGELOG.md');
      changelog.push({ date, version, type: TYPE[typeWord] || 'other', project: proj, text: m[2].trim() });
    }
  }

  // ---------- Kiểm tra link / ảnh tương đối ----------
  for (const p of projects) {
    const tasks = [...p.body.replace(/```[\s\S]*?```/g,'').matchAll(/^\s*[-*+]\s+\[([ xX])\]/gm)];
    p.tasks = Array.isArray(p.managedTasks) ? p.managedTasks : p.sample ? [] : [...p.body.replace(/```[\s\S]*?```/g,'').matchAll(/^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/gm)].map((m,i)=>({id:'legacy-'+i,text:m[2],done:m[1]!==' '}));
    p.taskProgress = p.tasks.length ? {done:p.tasks.filter(t=>t.done).length,total:p.tasks.length} : null;
    delete p.managedTasks;
    p.progress = p.taskProgress ? Math.round(100*p.taskProgress.done/p.taskProgress.total) : null;
  }
  const all = [...daily, ...weekly.filter(w => !w.auto), ...projects, ...knowledge];
  for (const it of all) {
    const candidate = it.path ? parseFrontMatter(read(path.join(ROOT,it.path))).meta.visual : undefined;
    if (candidate !== undefined && candidate !== '') {
      if (typeof candidate !== 'string' || !/^assets\/visual\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.html$/.test(candidate)) warn(it.path + ': visual phải trỏ tới assets/visual/*.html');
      else if (!fs.existsSync(path.join(ROOT,candidate))) warn(it.path + ': không tìm thấy ' + candidate);
      else it.visualPath = candidate;
    }
    for (const m of it.body.replace(/```[\s\S]*?```/g, '').matchAll(/!?\[[^\]]*\]\(([^)\s]+)/g)) {
      const u = m[1];
      if (/^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(u)) continue;
      const file = path.join(ROOT, decodeURIComponent(u.split(/[?#]/)[0]));
      if (!fs.existsSync(file)) warn(`${it.path}: không tìm thấy "${u}" (đường dẫn tính từ thư mục gốc, ví dụ assets/images/ten.png)`);
    }
  }

  // Attendance is personal data: include only in local / encrypted snapshots.
  const attendancePath = path.join(ROOT, '_local', 'attendance.json');
  const attendance = {};
  if (!publicMode && fs.existsSync(attendancePath)) {
    try {
      const raw = JSON.parse(read(attendancePath));
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('invalid attendance');
      for (const [date, status] of Object.entries(raw)) {
        if (isDate(date) && ['work','off','am-off','pm-off'].includes(status)) attendance[date] = status;
        else warn('attendance.json: ngày hoặc trạng thái không hợp lệ');
      }
    } catch { warn('Không đọc được _local/attendance.json'); }
  }

  const catalog = {
    generated: new Date().toISOString(), publicMode, config,
    ...(!publicMode ? { attendance } : {}),
    reports: [...daily, ...weekly].sort((a, b) => b.date.localeCompare(a.date)),
    projects, knowledge, changelog: changelog.sort((a, b) => b.date.localeCompare(a.date)),
    backlog, archivedBacklog,
  };
  if(!publicMode) exportDailyHtml(catalog,ROOT);
  const json = JSON.stringify(catalog);
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'index.json'), JSON.stringify(catalog, null, 1));
  fs.writeFileSync(path.join(ROOT, 'data', 'index.js'),
    'window.WJ=' + json.replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';\n');

  if (!quiet) {
    console.log(`Đã dựng danh mục${publicMode ? ' (bản public)' : ''}: ${daily.length} báo cáo ngày, ` +
      `${weekly.length} báo cáo tuần (${weekly.filter(w => w.auto).length} tự gom), ${projects.length} dự án, ` +
      `${knowledge.length} tài liệu, ${changelog.length} mục changelog, ${backlog.filter(b => b.status === 'open').length} tồn đọng đang mở.`);
    for (const w of warns) console.warn('  ! ' + w);
  }
  return { catalog, warns };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const { warns } = build({ publicMode: args.includes('--public'), strict: args.includes('--strict') });
  if (args.includes('--strict') && warns.length) process.exit(1);
}
