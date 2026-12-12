#!/usr/bin/env node
// Tạo file Markdown mới từ mẫu rồi tự cập nhật danh mục.
//   node tools/new.mjs                       báo cáo ngày hôm nay
//   node tools/new.mjs daily 2026-12-13      báo cáo ngày khác
//   node tools/new.mjs weekly [2026-W51]     báo cáo tuần (mặc định tuần hiện tại)
//   node tools/new.mjs project <slug> "Tên"  dự án mới
//   node tools/new.mjs kb <chuyên-mục> <slug> "Tiêu đề"   tài liệu kỹ thuật
//   node tools/new.mjs log "[fixed @du-an] nội dung"      thêm dòng vào CHANGELOG.md
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, build } from './build.mjs';
import { ymd, dmy, dm, isDate, isoWeekKey, weekRange, slugify } from './lib.mjs';

const [cmd = 'daily', ...rest] = process.argv.slice(2);

function fill(tpl, vars) {
  return fs.readFileSync(path.join(ROOT, 'templates', tpl), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] ?? '');
}
function create(file, content) {
  const abs = path.join(ROOT, file);
  if (fs.existsSync(abs)) { console.log(`Đã có sẵn: ${file}`); return false; }
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content);
  console.log(`Đã tạo: ${file}`);
  return true;
}
function fail(msg) { console.error(msg); process.exit(1); }

switch (cmd) {
  case 'daily': {
    const date = rest[0] || ymd(new Date());
    if (!isDate(date)) fail('Ngày phải dạng YYYY-MM-DD, ví dụ 2026-12-13');
    create(`reports/daily/${date}.md`, fill('daily.md', { date, dateVN: dmy(date) }));
    break;
  }
  case 'weekly': {
    let week = rest[0] || isoWeekKey(ymd(new Date()));
    if (isDate(week)) week = isoWeekKey(week);
    if (!/^\d{4}-W\d{2}$/.test(week)) fail('Tuần phải dạng YYYY-Www (ví dụ 2026-W51) hoặc một ngày YYYY-MM-DD');
    const { start, end } = weekRange(week);
    create(`reports/weekly/${week}.md`, fill('weekly.md', { week, range: `${dm(start)} – ${dm(end)}` }));
    break;
  }
  case 'project': {
    const [slug, ...t] = rest;
    if (!slug) fail('Cú pháp: node tools/new.mjs project <slug> "Tên dự án"');
    create(`projects/${slugify(slug)}.md`, fill('project.md', { title: t.join(' ') || slug }));
    break;
  }
  case 'kb': {
    const [cat, slug, ...t] = rest;
    if (!cat || !slug) fail('Cú pháp: node tools/new.mjs kb <chuyên-mục> <slug> "Tiêu đề"');
    create(`knowledge/${slugify(cat)}/${slugify(slug)}.md`, fill('technical.md', { title: t.join(' ') || slug, date: ymd(new Date()) }));
    break;
  }
  case 'log': {
    const line = rest.join(' ').trim();
    if (!/^\[[^\]]+\]\s+\S/.test(line)) fail('Cú pháp: node tools/new.mjs log "[added|fixed|improved @dự-án] nội dung"');
    const file = path.join(ROOT, 'CHANGELOG.md');
    const today = ymd(new Date());
    let text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '# Changelog\n';
    const head = new RegExp(`^## ${today}\\b.*$`, 'm');
    if (head.test(text)) {
      text = text.replace(head, m => `${m}\n- ${line}`);
    } else {
      const first = text.search(/^## \d{4}-\d{2}-\d{2}/m);
      const block = `## ${today}\n- ${line}\n\n`;
      text = first === -1 ? text.replace(/\s*$/, '\n\n') + block : text.slice(0, first) + block + text.slice(first);
    }
    fs.writeFileSync(file, text);
    console.log('Đã thêm vào CHANGELOG.md');
    break;
  }
  default:
    fail('Lệnh không hợp lệ. Dùng: daily | weekly | project | kb | log (xem README.md)');
}

build();
