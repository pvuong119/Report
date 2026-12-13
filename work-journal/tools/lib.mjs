// Hàm dùng chung cho build.mjs và new.mjs (không cần cài thêm gói nào)

export function parseFrontMatter(text) {
  text = text.replace(/^\uFEFF?[\r\n \t]+(?=---\r?\n)/, '');
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const raw of m[1].split(/\r?\n/)) {
    const kv = raw.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (kv) meta[kv[1]] = parseValue(kv[2].trim());
  }
  return { meta, body: text.slice(m[0].length) };
}

function unquote(s) {
  return /^(["']).*\1$/.test(s) ? s.slice(1, -1) : s;
}

function parseValue(v) {
  if (v === '') return '';
  if (v[0] === '[' && v.endsWith(']')) {
    return v.slice(1, -1).split(',').map(s => unquote(s.trim())).filter(Boolean);
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return unquote(v);
}

export function toArray(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Array.isArray(v)) return v.map(String);
  return String(v).split(',').map(s => s.trim()).filter(Boolean);
}

// Bỏ dấu, chữ thường, chỉ giữ chữ-số (dùng để so khớp tên mục và nội dung)
export function norm(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function stripMd(s) {
  return String(s)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ').trim();
}

export function shorten(s, n = 180) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  return cut.replace(/\s+\S*$/, '') + '…';
}

const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(parseYmd(s)) === s;
export const dmy = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
export const dm = s => { const [, m, d] = s.split('-'); return `${d}/${m}`; };
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

// ISO week: YYYY-Www
export function isoWeekKey(s) {
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${pad(w)}`;
}

// Thứ Hai và Chủ nhật của một tuần ISO
export function weekRange(key) {
  const [y, w] = key.split('-W').map(Number);
  const jan4 = new Date(y, 0, 4);
  const mon = new Date(jan4);
  mon.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (w - 1) * 7);
  const start = ymd(mon);
  return { start, end: addDays(start, 6) };
}

export function slugify(s) {
  return norm(s).replace(/\s+/g, '-') || 'muc';
}
