// Bộ chuyển Markdown → HTML nhỏ gọn, không phụ thuộc thư viện.
// An toàn: escape HTML trước, chỉ cho phép link http(s)/mailto/tel/#/đường dẫn tương đối.
window.MD = (function () {
  'use strict';

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function slug(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'muc';
  }

  function safeUrl(u) {
    u = String(u).trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null; // javascript:, data:, ...
    return u;
  }

  // Use the authenticated download route for private ChatGPT Library file links.
  // Keep normal external links unchanged.
  function libraryFileUrl(u) {
    if (typeof u !== 'string') return u;
    const match = u.replace(/\\&/g, '&').replace(/&amp;/g, '&')
      .match(/^https:\/\/chatgpt\.com\/library\?file_id=(libfile[_-][A-Za-z0-9_-]+)(?:&account_id=personal)?$/);
    return match ? 'https://chatgpt.com/api/library/files/' + encodeURIComponent(match[1]) + '/download' : u;
  }

  function plain(s) {
    return String(s).replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_~]/g, '').trim();
  }

  // ---------- Inline ----------
  function inline(src) {
    const stash = [];
    const keep = h => { stash.push(h); return '\u0000' + (stash.length - 1) + '\u0000'; };
    let s = String(src);
    s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (m, a, c) => keep('<code>' + esc(c.trim()) + '</code>'));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (m, alt, url, t) => {
      const u = safeUrl(url);
      return u ? keep('<img src="' + esc(u) + '" alt="' + esc(alt) + '"' + (t ? ' title="' + esc(t) + '"' : '') + ' loading="lazy">') : esc(m);
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (m, text, url) => {
      const u = libraryFileUrl(safeUrl(url));
      if (!u) return text;
      const ext = /^https?:/i.test(u);
      return keep('<a href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>') + text + keep('</a>');
    });
    s = esc(s);
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (m, pre, url) =>
      pre + keep('<a href="' + url + '" target="_blank" rel="noopener noreferrer">') + url + keep('</a>'));
    s = s.replace(/\*\*([^\s*](?:[^*]*[^\s*])?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^\w])__([^\s_](?:[^_]*[^\s_])?)__(?!\w)/g, '$1<strong>$2</strong>')
      .replace(/~~([^\s~](?:[^~]*[^\s~])?)~~/g, '<del>$1</del>')
      .replace(/(^|[^*\w])\*([^\s*](?:[^*]*[^\s*])?)\*(?!\*)/g, '$1<em>$2</em>')
      .replace(/(^|[^\w])_([^\s_](?:[^_]*[^\s_])?)_(?!\w)/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[+i]);
  }

  // ---------- Block ----------
  const RE = {
    fence: /^\s*(```+|~~~+)\s*([\w-]*)\s*$/,
    heading: /^(#{1,6})\s+(.+?)\s*#*\s*$/,
    hr: /^\s*([-*_])(?:\s*\1){2,}\s*$/,
    quote: /^\s*>/,
    list: /^(\s*)([-*+]|\d+[.)])\s+(.*)$/,
    sep: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
    callout: /^\[!(NOTE|TIP|WARNING|IMPORTANT|DANGER|INFO)\]\s*(.*)$/i,
    image: /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/,
  };
  const CALLOUT = { note: 'Ghi chú', info: 'Thông tin', tip: 'Mẹo', warning: 'Cảnh báo', important: 'Quan trọng', danger: 'Nguy hiểm' };

  function splitRow(line) {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
    const cells = []; let cur = '', tick = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && s[i + 1] === '|') { cur += '|'; i++; }
      else if (c === '`') { tick = !tick; cur += c; }
      else if (c === '|' && !tick) { cells.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    cells.push(cur.trim());
    return cells;
  }

  function codeBlock(text, lang) {
    if (lang === 'timeline') return timeline(text);
    const visual = window.WJVisual?.render(lang, text);
    if (visual !== null && visual !== undefined) return visual;
    return '<div class="code"><div class="code-h"><span>' + esc(lang || 'text') + '</span>' +
      '<button type="button" class="copy" data-copy>Sao chép</button></div><pre><code>' + esc(text) + '</code></pre></div>';
  }

  function timeline(text) {
    const rows = text.split('\n').filter(l => l.trim()).map(l => {
      const p = l.split('|').map(x => x.trim());
      if (p.length === 1) return { when: '', title: p[0], note: '' };
      if (p.length === 2) return { when: p[0], title: p[1], note: '' };
      return { when: p[0], title: p[1], note: p.slice(2).join(' | ') };
    });
    return '<ol class="tl">' + rows.map(r =>
      '<li><span class="tl-when">' + esc(r.when) + '</span><div class="tl-body"><strong>' + inline(r.title) + '</strong>' +
      (r.note ? '<span class="tl-note">' + inline(r.note) + '</span>' : '') + '</div></li>').join('') + '</ol>';
  }

  function listHtml(items) {
    let i = 0;
    function level(indent) {
      const ordered = items[i].ordered;
      let h = ordered ? '<ol>' : '<ul>';
      while (i < items.length && items[i].indent >= indent) {
        if (items[i].indent > indent || items[i].ordered !== ordered) break;
        const it = items[i++];
        let inner = '';
        if (it.task !== null) inner += '<input type="checkbox" disabled' + (it.task ? ' checked' : '') + '> ';
        inner += inline(it.text);
        if (i < items.length && items[i].indent > it.indent) inner += level(items[i].indent);
        h += '<li' + (it.task !== null ? ' class="task' + (it.task ? ' done' : '') + '"' : '') + '>' + inner + '</li>';
      }
      return h + (ordered ? '</ol>' : '</ul>');
    }
    let out = '';
    while (i < items.length) out += level(items[i].indent);
    return out;
  }

  const startsBlock = (line, next) =>
    RE.fence.test(line) || RE.heading.test(line) || RE.hr.test(line) || RE.quote.test(line) || RE.list.test(line) ||
    (line.includes('|') && next !== undefined && RE.sep.test(next));

  function render(md, opts) {
    opts = opts || {};
    const toc = [], used = {};
    let skippedH1 = false;
    const src = String(md).replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');

    function blocks(lines, depth) {
      const out = [];
      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        if (/^\s*$/.test(line)) { i++; continue; }

        let m = line.match(RE.fence);
        if (m) {
          const fence = m[1], buf = [];
          i++;
          while (i < lines.length && !(lines[i].trim().startsWith(fence) && /^\s*(```+|~~~+)\s*$/.test(lines[i]))) buf.push(lines[i++]);
          i++;
          out.push(codeBlock(buf.join('\n'), m[2]));
          continue;
        }

        m = line.match(RE.heading);
        if (m) {
          const level = m[1].length, text = m[2];
          i++;
          if (level === 1 && depth === 0 && !skippedH1 && opts.dropFirstH1) { skippedH1 = true; continue; }
          let id = slug(plain(text));
          used[id] = (used[id] || 0) + 1;
          if (used[id] > 1) id += '-' + used[id];
          if (depth === 0 && level >= 2 && level <= 3) toc.push({ level, id, text: plain(text) });
          out.push('<h' + level + ' id="' + id + '">' + inline(text) + '</h' + level + '>');
          continue;
        }

        if (RE.hr.test(line)) { out.push('<hr>'); i++; continue; }

        if (RE.quote.test(line)) {
          const inner = [];
          while (i < lines.length && RE.quote.test(lines[i])) inner.push(lines[i++].replace(/^\s*> ?/, ''));
          const c = inner[0].match(RE.callout);
          if (c) {
            const type = c[1].toLowerCase();
            const rest = (c[2] ? [c[2]] : []).concat(inner.slice(1));
            out.push('<div class="callout ' + type + '"><div class="callout-t">' + CALLOUT[type] + '</div>' + blocks(rest, depth + 1) + '</div>');
          } else out.push('<blockquote>' + blocks(inner, depth + 1) + '</blockquote>');
          continue;
        }

        if (line.includes('|') && i + 1 < lines.length && RE.sep.test(lines[i + 1])) {
          const head = splitRow(line), aligns = splitRow(lines[i + 1]).map(c =>
            /^:-+:$/.test(c) ? 'center' : /^-+:$/.test(c) ? 'right' : /^:-+$/.test(c) ? 'left' : '');
          i += 2;
          const rows = [];
          while (i < lines.length && lines[i].includes('|') && !/^\s*$/.test(lines[i])) rows.push(splitRow(lines[i++]));
          const cell = (tag, t, k) => '<' + tag + (aligns[k] ? ' style="text-align:' + aligns[k] + '"' : '') + '>' + inline(t) + '</' + tag + '>';
          out.push('<div class="tbl"><table><thead><tr>' + head.map((t, k) => cell('th', t, k)).join('') + '</tr></thead><tbody>' +
            rows.map(r => '<tr>' + head.map((_, k) => cell('td', r[k] || '', k)).join('') + '</tr>').join('') + '</tbody></table></div>');
          continue;
        }

        if (RE.list.test(line)) {
          const items = [];
          while (i < lines.length) {
            const l = lines[i], lm = l.match(RE.list);
            if (lm) {
              let text = lm[3], task = null;
              const t = text.match(/^\[([ xX])\]\s+(.*)$/);
              if (t) { task = t[1] !== ' '; text = t[2]; }
              items.push({ indent: lm[1].replace(/\t/g, '    ').length, ordered: /\d/.test(lm[2]), text, task });
              i++;
            } else if (/^\s*$/.test(l)) {
              let j = i; while (j < lines.length && /^\s*$/.test(lines[j])) j++;
              if (j < lines.length && RE.list.test(lines[j])) i = j; else break;
            } else if (/^\s{2,}\S/.test(l) && items.length && !RE.fence.test(l)) {
              items[items.length - 1].text += ' ' + l.trim(); i++;
            } else break;
          }
          out.push(listHtml(items));
          continue;
        }

        const buf = [];
        while (i < lines.length && !/^\s*$/.test(lines[i]) && (buf.length === 0 || !startsBlock(lines[i], lines[i + 1]))) buf.push(lines[i++]);
        const text = buf.join('\n').trim();
        const im = text.match(RE.image);
        const safe = im && safeUrl(im[2]);
        if (im && safe) {
          out.push('<figure><img src="' + esc(safe) + '" alt="' + esc(im[1]) + '" loading="lazy">' +
            (im[1] ? '<figcaption>' + esc(im[1]) + '</figcaption>' : '') + '</figure>');
        } else out.push('<p>' + inline(text.replace(/\n/g, ' ')) + '</p>');
      }
      return out.join('\n');
    }

    return { html: blocks(src.split('\n'), 0), toc };
  }

  return { render, inline, esc, slug, plain };
})();
