/* Pixel-art: mỗi tab một cảnh riêng, nhân vật pixel tự thiết kế (gốc).
   Ghi đè window.wanoScene(page). Lưới 160x87, vẽ bằng SVG crispEdges. */
(function () {
  'use strict';
  const W = 160, H = 87;
  let uid = 0;

  /* ---------- nguyên liệu ---------- */
  const run = (x, y, w) => 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z';
  const box = (x, y, w, h) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z';
  const P = (c, d, ex) => d ? '<path fill="' + c + '" d="' + d + '"' + (ex || '') + '/>' : '';
  const R = (x, y, w, h, c, ex) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (ex || '') + '/>';
  const G = (inner, cls, style, tr) => '<g' + (tr ? ' transform="' + tr + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '>' + inner + '</g>';
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const disc = (cx, cy, r) => { let d = ''; for (let dy = -r; dy <= r; dy++) { const hw = Math.floor(Math.sqrt(r * r - dy * dy) + .5); d += run(cx - hw, cy + dy, hw * 2 + 1); } return d; };
  const tri = (x, p) => Math.abs((((x % (2 * p)) + 2 * p) % (2 * p)) / p - 1);
  const dots = (pts) => pts.map(p => 'M' + p[0] + ' ' + p[1] + 'h1v1h-1z').join('');

  /* trời nhiều dải có dither */
  function sky(cols, h) {
    const n = cols.length, bh = Math.ceil(h / n);
    let s = R(0, 0, W, H, cols[n - 1]);
    cols.forEach((c, i) => { s += R(0, i * bh, W, bh, c); });
    for (let i = 1; i < n; i++) { let d = ''; for (let x = (i % 2); x < W; x += 2) d += 'M' + x + ' ' + (i * bh - 1) + 'h1v1h-1z'; s += P(cols[i], d); }
    return s;
  }
  /* dãy núi */
  function ridge(c, base, amp, p1, o1, p2, o2, hi, snow, to) {
    const ys = []; for (let x = 0; x < W; x++) ys.push(Math.round(base - amp * (.62 * tri(x + o1, p1) + .38 * tri(x + o2, p2))));
    let d = '', x0 = 0; const bottom = to || H;
    for (let x = 1; x <= W; x++) if (x === W || ys[x] !== ys[x0]) { d += 'M' + x0 + ' ' + ys[x0] + 'h' + (x - x0) + 'V' + bottom + 'h-' + (x - x0) + 'z'; x0 = x; }
    let s = P(c, d);
    if (hi) s += P(hi, ys.map((y, x) => run(x, y, 1)).join(''));
    if (snow) { const th = base - amp * .68; s += P(snow, ys.map((y, x) => y < th ? run(x, y, 1) + (y < th - 3 ? run(x, y + 1, 1) : '') : '').join('')); }
    return s;
  }
  const orb = (cx, cy, r, c, glow, ga) => P(glow || c, disc(cx, cy, r + 4), ' opacity="' + (ga || .22) + '"') + P(glow || c, disc(cx, cy, r + 2), ' opacity="' + (ga || .22) + '"') + P(c, disc(cx, cy, r));
  const cloud = (y, w, dur, del, c, sh) => G(
    P(sh || '#d3e6f8', box(3, y + 6, w - 6, 3) + disc(6, y + 6, 3) + disc(w - 7, y + 6, 3)) +
    P(c || '#fff', disc(6, y + 4, 3) + disc(Math.round(w * .42), y + 2, 5) + disc(Math.round(w * .68), y + 3, 4) + disc(w - 7, y + 4, 3) + box(3, y + 4, w - 6, 3)),
    'px-drift', 'animation-duration:' + dur + 's;animation-delay:-' + del + 's');
  function stars(n, seed, maxY) {
    const r = rng(seed); let a = [], b = [];
    for (let i = 0; i < n; i++) (i % 2 ? a : b).push([Math.floor(r() * W), Math.floor(r() * maxY)]);
    return P('#fff7da', dots(a), ' class="px-tw1"') + P('#cfd8ff', dots(b), ' class="px-tw2"');
  }
  function falling(n, seed, c, dur, size, maxX, minX) {
    const r = rng(seed); let d = '';
    for (let i = 0; i < n; i++) { const x = (minX || 0) + Math.floor(r() * ((maxX || W) - (minX || 0))), y = Math.floor(r() * H); for (const yy of [y, y - H]) d += box(x, yy, 1, size || 1); }
    return G(P(c, d), 'px-fall', 'animation-duration:' + dur + 's');
  }
  const rain = (n, seed, c, dur) => G(P(c, (() => { const r = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * H); for (const yy of [y, y - H]) d += box(x, yy, 1, 3); } return d; })()), 'px-fall', 'animation-duration:' + dur + 's');
  const flies = (n, seed, y0, y1) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += G(R(Math.floor(r() * W), y0 + Math.floor(r() * (y1 - y0)), 1, 1, '#ffe27a'), 'px-flick px-bob', 'animation-delay:-' + (r() * 3).toFixed(2) + 's;animation-duration:' + (2 + r() * 2).toFixed(1) + 's'); return s; };
  function firework(cx, cy, c, del) {
    const ring = (r, k) => { let d = ''; for (let i = 0; i < k; i++) { const a = i / k * 6.2832; d += 'M' + Math.round(cx + Math.cos(a) * r) + ' ' + Math.round(cy + Math.sin(a) * r) + 'h1v1h-1z'; } return d; };
    const st = 'animation-delay:-' + del + 's';
    return G(P('#fff', box(cx, cy, 1, 1) + ring(2, 8)), 'px-fwa', st) + G(P(c, ring(6, 12)), 'px-fwb', st) + G(P(c, ring(10, 16) + ring(8, 12), ' opacity=".85"'), 'px-fwc', st) + G(P(c, ring(12, 16), ' opacity=".5"'), 'px-fwd', st);
  }

  /* ---------- sprite (nhân vật gốc) ---------- */
  const SPR = {};
  SPR.ronin = {
    pal: { h: '#e2b455', H: '#b27c2e', s: '#f3c9a2', e: '#2a1a1a', k: '#37458a', K: '#232c5c', r: '#d9382e', w: '#f4efe4', g: '#6b4226', f: '#1b1530' },
    rows: ['......hh......', '.....hhhh.....', '...hhhhhhhh...', '..hhhhHHhhhh..', '.HHHHHHHHHHHH.', '..HH.ssss.HH..', '....sesses....', '....ssssss....', '.....wwww.....', '...kkkwwkkk...', '..kkkkwwkkkk..', '..kkkkkkkkkk.g', '..kkrrrrrrkk.g', '..kkkkkkkkkk.g', '...kkkkkkkk.gg', '...kkkkkkkk...', '...KKkkkkKK...', '...KK....KK...', '...ff....ff...', '..fff....fff..'],
    alt: ['......hh......', '.....hhhh.....', '...hhhhhhhh...', '..hhhhHHhhhh..', '.HHHHHHHHHHHH.', '..HH.ssss.HH..', '....sesses....', '....ssssss....', '.....wwww.....', '...kkkwwkkk...', '..kkkkwwkkkk..', '..kkkkkkkkkk.g', '..kkrrrrrrkk.g', '..kkkkkkkkkk.g', '...kkkkkkkk.gg', '...kkkkkkkk...', '...KKkkkkKK...', '..KK......KK..', '..ff......ff..', '.fff......fff.']
  };
  SPR.sit = { pal: SPR.ronin.pal, rows: SPR.ronin.rows.slice(0, 14).concat(['.kkkkkkkkkkkk.', 'kkKkkkkkkkKkkk', '.KKKKKKKKKKKK.']) };
  SPR.fox = {
    pal: { o: '#f08a3c', O: '#a84c18', s: '#ffe9d2', d: '#2a1a1a', e: '#2a1a1a', w: '#fff6ea', r: '#d9382e', R: '#a81d26' },
    rows: ['..oO......Oo..', '..ooo....ooo..', '..oooooooooo..', '.oooooooooooo.', '.oosssssssoo..', '.ossessssesso.', '..osssdsssso..', '....ssssss....', '...wwwwwwww...', '..wwwwrrwwww..', '..wwwwwwwwww..', '..wwwwrrwwww..', '.wwwwwwwwwwww.', '.rrrrrrrrrrrr.', '.rrrrrrrrrrrr.', '.rrrRrrrrRrrr.', '..rrr....rrr..', '..rrr....rrr..', '..ddd....ddd..'],
    alt: ['..oO......Oo..', '..ooo....ooo..', '..oooooooooo..', '.oooooooooooo.', '.oosssssssoo..', '.ossessssesso.', '..osssdsssso..', '....ssssss....', '...wwwwwwww...', '..wwwwrrwwww..', '..wwwwwwwwww..', '..wwwwrrwwww..', '.wwwwwwwwwwww.', '.rrrrrrrrrrrr.', '.rrrrrrrrrrrr.', '.rrrRrrrrRrrr.', '..rr......rr..', '..rr......rr..', '..dd......dd..']
  };
  SPR.tail = { pal: { o: '#f08a3c', w: '#fff6ea', O: '#a84c18' }, rows: ['...ow', '..ooo', '.oooO', 'ooooO', 'ooooO', '.ooO.', '..oO.'] };
  SPR.tanuki = {
    pal: { n: '#9a6a44', N: '#5a3a26', c: '#f2dcb8', d: '#2a1a1a', g: '#5fbf5a', G: '#3f9d3f' },
    rows: ['......gg......', '.....ggGg.....', '..NN.nnnn.NN..', '..nnnnnnnnnn..', '.nnNNnnnnNNnn.', '.nNdNnnnnNdNn.', '.nnnnnddnnnnn.', '..nnnccccnnn..', '.nnncccccccnn.', '.nnccccccccnn.', '.nnccccccccnn.', '..nnccccccnn..', '..nnn....nnn..', '..NNN....NNN..'],
    alt: ['......gg......', '.....ggGg.....', '..NN.nnnn.NN..', '..nnnnnnnnnn..', '.nnNNnnnnNNnn.', '.nNdNnnnnNdNn.', '.nnnnnddnnnnn.', '..nnnccccnnn..', '.nnncccccccnn.', '.nnccccccccnn.', '.nnccccccccnn.', '..nnccccccnn..', '.nnn......nnn.', '.NNN......NNN.']
  };
  SPR.cat = {
    pal: { o: '#f2a04a', O: '#c46e1e', w: '#fff3e0', y: '#ffe27a', d: '#2a1a1a', p: '#f08aa0' },
    rows: ['.oo......oo.', '.oOo....oOo.', '.oooooooooo.', '.ooyooooyoo.', '.ooooppooooo', '..oooooooo..', '..oOoooOoo..', '.oooooooooo.', '.owwoooowwo.', '.owwoooowwo.'],
    alt: ['.oo......oo.', '.oOo....oOo.', '.oooooooooo.', '.oodooooddo.', '.ooooppooooo', '..oooooooo..', '..oOoooOoo..', '.oooooooooo.', '.owwoooowwo.', '.owwoooowwo.']
  };
  SPR.bird = { pal: { w: '#fffdf4', d: '#d9382e' }, rows: ['w.......w', '.ww...ww.', '..wwwww..', '....w....'], alt: ['....w....', '..wwwww..', '.ww...ww.', 'w.......w'] };
  SPR.frog = { pal: { g: '#5fbf5a', G: '#3f9d3f', w: '#fff', d: '#2a1a1a' }, rows: ['.gg..gg.', 'gwdggdwg', 'gggggggg', '.gGGGGg.', 'gg....gg'] };

  const sprCache = {};
  function sp(name, x, y, o) {
    o = o || {}; const s = SPR[name], frames = [s.rows].concat(s.alt ? [s.alt] : []);
    const w = Math.max.apply(null, s.rows.map(r => r.length));
    const render = rows => { const by = {}; rows.forEach((row, ry) => { let i = 0; while (i < row.length) { const ch = row[i]; if (ch === '.' || !s.pal[ch]) { i++; continue; } let j = i; while (j < row.length && row[j] === ch) j++; by[ch] = (by[ch] || '') + run(i, ry, j - i); i = j; } }); return Object.keys(by).map(k => P(s.pal[k], by[k])).join(''); };
    let inner = frames.length > 1
      ? G(render(frames[0]), 'px-f1', 'animation-duration:' + (o.fps || .8) + 's') + G(render(frames[1]), 'px-f2', 'animation-duration:' + (o.fps || .8) + 's')
      : render(frames[0]);
    if (o.cls) inner = G(inner, o.cls, o.style);
    const tr = o.flip ? 'translate(' + (x + w) + ' ' + y + ') scale(-1 1)' : 'translate(' + x + ' ' + y + ')';
    return (o.shadow === false ? '' : R(x - 1, y + s.rows.length, w + 2, 1, '#00000040')) + G(inner, '', '', tr);
  }
  const walk = (name, y, dir, dur, del, fps) => G(sp(name, 0, y, { flip: dir < 0, fps: fps || .5 }), dir > 0 ? 'px-walk' : 'px-walkl', 'animation-duration:' + dur + 's;animation-delay:-' + del + 's');
  const bird = (y, dur, del, dir) => G(sp('bird', 0, y, { shadow: false, flip: dir < 0, fps: .5 }), dir < 0 ? 'px-walkl' : 'px-walk', 'animation-duration:' + dur + 's;animation-delay:-' + del + 's');

  /* ---------- đồ vật ---------- */
  function torii(cx, by, h, c) {
    c = c || '#d9382e'; const w = 18, x = cx - 9, top = by - h;
    return R(x - 1, top, w + 2, 1, '#2a1a24') + R(x, top + 1, w, 2, c) + R(x + 2, top + 4, w - 4, 1, c) + R(x + 3, top + 3, 2, h - 3, c) + R(x + w - 5, top + 3, 2, h - 3, c) + R(x + 2, by - 1, 4, 1, '#3a2430') + R(x + w - 6, by - 1, 4, 1, '#3a2430') + R(x - 1, top - 1, 2, 1, '#2a1a24') + R(x + w - 1, top - 1, 2, 1, '#2a1a24');
  }
  function house(x, by, w, h, roof, wall, lit) {
    wall = wall || '#f5ecd4'; lit = lit || '#ffd36a';
    return R(x, by - h, w, h, wall) + R(x, by - h, w, 1, '#8a6a52') + R(x, by - 1, w, 1, '#8a6a52') +
      R(x + 2, by - h + 3, 3, 3, lit, ' class="px-flick"') + R(x + w - 5, by - h + 3, 3, 3, lit, ' class="px-flick" style="animation-delay:-1.1s"') + R(x + (w >> 1) - 1, by - 5, 3, 5, '#5a3a2e') +
      R(x - 2, by - h - 1, w + 4, 1, roof) + R(x - 1, by - h - 2, w + 2, 1, roof) + R(x + 1, by - h - 3, w - 2, 1, roof) + R(x + 3, by - h - 4, Math.max(2, w - 6), 1, roof) + R(x - 3, by - h - 2, 1, 1, roof) + R(x + w + 2, by - h - 2, 1, 1, roof);
  }
  function pagoda(cx, by, n, roof, wall, lit) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const y = by - i * 8, w = 13 - i * 2, x = cx - (w >> 1);
      s += R(x, y - 5, w, 5, wall) + R(x, y - 5, w, 1, '#8a6a52') + R(cx - 1, y - 4, 3, 3, lit || '#ffd36a', ' class="px-flick"') +
        R(x - 4, y - 6, w + 8, 1, roof) + R(x - 3, y - 7, w + 6, 1, roof) + R(x - 1, y - 8, w + 2, 1, roof) + R(x - 5, y - 7, 1, 1, roof) + R(x + w + 4, y - 7, 1, 1, roof);
    }
    return s + R(cx, by - n * 8 - 4, 1, 5, '#e0ae3c') + R(cx - 1, by - n * 8 - 2, 3, 1, '#e0ae3c');
  }
  function sakura(x, by, r, o) {
    o = o || {}; const a = o.a || '#f6a8c4', b = o.b || '#fbd0df', d = o.d || '#e286aa', tk = o.t || '#6b3f2e';
    const cy = by - r - 8;
    return R(x - 1, by - r - 8, 3, r + 8, tk) + R(x - 4, cy + 4, 3, 1, tk) + R(x + 2, cy + 6, 3, 1, tk) +
      P(d, disc(x + 1, cy + 2, r) + disc(x - r + 2, cy + 5, r - 2) + disc(x + r - 1, cy + 5, r - 2)) +
      P(a, disc(x, cy, r) + disc(x - r + 1, cy + 3, r - 2) + disc(x + r - 2, cy + 3, r - 2)) +
      P(b, disc(x - 2, cy - 2, Math.max(2, r - 4)) + disc(x + r - 3, cy + 1, 2) + disc(x - r + 3, cy + 2, 2));
  }
  function lantern(x, y, c) { c = c || '#d9382e'; return G(R(x, y, 1, 2, '#2a1a24') + R(x - 1, y + 2, 3, 1, '#e0ae3c') + R(x - 2, y + 3, 5, 4, c) + R(x - 1, y + 4, 3, 2, '#ffd36a', ' opacity=".75"') + R(x - 1, y + 7, 3, 1, '#e0ae3c'), 'px-sway', 'animation-delay:-' + ((x * 7) % 30 / 10).toFixed(1) + 's'); }
  function lanternString(x1, y1, x2, y2, n, sag) {
    let line = '', ls = '';
    for (let i = 0; i <= 40; i++) { const t = i / 40, x = Math.round(x1 + (x2 - x1) * t), y = Math.round(y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)); line += run(x, y, 1); }
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), x = Math.round(x1 + (x2 - x1) * t), y = Math.round(y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)); ls += lantern(x, y + 1, i % 2 ? '#d9382e' : '#f08a3c'); }
    return P('#2a1a24', line) + ls;
  }
  function toro(x, by) { return R(x - 1, by - 3, 3, 3, '#8d8aa0') + R(x, by - 8, 1, 5, '#8d8aa0') + R(x - 2, by - 11, 5, 3, '#b3b0c4') + R(x - 1, by - 10, 3, 2, '#ffd36a', ' class="px-flick"') + R(x - 3, by - 12, 7, 1, '#8d8aa0') + R(x - 1, by - 13, 3, 1, '#8d8aa0'); }
  function pine(x, by, c, c2) {
    c = c || '#2f7d4a'; c2 = c2 || '#4aa061';
    return R(x, by - 8, 2, 8, '#6b3f2e') + P(c, box(x - 5, by - 11, 12, 3) + box(x - 4, by - 14, 10, 3) + box(x - 3, by - 17, 8, 3) + box(x - 1, by - 20, 4, 3)) + P(c2, box(x - 5, by - 11, 12, 1) + box(x - 4, by - 14, 10, 1) + box(x - 3, by - 17, 8, 1));
  }
  function bamboo(x, c, c2, dly) {
    let s = R(x, 0, 2, H, c) + R(x, 0, 1, H, c2);
    for (let y = 6; y < H; y += 11) s += R(x - 1, y, 4, 1, '#2f6a3a');
    return G(s, 'px-sway', 'animation-delay:-' + dly + 's;animation-duration:5s');
  }
  function leaves(x, y, c) { return P(c, dots([[x, y], [x + 1, y + 1], [x + 2, y + 1], [x + 3, y + 2], [x - 1, y + 1], [x - 2, y + 1], [x - 3, y + 2], [x, y + 3], [x + 4, y + 3], [x - 4, y + 3]])); }
  function water(y0, cols, seed, hi) {
    let s = ''; const bh = Math.ceil((H - y0) / cols.length);
    cols.forEach((c, i) => { s += R(0, y0 + i * bh, W, bh, c); });
    const r = rng(seed); let a = '', b = '';
    for (let i = 0; i < 44; i++) { const x = Math.floor(r() * W), y = y0 + 2 + Math.floor(r() * (H - y0 - 3)); (i % 2 ? a : b); (i % 2 ? (a += run(x, y, 2 + (i % 3))) : (b += run(x, y, 2 + (i % 3)))); }
    return s + P(hi || '#ffffff', a, ' class="px-f1" style="animation-duration:1.6s" opacity=".7"') + P(hi || '#ffffff', b, ' class="px-f2" style="animation-duration:1.6s" opacity=".7"');
  }
  function boat(x, y, c, sail) {
    return G(R(x, y, 14, 1, '#3a2430') + R(x + 1, y + 1, 12, 1, c) + R(x + 2, y + 2, 10, 1, c) + R(x + 6, y - 11, 1, 11, '#3a2430') + P(sail || '#fff6e4', 'M' + (x + 7) + ' ' + (y - 10) + 'h5v1h-5z' + 'M' + (x + 7) + ' ' + (y - 9) + 'h4v1h-4z' + 'M' + (x + 7) + ' ' + (y - 8) + 'h3v1h-3z' + 'M' + (x + 7) + ' ' + (y - 7) + 'h2v1h-2z' + 'M' + (x + 7) + ' ' + (y - 6) + 'h1v1h-1z') + P(sail || '#fff6e4', 'M' + (x + 5) + ' ' + (y - 9) + 'h-4v1h4z' + 'M' + (x + 5) + ' ' + (y - 8) + 'h-3v1h3z' + 'M' + (x + 5) + ' ' + (y - 7) + 'h-2v1h2z'), 'px-bob', 'animation-duration:2.4s;animation-delay:-' + (x % 7) / 3 + 's');
  }
  const stripeAwning = (x, y, w, c1, c2) => { let s = ''; for (let i = 0; i < w; i += 3) s += R(x + i, y, 3, 4, (i / 3) % 2 ? c2 : c1); return s + R(x, y + 4, w, 1, '#00000030'); };
  const vignette = id => '<defs><radialGradient id="' + id + '" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>';

  /* ---------- các cảnh ---------- */
  const SC = {};
  const DAYSKY = ['#3f93e6', '#56a8ef', '#6fbcf4', '#8bcdf7', '#aedffa', '#d2f0fd'];

  SC.village = () => {
    let s = sky(DAYSKY, 54) + orb(128, 15, 6, '#fff3b8', '#ffffff', .3);
    s += cloud(6, 30, 110, 20) + cloud(20, 24, 150, 90, '#fff', '#d3e6f8') + cloud(34, 18, 130, 40);
    s += ridge('#a9c5ee', 56, 26, 28, 0, 17, 9, '#c4d8f5') + ridge('#86abdf', 60, 16, 20, 7, 13, 3, '#a5c2ec');
    s += pagoda(30, 60, 4, '#2f3f8a', '#f3e8cf');
    s += ridge('#6cc47a', 64, 6, 30, 4, 14, 2, '#8bd897') + R(0, 66, W, H - 66, '#52b062');
    s += house(58, 68, 14, 11, '#3a4a96') + house(78, 68, 12, 9, '#b0302e') + house(96, 68, 16, 12, '#3a4a96') + house(118, 68, 11, 8, '#b0302e');
    s += R(0, 70, W, 1, '#3f9a50') + R(0, 74, W, 8, '#ecd9a6') + R(0, 74, W, 1, '#d4bb82') + R(0, 82, W, 5, '#3f9a50');
    s += sakura(20, 80, 9) + sakura(146, 82, 10);
    s += torii(104, 78, 20);
    s += walk('ronin', 60, 1, 40, 8, .45) + walk('cat', 70, -1, 55, 30, .9);
    s += bird(12, 38, 4, 1) + bird(26, 52, 30, 1) + falling(14, 3, '#fbc9da', 14, 1, 160, 0);
    return s;
  };

  SC.dawn = () => {
    let s = sky(['#2c2f78', '#5a4a9a', '#a85a9c', '#e8788a', '#ff9a6a', '#ffc27a', '#ffe0a0'], 58);
    s += stars(18, 5, 26) + orb(80, 54, 12, '#fff0b0', '#ffd27a', .3);
    s += cloud(10, 26, 130, 30, '#f7b6c8', '#c880a8') + cloud(26, 20, 160, 100, '#ffd0b0', '#d98a8a');
    s += ridge('#8a5a9a', 56, 22, 24, 3, 15, 8, '#b080b0') + ridge('#5e4682', 60, 14, 18, 9, 11, 2, '#7e62a0');
    s += R(0, 58, W, 6, '#d98aa0', ' opacity=".25"') + ridge('#3d3a72', 66, 7, 26, 0, 13, 5, '#58558f') + R(0, 68, W, H - 68, '#2e2b60');
    s += R(0, 68, W, 1, '#4a4688') + R(56, 69, 48, 18, '#4a4688') + R(56, 69, 48, 1, '#6a66a8');
    for (let i = 0; i < 7; i++) s += R(52 + i * 2, 80 - i * 2, 56 - i * 4, 2, i % 2 ? '#5a56a0' : '#4a4688');
    s += torii(80, 68, 22, '#e2402e') + toro(52, 70) + toro(108, 70);
    s += sp('fox', 62, 56, { cls: 'px-bob', style: 'animation-duration:1.2s' }) + sp('tail', 58, 66, { shadow: false, cls: 'px-bob', style: 'animation-duration:.8s' });
    s += bird(16, 46, 8, 1) + bird(30, 60, 40, 1) + P('#fff0d0', dots([[20, 40], [60, 30], [130, 44], [100, 20]]), ' class="px-tw1"');
    return s;
  };

  SC.seasons = () => {
    const pan = [
      { x: 0, sky: ['#9fd8ff', '#c6e8ff', '#e6f6ff'], g: '#8fd17a', g2: '#74bb64', t: ['#f6a8c4', '#fbd0df', '#e286aa'] },
      { x: 40, sky: ['#3f93e6', '#69b8f2', '#a5dcfa'], g: '#3fae52', g2: '#2e9442', t: ['#3fa04a', '#62c25f', '#2a7c3a'] },
      { x: 80, sky: ['#f0a064', '#f7c283', '#fbdcaa'], g: '#c98a40', g2: '#b0722e', t: ['#e0782c', '#f2a23c', '#b8481c'] },
      { x: 120, sky: ['#9fb0d8', '#bcc9e6', '#dde5f5'], g: '#f4f8ff', g2: '#d8e2f4', t: null }
    ];
    let s = '';
    pan.forEach((p, i) => {
      s += '<svg x="' + p.x + '" y="0" width="40" height="87" viewBox="' + p.x + ' 0 40 87">';
      s += R(p.x, 0, 40, 20, p.sky[0]) + R(p.x, 20, 40, 18, p.sky[1]) + R(p.x, 38, 40, 18, p.sky[2]);
      s += ridge(i === 3 ? '#c4d0ea' : '#a8c8d8', 56, 10, 14, p.x, 9, p.x + 3, null, i === 3 ? '#fff' : null, 70);
      s += R(p.x, 60, 40, H - 60, p.g) + R(p.x, 60, 40, 1, p.g2) + P(p.g2, dots([[p.x + 4, 70], [p.x + 12, 76], [p.x + 28, 72], [p.x + 34, 80], [p.x + 20, 83]]));
      const cx = p.x + 20;
      if (p.t) s += R(cx - 1, 40, 3, 22, '#6b3f2e') + P(p.t[2], disc(cx + 1, 34, 11) + disc(cx - 9, 42, 6) + disc(cx + 10, 42, 6)) + P(p.t[0], disc(cx, 32, 10) + disc(cx - 9, 40, 6) + disc(cx + 9, 40, 6)) + P(p.t[1], disc(cx - 3, 28, 5) + disc(cx + 6, 36, 3));
      else s += R(cx - 1, 38, 3, 24, '#5a3a2a') + R(cx - 8, 44, 7, 1, '#5a3a2a') + R(cx - 5, 41, 1, 4, '#5a3a2a') + R(cx + 2, 40, 8, 1, '#5a3a2a') + R(cx + 8, 36, 1, 5, '#5a3a2a') + R(cx - 6, 32, 1, 10, '#5a3a2a') + R(cx + 3, 30, 1, 11, '#5a3a2a') + P('#fff', box(cx - 9, 43, 9, 1) + box(cx + 2, 39, 9, 1) + box(cx - 2, 37, 3, 1));
      s += '</svg>';
    });
    s += R(39, 0, 1, H, '#00000030') + R(79, 0, 1, H, '#00000030') + R(119, 0, 1, H, '#00000030');
    s += orb(100, 12, 5, '#fff4b8', '#ffffff', .2) + cloud(8, 24, 100, 10) ;
    s += falling(9, 11, '#fbd0df', 12, 1, 38, 2) + falling(8, 7, '#e0782c', 15, 2, 118, 82) + falling(14, 5, '#ffffff', 9, 1, 158, 122);
    s += walk('tanuki', 72, 1, 32, 6, .5) + bird(14, 50, 20, 1);
    return s;
  };

  SC.bridge = () => {
    let s = sky(['#f6a35a', '#f8b86a', '#fbcf88', '#fde2a8', '#fff0c8'], 48) + orb(40, 34, 9, '#fff3c0', '#ffd27a', .3) + cloud(10, 28, 120, 50, '#ffe2b8', '#f0b070');
    s += ridge('#d89a8a', 50, 18, 26, 5, 14, 2, '#eab0a0') + ridge('#b87a7e', 53, 10, 18, 8, 10, 3, '#d29a98');
    s += R(0, 53, W, 4, '#6a9a60') + water(57, ['#4aa0c0', '#3c8ab0', '#2f7498', '#256486'], 9, '#bfefff');
    s += R(0, 57, W, 1, '#2a6a80');
    // cầu vòm
    let deck = '', rail = '', pil = '';
    for (let x = 28; x <= 132; x++) { const t = (x - 80) / 52, y = Math.round(52 - 14 * (1 - t * t)); deck += run(x, y, 1) + run(x, y + 1, 1); if (x % 6 === 0) rail += box(x, y - 3, 1, 3); }
    s += P('#d9382e', deck) + P('#a81d26', rail) + P('#8a1420', dots([]));
    for (let x = 28; x <= 132; x++) { const t = (x - 80) / 52, y = Math.round(52 - 14 * (1 - t * t)); s += R(x, y - 3, 1, 1, '#e0ae3c'); }
    s += R(28, 52, 3, 14, '#6a3a2a') + R(129, 52, 3, 14, '#6a3a2a') + R(76, 60, 8, 7, '#7a4a3a', ' opacity=".0"');
    for (let i = 0; i < 3; i++) s += P('#7a2a22', box(40 + i * 22 - 0, 56, 3, 3));
    s += R(36, 52, 88, 1, '#00000022');
    // liễu
    s += R(8, 30, 3, 28, '#5a3a2a') + P('#4aa060', disc(9, 26, 8) + disc(2, 30, 5) + disc(16, 30, 5)) + P('#6cc47a', disc(8, 24, 6));
    for (let i = 0; i < 6; i++) s += G(R(1 + i * 3, 31, 1, 12 + (i % 3) * 3, '#4aa060'), 'px-sway', 'animation-delay:-' + i * .5 + 's');
    s += boat(100, 72, '#8a4a30') + boat(18, 78, '#6a3a28', '#ffd7d7') + lantern(110, 64);
    s += G(sp('ronin', 72, 17, { cls: 'px-bob', style: 'animation-duration:1.6s', shadow: false }), '', '') + bird(8, 44, 12, -1);
    s += P('#ffffff', dots([[60, 66], [126, 62], [96, 80]]), ' class="px-tw1"');
    return s;
  };

  SC.festival = () => {
    let s = sky(['#101648', '#1c2268', '#2e2a82', '#4a3a98', '#6a4aa0'], 58) + stars(30, 4, 40);
    s += firework(36, 22, '#ff6a8a', 0) + firework(104, 16, '#ffd76a', 2) + firework(140, 34, '#6ad0ff', 3.5) + firework(70, 30, '#b88aff', 4.6);
    s += ridge('#241f66', 58, 14, 26, 0, 14, 5, '#35308a') + R(0, 62, W, H - 62, '#1c1850');
    s += house(6, 66, 18, 14, '#7a2a3a', '#d8c8a8') + house(130, 66, 20, 16, '#7a2a3a', '#d8c8a8') + house(100, 66, 14, 11, '#2a3a86', '#d8c8a8');
    s += R(0, 70, W, H - 70, '#34306e') + R(0, 70, W, 1, '#4a468a');
    for (let x = 0; x < W; x += 12) s += R(x, 74 + (x % 24 ? 3 : 0), 8, 1, '#2a2660');
    s += lanternString(0, 40, 80, 38, 7, 6) + lanternString(80, 38, 160, 42, 7, 6) + lanternString(0, 52, 80, 50, 6, 5) + lanternString(80, 50, 160, 52, 6, 5);
    s += stripeAwning(34, 62, 22, '#d9382e', '#fff2d8') + R(36, 67, 18, 6, '#4a2a2a') + P('#ffd36a', dots([[39, 69], [43, 70], [47, 69], [50, 70]]), ' class="px-flick"');
    s += stripeAwning(70, 62, 22, '#2a5ac8', '#fff2d8') + R(72, 67, 18, 6, '#4a2a2a') + P('#f08a3c', dots([[75, 70], [79, 69], [84, 70], [88, 69]]), ' class="px-flick"');
    s += walk('fox', 62, 1, 44, 12, .5) + sp('cat', 124, 77, { fps: 1.6 }) + walk('tanuki', 70, -1, 58, 30, .55);
    s += flies(9, 6, 50, 80);
    return s;
  };

  SC.study = () => {
    let s = R(0, 0, W, H, '#caa874') + R(0, 0, W, 54, '#d8bb8a') + R(0, 52, W, 3, '#6a4a34') + R(0, 55, W, H - 55, '#b5985c');
    for (let x = 0; x < W; x += 20) s += R(x, 55, 1, H - 55, '#9a7e48'); for (let y = 60; y < H; y += 9) s += R(0, y, W, 1, '#9a7e48');
    for (let x = 6; x < W; x += 26) s += R(x, 0, 2, 52, '#a58259');
    // cửa sổ shoji
    s += R(52, 8, 56, 38, '#3a2a22') + R(54, 10, 52, 34, '#2a3a86') + R(54, 10, 52, 34, '#1a2260', ' opacity=".5"');
    s += orb(92, 20, 5, '#fff3c0', '#ffe9a0', .25) + P('#fff7da', dots([[60, 15], [70, 24], [78, 14], [64, 34], [100, 34]]), ' class="px-tw1"') + P('#3a3a96', 'M54 36h52v8H54z') + '<svg x="54" y="10" width="52" height="34" viewBox="54 10 52 34">' + ridge('#161c58', 44, 8, 20, 4, 10, 1, null, null, 44) + '</svg>';
    s += R(79, 10, 2, 34, '#e8d4a8') + R(54, 26, 52, 2, '#e8d4a8') + R(66, 10, 1, 34, '#e8d4a8') + R(93, 10, 1, 34, '#e8d4a8');
    s += R(52, 7, 56, 2, '#5a3a2a') + R(52, 46, 56, 2, '#5a3a2a');
    // cuộn tranh + đèn giấy
    s += R(12, 8, 20, 30, '#f3e6c4') + P('#37458a', 'M12 34h20v4H12z') + P('#37458a', 'M16 30h6v4h-6zM22 26h5v8h-5z') + P('#d9382e', disc(24, 16, 3));
    s += R(10, 6, 24, 2, '#6a3a2a') + R(10, 38, 24, 2, '#6a3a2a');
    s += R(130, 0, 1, 14, '#2a1a24') + R(124, 14, 13, 12, '#f08a3c') + R(124, 14, 13, 1, '#8a4a20') + R(124, 25, 13, 1, '#8a4a20') + R(126, 16, 9, 8, '#ffd36a', ' class="px-flick"');
    // bàn thấp + cáo viết
    s += sp('fox', 70, 40, { shadow: false, cls: 'px-bob', style: 'animation-duration:1.8s' });
    s += R(44, 60, 72, 4, '#7a4a2e') + R(44, 60, 72, 1, '#9a6440') + R(48, 64, 4, 10, '#5a3220') + R(108, 64, 4, 10, '#5a3220');
    s += R(66, 57, 28, 3, '#f8f0dc') + R(70, 58, 8, 1, '#37458a') + R(82, 58, 6, 1, '#37458a') + R(100, 56, 6, 4, '#2a1a24') + R(102, 54, 1, 3, '#9a6a3a');
    s += R(52, 50, 3, 10, '#f3e6c4') + G(R(52, 46, 3, 3, '#ffcc4a') + R(53, 45, 1, 1, '#ff9a3a'), 'px-flick');
    s += sp('cat', 128, 74, { fps: 1.8 });
    return s;
  };

  SC.forge = () => {
    let s = R(0, 0, W, H, '#2a1c1a') + R(0, 0, W, 60, '#3a2622');
    for (let y = 0; y < 60; y += 6) { s += R(0, y, W, 1, '#2a1c1a'); for (let x = (y / 6 % 2) * 8; x < W; x += 16) s += R(x, y, 1, 6, '#2a1c1a'); }
    s += R(0, 60, W, H - 60, '#4a3228') + R(0, 60, W, 2, '#6a4a38');
    // lò lửa
    s += R(10, 26, 46, 38, '#5a4038') + R(10, 26, 46, 2, '#7a5a4a') + R(18, 34, 30, 26, '#150a08');
    s += G(P('#a81d26', box(20, 54, 26, 6) + box(22, 50, 22, 4)) + P('#f08a3c', box(24, 52, 18, 8) + box(26, 48, 14, 4) + box(29, 45, 8, 3)) + P('#ffd36a', box(28, 55, 10, 5) + box(30, 51, 6, 4)), 'px-flick', 'animation-duration:.5s');
    s += R(30, 8, 6, 18, '#4a3430');
    s += G(P('#8a8090', disc(33, 6, 3) + disc(36, 2, 2)), 'px-smoke', 'animation-duration:4s');
    // quầng sáng
    s += P('#ff8a3a', disc(33, 50, 30), ' opacity=".10"') + P('#ff8a3a', disc(33, 50, 22), ' opacity=".10"');
    // đe + tanuki
    s += R(80, 58, 30, 3, '#6a6a7a') + R(84, 55, 22, 3, '#8a8a9a') + R(104, 56, 8, 2, '#8a8a9a') + R(88, 61, 14, 8, '#4a4a58') + R(84, 69, 22, 3, '#3a3a48');
    s += R(86, 54, 12, 1, '#ff8a3a');
    s += sp('tanuki', 114, 50, { cls: 'px-bob', style: 'animation-duration:.6s' }) + R(111, 52, 2, 8, '#6a4a30') + G(R(107, 50, 7, 4, '#8a8a9a') + R(110, 53, 1, 7, '#6a4a30'), 'px-bob', 'animation-duration:.6s;animation-delay:-.3s');
    s += G(P('#ffd36a', dots([[90, 52], [94, 50], [98, 52], [92, 48], [96, 46]])), 'px-spark', 'animation-duration:1.2s') + G(P('#ff9a3a', dots([[88, 50], [100, 50], [94, 44]])), 'px-spark', 'animation-duration:1.2s;animation-delay:-.6s');
    // dụng cụ treo
    s += R(66, 12, 22, 1, '#6a4a38') + R(70, 13, 2, 9, '#9a9aaa') + R(70, 22, 4, 2, '#6a4a30') + R(78, 13, 2, 11, '#9a9aaa') + R(82, 13, 1, 9, '#c0c0cc') + R(124, 12, 20, 1, '#6a4a38') + R(128, 13, 1, 12, '#c0c0cc') + R(136, 13, 3, 8, '#8a6a4a');
    s += R(12, 72, 20, 8, '#6a4a30') + R(12, 72, 20, 1, '#8a6a48') + R(128, 70, 14, 10, '#7a5a3a') + R(128, 70, 14, 1, '#9a7a56');
    s += sp('cat', 144, 76, { fps: 2 });
    return s;
  };

  SC.bamboo = () => {
    let s = sky(['#b8e0b0', '#c9ecc0', '#dcf5d2'], 60);
    s += ridge('#8ec890', 56, 20, 26, 0, 14, 8, '#a8dca8') + R(0, 58, W, H - 58, '#6aa860');
    s += P('#ffffff', disc(130, 14, 9), ' opacity=".35"') + P('#fff7c0', disc(130, 14, 4), ' opacity=".6"');
    s += P('#4a8a48', dots([[10, 70], [30, 78], [50, 72], [70, 82], [90, 74], [118, 80], [140, 72], [152, 82]]) + dots([[16, 76], [60, 80], [100, 70], [130, 84]]));
    const xs = [4, 20, 36, 100, 118, 136, 150, 68], cs = ['#4aa05a', '#3a8a4c', '#5ab868'];
    xs.forEach((x, i) => { s += bamboo(x, cs[i % 3], '#78d088', i * .7); });
    s += leaves(22, 16, '#3a9a4a') + leaves(120, 30, '#4aa95a') + leaves(38, 40, '#3a8a4c') + leaves(150, 20, '#3a9a4a') + leaves(8, 50, '#4aa95a');
    // chòi sách
    s += R(52, 46, 44, 26, '#8a5a38') + R(52, 46, 44, 2, '#a87848') + R(54, 50, 18, 20, '#4a2a1a') + R(76, 50, 18, 20, '#4a2a1a');
    for (let i = 0; i < 4; i++) { s += R(56 + i * 4, 53, 3, 7, ['#d9382e', '#37458a', '#e0ae3c', '#3a8a4c'][i]) + R(80 + i * 3, 53, 2, 7, ['#37458a', '#d9382e', '#e0ae3c', '#f4efe4'][i]); }
    s += R(54, 61, 18, 1, '#8a5a38') + R(76, 61, 18, 1, '#8a5a38');
    s += R(46, 44, 56, 2, '#2f3f8a') + R(48, 42, 52, 2, '#2f3f8a') + R(52, 40, 44, 2, '#2f3f8a') + R(58, 38, 32, 2, '#2f3f8a') + R(44, 43, 2, 2, '#2f3f8a') + R(102, 43, 2, 2, '#2f3f8a');
    s += toro(36, 80) + toro(112, 80) + R(0, 82, W, 5, '#5a9852');
    s += walk('fox', 70, 1, 46, 10, .55) + sp('cat', 86, 74, { fps: 2 }) + falling(9, 8, '#6ac86a', 18, 1, 160, 0);
    s += flies(6, 12, 40, 80);
    return s;
  };

  SC.harbor = () => {
    let s = sky(['#6cc8d8', '#8cd8e2', '#b0e6ea', '#d6f3ef', '#fdeec8'], 46) + orb(120, 30, 7, '#fff4c0', '#ffe9a0', .3) + cloud(8, 30, 100, 60) + cloud(22, 20, 130, 20);
    s += ridge('#7ab0b8', 46, 14, 22, 0, 12, 6, '#9cc8cc') + water(46, ['#58b4d0', '#4aa0c4', '#3c8cb4', '#307aa2', '#266890'], 21, '#d6f6ff');
    s += R(0, 46, W, 1, '#8ad0e0');
    s += boat(14, 56, '#a8442e') + boat(84, 52, '#5a4a9a', '#ffe9c8') + boat(128, 58, '#2a7a8a', '#fff');
    // ngọn hải đăng
    s += R(138, 20, 10, 28, '#f4efe4') + R(138, 28, 10, 3, '#d9382e') + R(138, 38, 10, 3, '#d9382e') + R(136, 17, 14, 3, '#3a2430') + R(140, 11, 6, 6, '#ffe27a', ' class="px-flick"') + R(139, 9, 8, 2, '#3a2430');
    // bến gỗ
    s += R(0, 70, 112, 4, '#8a5a38') + R(0, 70, 112, 1, '#a87848'); for (let x = 4; x < 112; x += 14) s += R(x, 74, 3, 13, '#4a2a1a') + R(x, 74, 3, 1, '#6a3a24');
    for (let x = 10; x < 112; x += 14) s += R(x, 70, 1, 4, '#6a3a24');
    s += R(0, 80, W, 7, '#266890', ' opacity=".6"');
    s += sp('tanuki', 86, 56, { fps: .9 }) + R(98, 56, 1, 14, '#6a4a30') + R(99, 57, 1, 1, '#6a4a30') + R(100, 58, 1, 1, '#6a4a30') + R(101, 59, 1, 8, '#ffffff', ' opacity=".6"') + G(R(100, 67, 3, 3, '#f08a3c'), 'px-bob', 'animation-duration:1.6s');
    s += R(30, 60, 12, 10, '#a87848') + R(30, 60, 12, 1, '#c89868') + R(46, 64, 8, 6, '#a87848') + sp('cat', 56, 60, { fps: 2 });
    s += bird(10, 40, 5, 1) + bird(18, 60, 38, -1) + bird(30, 50, 22, 1);
    return s;
  };

  SC.market = () => {
    let s = sky(['#a8b8cc', '#b8c6d8', '#ccd6e4'], 40);
    s += cloud(6, 30, 110, 40, '#e8eef6', '#c0ccdc') + cloud(16, 22, 150, 100, '#e8eef6', '#c0ccdc');
    s += ridge('#8a9ab8', 44, 14, 24, 2, 14, 7, '#a4b2cc') + R(0, 44, W, 14, '#7a6a5a');
    // dãy nhà sau
    s += house(0, 52, 22, 14, '#6a3a4a', '#e8dcc0') + house(26, 52, 18, 12, '#2f3f8a', '#e8dcc0') + house(116, 52, 20, 14, '#6a3a4a', '#e8dcc0') + house(140, 52, 20, 12, '#2f3f8a', '#e8dcc0');
    s += pagoda(80, 56, 3, '#6a3a4a', '#efe6cc');
    s += R(0, 56, W, H - 56, '#b8a888') + R(0, 56, W, 1, '#8a7a5a');
    for (let y = 62; y < H; y += 6) for (let x = (y % 12 ? 4 : 0); x < W; x += 8) s += R(x, y, 6, 1, '#a09070');
    // quầy hàng
    const st = (x, c1, c2, g) => stripeAwning(x, 40, 26, c1, c2) + R(x + 1, 45, 1, 28, '#6a4a30') + R(x + 24, 45, 1, 28, '#6a4a30') + R(x, 60, 26, 8, '#8a5a38') + R(x, 60, 26, 1, '#a87848') + P(g[0], dots(g[1]));
    s += st(4, '#d9382e', '#fff2d8', ['#f08a3c', [[8, 58], [12, 57], [16, 58], [20, 57], [24, 58]]]);
    s += st(36, '#2a5ac8', '#fff2d8', ['#f6c4d4', [[40, 58], [44, 57], [48, 58], [52, 57], [56, 58]]]);
    s += st(100, '#3a9a4a', '#fff2d8', ['#e0ae3c', [[104, 58], [108, 57], [112, 58], [116, 57], [120, 58]]]);
    s += st(132, '#e0ae3c', '#fff2d8', ['#d9382e', [[136, 58], [140, 57], [144, 58], [148, 57], [152, 58]]]);
    s += lanternString(0, 34, 160, 34, 9, 8);
    s += walk('fox', 66, 1, 44, 8, .5) + walk('tanuki', 72, -1, 56, 24, .5) + sp('cat', 70, 76, { fps: 1.6 }) + sp('frog', 90, 80, { fps: 1 }).replace('px-f1', 'px-f1');
    return s;
  };

  SC.stairs = () => {
    let s = sky(['#aeb8d8', '#c2cae4', '#d6dcee', '#e8ecf6'], 56) + cloud(6, 28, 120, 20, '#fff', '#dde3f2') + cloud(24, 22, 150, 80, '#fff', '#dde3f2');
    s += ridge('#9aa4cc', 44, 26, 30, 0, 18, 6, '#b8c0e0', '#fff') + ridge('#7a86b4', 50, 18, 22, 8, 14, 1, '#96a0cc', '#f4f6ff');
    s += R(0, 52, W, 5, '#ffffff', ' opacity=".4"') + ridge('#58648e', 60, 10, 24, 3, 12, 5, '#7480a8') + R(0, 62, W, H - 62, '#46527a');
    // bậc thang chéo
    for (let i = 0; i < 28; i++) { const x = 4 + i * 4, y = 84 - i * 2; s += R(x, y, 18, 2, i % 2 ? '#d8d4e0' : '#c4c0d2') + R(x, y + 2, 18, 1, '#6a6a8a'); }
    // đền trên đỉnh
    s += R(112, 28, 36, 14, '#f4ead0') + R(112, 28, 36, 1, '#8a6a52') + R(118, 32, 8, 10, '#5a3a2e') + R(132, 32, 10, 6, '#ffd36a', ' class="px-flick"') + R(106, 26, 48, 2, '#2f3f8a') + R(109, 24, 42, 2, '#2f3f8a') + R(114, 22, 32, 2, '#2f3f8a') + R(122, 20, 16, 2, '#2f3f8a') + R(104, 25, 2, 2, '#2f3f8a') + R(154, 25, 2, 2, '#2f3f8a');
    s += torii(100, 34, 18) + toro(50, 62) + toro(78, 48);
    s += G(sp('ronin', 0, -18, { fps: .6 }), 'px-climb', 'animation-duration:20s');
    s += falling(30, 4, '#ffffff', 7, 1, 160, 0) + bird(10, 44, 10, 1);
    return s;
  };

  SC.sunset = () => {
    let s = sky(['#241e5a', '#4a2a7a', '#8a3a84', '#c84a78', '#f2686a', '#ff9a5a', '#ffc276'], 60);
    s += stars(14, 8, 24) + orb(104, 54, 15, '#fff0a8', '#ffb060', .28) + R(0, 54, W, 2, '#ffd890', ' opacity=".4"');
    s += cloud(10, 30, 130, 10, '#f08aa0', '#b04a7a') + cloud(26, 24, 170, 110, '#ffb08a', '#d06a7a') + cloud(40, 26, 140, 60, '#f8a090', '#c85a7a');
    s += ridge('#8a3a78', 56, 20, 22, 0, 13, 5, '#b05a90') + ridge('#5a2a6a', 62, 16, 26, 11, 12, 4, '#7a4488') + ridge('#321a50', 68, 12, 20, 5, 10, 1, '#4a2a68');
    // vách đá trước
    let c = ''; for (let x = 0; x < 62; x++) { const y = Math.round(66 - 18 * Math.max(0, 1 - x / 62) - (x % 13 < 3 ? 1 : 0)); c += run(x, y, 1) + box(x, y, 1, H - y); }
    s += P('#1a1038', 'M0 ' + 50 + 'h' + 6 + 'v1h' + 4 + 'v2h' + 4 + 'v3h' + 4 + 'v2h' + 6 + 'v3h' + 8 + 'v3h' + 8 + 'v3h' + 8 + 'v3h' + 10 + 'V' + H + 'H0z') + P('#2a1a4a', run(0, 50, 6) + run(10, 51, 4) + run(14, 53, 4));
    s += pine(8, 50, '#1e3a40', '#2c5a54') + pine(26, 54, '#1e3a40', '#2c5a54');
    s += sp('ronin', 40, 36, { cls: 'px-bob', style: 'animation-duration:2s', shadow: false });
    s += R(0, 80, W, 7, '#12082a') + bird(14, 60, 5, 1) + bird(24, 50, 30, 1) + bird(18, 44, 44, 1);
    return s;
  };

  SC.storm = () => {
    let s = sky(['#1e2438', '#2a3248', '#38425a', '#4a566e', '#66728a'], 56);
    s += cloud(2, 44, 90, 10, '#3a4258', '#242a3c') + cloud(12, 50, 120, 70, '#2e354a', '#1c2232') + cloud(4, 40, 100, 40, '#444e66', '#2a3044');
    s += G(R(0, 0, W, H, '#fff'), 'px-flash');
    s += G(P('#fff6a8', 'M96 14h3v6h-3zM93 20h3v6h-3zM96 26h3v6h-3zM92 32h3v5h-3zM89 37h3v6h-3z') + P('#fff', 'M97 14h1v6h-1z'), 'px-bolt');
    s += ridge('#2a3248', 54, 14, 24, 4, 13, 3, '#3c465e') + water(58, ['#28344c', '#202a40', '#1a2336'], 31, '#8a9ab8');
    s += R(0, 58, W, 1, '#4a566e');
    s += R(100, 40, 34, 18, '#5a4036') + R(100, 40, 34, 2, '#7a5a48') + R(96, 38, 42, 2, '#3a2a30') + R(99, 36, 36, 2, '#3a2a30') + R(104, 34, 26, 2, '#3a2a30') + R(108, 42, 6, 8, '#ffd36a', ' class="px-flick"') + R(120, 44, 6, 14, '#2a1a18');
    s += R(0, 68, W, H - 68, '#2a2438') + R(0, 68, W, 1, '#4a4260') + P('#566078', dots([[10, 74], [34, 78], [60, 72], [110, 80], [140, 76]]) + dots([[11, 74], [35, 78], [61, 72], [111, 80], [141, 76]]));
    s += sp('ronin', 36, 48, { cls: 'px-bob', style: 'animation-duration:.8s' }) + R(36, 48, 1, 1, '#ff9a3a', ' opacity="0"');
    s += R(30, 58, 14, 1, '#d9382e', ' opacity="0"') + sp('frog', 74, 70, { fps: 1.4 });
    s += rain(70, 5, '#a8bcd8', .7) + rain(40, 9, '#6a7a98', 1.1);
    return s;
  };

  SC.moonlake = () => {
    let s = sky(['#080c2a', '#101842', '#182258', '#24306c'], 52) + stars(38, 6, 38);
    s += orb(80, 20, 11, '#fff6d0', '#dfe6ff', .22) + P('#e6dcb4', disc(76, 17, 2) + disc(84, 24, 2) + disc(83, 14, 1));
    s += cloud(8, 28, 140, 30, '#2e3a7c', '#1a2258') + cloud(30, 22, 170, 100, '#26307a', '#161c50');
    s += ridge('#141c52', 48, 18, 24, 3, 13, 8, '#232d72') + ridge('#0e1440', 52, 10, 18, 0, 11, 4, '#1c2460');
    s += water(52, ['#10184a', '#0c1440', '#0a1238', '#081030'], 14, '#9ab0ff');
    // bóng trăng
    s += P('#e8e4c0', run(74, 56, 12) + run(70, 59, 20) + run(72, 62, 16) + run(66, 65, 28) + run(70, 68, 20) + run(68, 72, 24), ' class="px-f1" style="animation-duration:2s" opacity=".5"');
    s += P('#e8e4c0', run(76, 56, 8) + run(72, 59, 16) + run(70, 62, 20) + run(72, 65, 16) + run(66, 68, 28) + run(70, 72, 20), ' class="px-f2" style="animation-duration:2s" opacity=".5"');
    // lá sen
    s += P('#2f7a4a', disc(20, 76, 5) + disc(130, 80, 5) + disc(44, 82, 4)) + P('#4aa060', run(18, 74, 3)) + R(130, 77, 2, 2, '#f6a8c4') + R(20, 73, 2, 2, '#f6a8c4');
    // bãi + người ngồi thiền
    s += R(60, 62, 44, 4, '#3a3a6a') + R(56, 66, 52, 3, '#2e2e5a') + R(52, 69, 60, 18, '#242452');
    s += sp('sit', 73, 46, { cls: 'px-bob', style: 'animation-duration:3.2s', shadow: false }) + sp('frog', 100, 62, { fps: 1.6 });
    s += R(98, 60, 3, 2, '#ffe27a', ' class="px-flick"') + P('#ffffff', 'M50 30h1v1h-1z', ' class="px-tw1"');
    s += toro(130, 66) + toro(24, 66) + flies(14, 3, 40, 84);
    return s;
  };

  SC.voyage = () => {
    let s = sky(['#3f93e6', '#56a8ef', '#74c0f4', '#9ad6f8', '#c2e8fa'], 44) + orb(24, 14, 6, '#fff3b8', '#ffffff', .3);
    s += cloud(8, 30, 110, 20) + cloud(22, 24, 140, 70) + cloud(32, 18, 120, 100);
    s += ridge('#8cc0c8', 44, 14, 22, 0, 12, 6, '#a8d4d8') + water(44, ['#4ab0e0', '#3c9cd4', '#2e88c4', '#2474b0', '#1c629c'], 17, '#e0f8ff');
    s += R(100, 40, 30, 4, '#6a9a60') + R(104, 36, 20, 4, '#52a060') + pagoda(114, 36, 3, '#b0302e', '#f3e8cf') + pine(96, 44, '#2f7d4a', '#4aa061');
    // tàu buồm lớn
    let sh = R(40, 58, 44, 2, '#3a2430') + R(42, 60, 40, 2, '#8a3a2a') + R(44, 62, 36, 2, '#6a2a20') + R(46, 64, 32, 1, '#4a1a14') + R(38, 56, 2, 2, '#3a2430') + R(84, 56, 2, 2, '#3a2430');
    sh += R(61, 24, 2, 34, '#3a2430') + P('#fff6e4', box(64, 26, 10, 18) + box(64, 44, 12, 8) + box(48, 28, 12, 20) + box(46, 48, 14, 6)) + P('#d9382e', box(66, 30, 6, 6) + box(50, 33, 8, 6)) + R(61, 22, 6, 3, '#d9382e');
    s += G(sh, 'px-bob', 'animation-duration:3s') + G(R(2, 72, 24, 3, '#ffffff', ' opacity=".5"') + R(100, 76, 28, 3, '#ffffff', ' opacity=".5"'), 'px-drift', 'animation-duration:30s');
    s += sp('tanuki', 66, 48, { cls: 'px-bob', style: 'animation-duration:3s;animation-delay:0s', shadow: false });
    s += bird(8, 36, 3, 1) + bird(18, 52, 28, 1) + bird(28, 44, 20, -1);
    return s;
  };


  /* ================= CHỦ ĐỀ NINJA HỒNG ĐEN (nhân vật gốc) ================= */
  SPR.ninja = {
    pal: { k: '#1a1224', K: '#2e2040', p: '#ff3d9a', P: '#ff8cc6', s: '#f3c9a2', e: '#1a1224', g: '#8a8aa0' },
    rows: ['...kkkkkkkk...', '..kkkkkkkkkk..', '..kppppppppk..', '..kkkkkkkkkk..', '..kksesseskk..', '..kkkkkkkkkk..', '...pppppppp...', '..kkkpppkkkkpp', '.kkkkkkkkkkkpP', '.kkkkkkkkkkkk.', '.kkppppppppkk.', '.kkkkkkkkkkkk.', '..kkkkkkkkkk..', '..kkkKkkKkkk..', '..kkk....kkk..', '..kKk....kKk..', '..kkk....kkk..', '..ppp....ppp..', '.pppp....pppp.'],
    alt: ['...kkkkkkkk...', '..kkkkkkkkkk..', '..kppppppppk..', '..kkkkkkkkkk..', '..kksesseskk..', '..kkkkkkkkkk..', '...pppppppp...', '..kkkpppkkkkpP', '.kkkkkkkkkkkp.', '.kkkkkkkkkkkk.', '.kkppppppppkk.', '.kkkkkkkkkkkk.', '..kkkkkkkkkk..', '..kkkKkkKkkk..', '..kkk....kkk..', '.kKk......kKk.', '.kkk......kkk.', '.ppp......ppp.', 'pppp......pppp']
  };
  SPR.nsit = { pal: SPR.ninja.pal, rows: SPR.ninja.rows.slice(0, 13).concat(['.kkkkkkkkkkkk.', 'kkKkkkkkkkKkkk', '.KKKKKKKKKKKK.']) };
  SPR.ncat = {
    pal: { k: '#241a34', K: '#3a2850', p: '#ff3d9a', P: '#ff8cc6', y: '#ff8cc6' },
    rows: ['.kk......kk.', '.kKk....kKk.', '.kkkkkkkkkk.', '.kkykkkkykk.', '.kkkkppkkkk.', '..kkkkkkkk..', '..pppppppp..', '.kkkkkkkkkk.', '.kKkkkkkkKk.', '.kkkkkkkkkk.'],
    alt: ['.kk......kk.', '.kKk....kKk.', '.kkkkkkkkkk.', '.kkkkkkkkkk.', '.kkkkppkkkk.', '..kkkkkkkk..', '..pppppppp..', '.kkkkkkkkkk.', '.kKkkkkkkKk.', '.kkkkkkkkkk.']
  };
  SPR.star = {
    pal: { P: '#ff3d9a', h: '#1a1224', L: '#ffb3da' },
    rows: ['....P....', '....P....', '...PPP...', '...PLP...', 'PPPPhPPPP', '...PLP...', '...PPP...', '....P....', '....P....'],
    alt: ['P.......P', '.PP...PP.', '..PP.PP..', '...PLP...', '....h....', '...PLP...', '..PP.PP..', '.PP...PP.', 'P.......P']
  };
  SPR.bat = { pal: { b: '#2e2040', p: '#ff8cc6' }, rows: ['b.....b', 'bb.p.bb', '.bbbbb.'], alt: ['.b...b.', 'bbbpbbb', '..bbb..'] };

  const NSKY = ['#07030f', '#10061c', '#1a0a2e', '#2a0e40', '#44124e', '#6a1860'];
  const nsky = () => sky(NSKY, 58);
  const nmoon = (x, y, r) => orb(x, y, r, '#ffd6ec', '#ff3d9a', .28) + P('#ffb0d8', disc(x - Math.round(r * .3), y - Math.round(r * .2), Math.max(1, r >> 2)) + disc(x + Math.round(r * .3), y + Math.round(r * .3), Math.max(1, r >> 2)));
  function towers(seed, by, col, lit, hmin, hmax, wmin, wmax) {
    const r = rng(seed); let s = '', x = -2;
    while (x < W) {
      const w = wmin + Math.floor(r() * (wmax - wmin)), h = hmin + Math.floor(r() * (hmax - hmin));
      s += R(x, by - h, w, h, col); if (r() < .4) s += R(x + (w >> 1), by - h - 4, 1, 4, col);
      let d = ''; for (let yy = by - h + 3; yy < by - 2; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < .42) d += box(xx, yy, 1, 2);
      s += P(lit, d, ' class="px-flick" style="animation-duration:' + (2 + r() * 3).toFixed(1) + 's"'); x += w + (r() < .3 ? 1 : 0);
    }
    return s;
  }
  const nground = (y, c) => R(0, y, W, H - y, c || '#0a0510') + R(0, y, W, 1, '#ff3d9a') + R(0, y + 1, W, 1, '#ff3d9a', ' opacity=".25"');
  const neonSign = (x, y, w, h, c) => G(R(x - 1, y - 1, w + 2, h + 2, c, ' opacity=".28"') + R(x, y, w, h, '#10061c') + R(x, y, w, 1, c) + R(x, y + h - 1, w, 1, c) + R(x, y, 1, h, c) + R(x + w - 1, y, 1, h, c) + R(x + 3, y + 3, Math.max(2, w - 6), 1, c) + R(x + 3, y + (h >> 1) + 1, Math.max(2, (w >> 1)), 1, c), 'px-flick', 'animation-duration:' + (1.4 + (x % 5) * .3) + 's');
  const nstar = (x, y, dur, del) => G(sp('star', x, y, { shadow: false, fps: .3 }), 'px-walk', 'animation-duration:' + dur + 's;animation-delay:-' + del + 's');
  const batfly = (y, dur, del, dir) => G(sp('bat', 0, y, { shadow: false, flip: dir < 0, fps: .4 }), dir < 0 ? 'px-walkl' : 'px-walk', 'animation-duration:' + dur + 's;animation-delay:-' + del + 's');
  const pk = '#ff3d9a', pk2 = '#ff8cc6', bk = '#0c0614', bk2 = '#1a0e26', bk3 = '#2e1c44';

  const SN = {};
  SN.roof = () => {
    let s = nsky() + stars(24, 3, 30) + nmoon(118, 24, 12) + cloud(10, 30, 120, 30, '#3a1458', '#220a3a') + cloud(30, 24, 150, 100, '#44164e', '#2a0e40');
    s += ridge('#2a0f40', 56, 20, 26, 0, 15, 7, '#3e1658') + ridge('#1a0a2c', 60, 14, 20, 9, 12, 2, '#2e1448');
    s += pagoda(28, 64, 4, bk, bk2, pk) + pagoda(132, 62, 3, bk, bk2, pk2) + towers(5, 66, bk2, pk, 8, 16, 8, 14);
    s += R(0, 68, W, H - 68, bk) + R(0, 68, W, 1, pk) + R(0, 69, W, 1, pk, ' opacity=".25"');
    for (let y = 72; y < H; y += 4) for (let x = (y % 8 ? 0 : 4); x < W; x += 8) s += R(x, y, 6, 1, bk3);
    s += R(58, 62, 44, 8, bk2) + R(58, 62, 44, 1, pk2) + R(52, 60, 56, 2, bk) + R(56, 58, 48, 2, bk) + R(64, 56, 32, 2, bk) + R(48, 61, 2, 2, bk) + R(110, 61, 2, 2, bk);
    s += sp('ninja', 73, 38, { cls: 'px-bob', style: 'animation-duration:2.2s', shadow: false }) + sp('ncat', 100, 50, { fps: 1.8 }) + nstar(0, 42, 16, 4);
    s += batfly(14, 34, 5, 1) + batfly(26, 46, 30, -1) + falling(14, 3, pk2, 14, 1, 160, 0);
    return s;
  };
  SN.dojo = () => {
    let s = R(0, 0, W, H, '#1c0f1a') + R(0, 0, W, 56, '#241426');
    for (let x = 0; x < W; x += 10) s += R(x, 0, 1, 56, '#150a14');
    s += R(0, 54, W, 3, '#3a1c34') + R(0, 57, W, H - 57, '#2a1626'); for (let x = 0; x < W; x += 24) s += R(x, 57, 1, H - 57, '#1a0c18'); for (let y = 64; y < H; y += 10) s += R(0, y, W, 1, '#1a0c18');
    // cửa sổ + trăng hồng
    s += R(56, 8, 48, 36, '#10061c') + nmoon(82, 22, 7).replace(/^/, '') + R(56, 8, 48, 36, '#10061c', ' opacity=".0"');
    s += R(54, 6, 52, 3, '#3a1c34') + R(54, 44, 52, 3, '#3a1c34') + R(54, 6, 3, 41, '#3a1c34') + R(103, 6, 3, 41, '#3a1c34') + R(79, 9, 2, 35, '#3a1c34') + R(57, 26, 46, 2, '#3a1c34');
    // biểu ngữ ngôi sao
    s += R(14, 4, 20, 34, '#12071a') + R(14, 4, 20, 2, pk) + R(14, 36, 20, 2, pk) + sp('star', 19, 14, { shadow: false, fps: .6 });
    // giá vũ khí
    s += R(120, 16, 34, 2, '#5a3450') + sp('star', 124, 6, { shadow: false, fps: 5 }) + R(138, 8, 1, 14, '#c8c0d8') + R(138, 22, 1, 3, pk) + R(146, 8, 1, 14, '#c8c0d8') + R(146, 22, 1, 3, pk) + R(120, 28, 34, 2, '#5a3450');
    s += lantern(40, 0, pk) + lantern(112, 0, pk2) + R(40, 0, 1, 1, '#000');
    // cọc tập
    s += R(124, 44, 4, 30, '#6a3c3a') + R(118, 50, 16, 3, '#6a3c3a') + R(118, 50, 16, 1, '#8a5a52') + R(123, 56, 6, 10, '#d8a860') + R(123, 56, 6, 1, '#b88840') + R(124, 74, 4, 2, '#4a2a2a');
    s += R(26, 76, 30, 3, '#3a1c34') + R(26, 76, 30, 1, pk);
    s += sp('ninja', 66, 48, { cls: 'px-bob', style: 'animation-duration:1s' }) + sp('ncat', 100, 70, { fps: 1.6 }) + nstar(0, 58, 12, 3);
    return s;
  };
  SN.neon = () => {
    let s = nsky() + stars(18, 9, 30) + nmoon(40, 26, 11) + cloud(12, 26, 140, 60, '#3a1458', '#220a3a');
    s += towers(11, 66, '#1c0e2e', '#85196a', 20, 40, 8, 14) + towers(23, 72, bk, pk, 14, 34, 10, 18);
    s += neonSign(14, 38, 20, 10, pk) + neonSign(126, 34, 22, 12, '#c06aff') + neonSign(84, 46, 16, 8, pk2) + P('#ff2a3a', dots([[22, 26], [100, 20], [140, 18]]), ' class="px-flick" style="animation-duration:1s"');
    s += R(0, 76, W, H - 76, bk) + R(0, 76, W, 1, pk) + R(0, 77, W, 1, pk, ' opacity=".3"');
    for (let x = 0; x < W; x += 20) s += R(x, 80, 10, 1, bk3);
    s += walk('ninja', 56, 1, 28, 6, .35) + sp('ncat', 128, 66, { fps: 1.6 }) + nstar(0, 36, 14, 2) + batfly(10, 40, 12, -1);
    s += rain(26, 4, '#c86ab4', 1.4);
    return s;
  };
  SN.bridge = () => {
    let s = nsky() + stars(22, 2, 30) + nmoon(76, 30, 15) + cloud(8, 28, 120, 70, '#3a1458', '#220a3a');
    s += ridge('#2a0f40', 50, 18, 26, 5, 14, 2, '#40165a') + ridge('#150820', 54, 10, 18, 8, 10, 3, '#2a1040');
    s += water(54, ['#2a0e40', '#220a36', '#1a082c', '#120622'], 9, '#ff6cb8') + P('#ffd6ec', run(70, 56, 12) + run(66, 59, 20) + run(68, 62, 16) + run(62, 65, 28), ' class="px-f1" style="animation-duration:2s" opacity=".5"') + P('#ffd6ec', run(72, 56, 8) + run(68, 59, 16) + run(66, 62, 20) + run(64, 65, 24), ' class="px-f2" style="animation-duration:2s" opacity=".5"');
    let deck = '', rail = '';
    for (let x = 22; x <= 138; x++) { const t = (x - 80) / 58, y = Math.round(50 - 14 * (1 - t * t)); deck += run(x, y, 1) + run(x, y + 1, 1); if (x % 6 === 0) rail += box(x, y - 3, 1, 3); }
    s += P(bk, deck) + P(pk, rail) + R(22, 50, 3, 16, bk) + R(135, 50, 3, 16, bk);
    for (let x = 22; x <= 138; x++) { const t = (x - 80) / 58, y = Math.round(50 - 14 * (1 - t * t)); s += R(x, y - 3, 1, 1, pk); }
    s += lantern(60, 42, pk) + lantern(104, 42, pk2) + boat(100, 74, '#2e1c44', '#ff8cc6') + boat(14, 78, '#2e1c44', '#c8a0d8');
    s += sp('ninja', 73, 17, { cls: 'px-bob', style: 'animation-duration:1.6s', shadow: false }) + batfly(12, 44, 3, 1) + flies(8, 5, 60, 82).replace(/#ffe27a/g, pk2);
    return s;
  };
  SN.bamboo = () => {
    let s = sky(['#07030f', '#10061c', '#1a0a2e', '#2a0e40'], 60) + nmoon(130, 16, 8) + stars(14, 4, 30);
    s += ridge('#1a0a2c', 56, 16, 26, 0, 14, 8, '#2e1448') + R(0, 58, W, H - 58, '#0e0618');
    const xs = [4, 20, 36, 100, 118, 136, 150, 68], cs = ['#2e1448', '#3a1858', '#241038'];
    xs.forEach((x, i) => { s += bamboo(x, cs[i % 3], '#ff5cae', i * .7); });
    s += leaves(22, 16, '#ff5cae') + leaves(120, 30, '#ff8cc6') + leaves(38, 40, '#c4147a') + leaves(150, 20, '#ff5cae');
    s += toro(36, 82).replace(/#ffd36a/g, pk) + toro(112, 82).replace(/#ffd36a/g, pk) + R(0, 82, W, 5, '#07030c');
    s += sp('nsit', 73, 62, { cls: 'px-bob', style: 'animation-duration:3s', shadow: false }).replace('translate(73 62)', 'translate(73 63)') + sp('ncat', 92, 74, { fps: 2 });
    s += flies(14, 7, 36, 82).replace(/#ffe27a/g, pk2) + falling(8, 5, pk2, 18, 1, 160, 0);
    return s;
  };
  SN.peak = () => {
    let s = sky(['#12081f', '#2a0e40', '#5a1456', '#a01a78', '#e0308a', '#ff6cb4', '#ffb0d4'], 60);
    s += stars(14, 8, 24) + orb(104, 54, 16, '#fff0f8', '#ff6cb4', .28) + R(0, 54, W, 2, '#ffd6ec', ' opacity=".4"');
    s += cloud(10, 30, 130, 10, '#e0308a', '#8a1a68') + cloud(28, 24, 170, 110, '#ff8cc6', '#c4147a');
    s += ridge('#6a1860', 56, 20, 22, 0, 13, 5, '#a02a84') + ridge('#3a0e48', 62, 16, 26, 11, 12, 4, '#5a1a68') + ridge('#1a0a2c', 68, 12, 20, 5, 10, 1, '#2e1448');
    s += P('#0a0510', 'M0 50h6v1h4v2h4v3h4v2h6v3h8v3h8v3h8v3h10V87H0z') + pine(8, 50, '#14081e', '#2a1440') + pine(26, 54, '#14081e', '#2a1440');
    s += sp('ninja', 40, 31, { cls: 'px-bob', style: 'animation-duration:2s', shadow: false }) + R(0, 80, W, 7, '#07030c');
    s += batfly(14, 60, 5, 1) + batfly(24, 50, 30, 1) + batfly(18, 44, 44, 1) + torii(130, 70, 18, '#0a0510').replace(/#2a1a24/g, pk);
    return s;
  };
  SN.storm = () => {
    let s = sky(['#0a0612', '#120a1e', '#1c1030', '#2a1844', '#3e2058'], 56);
    s += cloud(2, 44, 90, 10, '#2a1844', '#160c28') + cloud(12, 50, 120, 70, '#1e1034', '#10081e') + cloud(4, 40, 100, 40, '#34204e', '#1a0e2c');
    s += G(R(0, 0, W, H, '#ffd6ec'), 'px-flash') + G(P('#ff8cc6', 'M96 14h3v6h-3zM93 20h3v6h-3zM96 26h3v6h-3zM92 32h3v5h-3zM89 37h3v6h-3z') + P('#fff', 'M97 14h1v6h-1z'), 'px-bolt');
    s += ridge('#1a0e2c', 52, 12, 24, 4, 13, 3, '#2e1c44') + R(0, 56, W, H - 56, '#0c0614') + R(0, 56, W, 1, '#6a1860');
    s += R(94, 46, 40, 14, bk2) + R(94, 46, 40, 1, pk2) + R(90, 44, 48, 2, bk) + R(93, 42, 42, 2, bk) + R(98, 40, 32, 2, bk) + R(104, 38, 20, 2, bk) + R(100, 50, 6, 6, pk, ' class="px-flick"') + R(116, 50, 6, 6, pk2, ' class="px-flick" style="animation-delay:-.7s"');
    for (let y = 66; y < H; y += 4) for (let x = (y % 8 ? 0 : 4); x < W; x += 8) s += R(x, y, 6, 1, '#1a0e2a');
    s += R(0, 60, W, 1, pk, ' opacity=".5"') + sp('ninja', 36, 41, { cls: 'px-bob', style: 'animation-duration:.8s' });
    s += rain(70, 5, '#d86aa8', .7) + rain(40, 9, '#8a3a7a', 1.1);
    return s;
  };
  SN.lake = () => {
    let s = sky(['#07030f', '#10061c', '#1a0a2e', '#2a0e40'], 52) + stars(36, 6, 38) + nmoon(80, 20, 12);
    s += cloud(8, 28, 140, 30, '#34124e', '#1c0a30') + ridge('#150820', 48, 16, 24, 3, 13, 8, '#2a1040') + ridge('#0c0414', 52, 10, 18, 0, 11, 4, '#1c0a2c');
    s += water(52, ['#20093a', '#180630', '#120528', '#0c031e'], 14, '#ff6cb8') + P('#ffd6ec', run(74, 56, 12) + run(70, 59, 20) + run(72, 62, 16) + run(66, 65, 28) + run(70, 68, 20), ' class="px-f1" style="animation-duration:2s" opacity=".5"') + P('#ffd6ec', run(76, 56, 8) + run(72, 59, 16) + run(70, 62, 20) + run(72, 65, 16) + run(66, 68, 28), ' class="px-f2" style="animation-duration:2s" opacity=".5"');
    s += P('#a01a78', disc(20, 76, 5) + disc(130, 80, 5) + disc(44, 82, 4)) + P('#ff8cc6', run(18, 74, 3)) + R(130, 77, 2, 2, '#fff') + R(20, 73, 2, 2, '#fff');
    s += R(60, 62, 44, 4, '#1a0e26') + R(56, 66, 52, 3, '#120a1c') + R(52, 69, 60, 18, '#0a0510') + R(60, 62, 44, 1, pk);
    s += sp('nsit', 73, 47, { cls: 'px-bob', style: 'animation-duration:3.2s', shadow: false }) + sp('ncat', 98, 62, { fps: 1.8 });
    s += toro(130, 66).replace(/#ffd36a/g, pk) + toro(24, 66).replace(/#ffd36a/g, pk) + flies(14, 3, 40, 84).replace(/#ffe27a/g, pk2);
    return s;
  };
  SN.forge = () => {
    let s = R(0, 0, W, H, '#140a18') + R(0, 0, W, 60, '#1c0e22');
    for (let y = 0; y < 60; y += 6) { s += R(0, y, W, 1, '#10081a'); for (let x = (y / 6 % 2) * 8; x < W; x += 16) s += R(x, y, 1, 6, '#10081a'); }
    s += R(0, 60, W, H - 60, '#2a1630') + R(0, 60, W, 2, pk);
    s += R(10, 26, 46, 38, '#3a2244') + R(10, 26, 46, 2, '#5a3a66') + R(18, 34, 30, 26, '#0a0410');
    s += G(P('#a01a78', box(20, 54, 26, 6) + box(22, 50, 22, 4)) + P(pk, box(24, 52, 18, 8) + box(26, 48, 14, 4) + box(29, 45, 8, 3)) + P('#ffd6ec', box(28, 55, 10, 5) + box(30, 51, 6, 4)), 'px-flick', 'animation-duration:.5s');
    s += P(pk, disc(33, 50, 30), ' opacity=".09"') + P(pk, disc(33, 50, 22), ' opacity=".09"');
    s += R(30, 8, 6, 18, '#3a2444') + G(P('#8a7090', disc(33, 6, 3) + disc(36, 2, 2)), 'px-smoke', 'animation-duration:4s');
    s += R(80, 58, 30, 3, '#6a6a80') + R(84, 55, 22, 3, '#8a8aa0') + R(104, 56, 8, 2, '#8a8aa0') + R(88, 61, 14, 8, '#3a3a50') + R(84, 69, 22, 3, '#2a2a40') + R(86, 54, 12, 1, pk);
    s += sp('ninja', 112, 40, { cls: 'px-bob', style: 'animation-duration:.6s' }) + G(R(108, 44, 7, 4, '#8a8aa0') + R(110, 47, 1, 8, '#6a4a60'), 'px-bob', 'animation-duration:.6s;animation-delay:-.3s');
    s += G(P('#ffd6ec', dots([[90, 52], [94, 50], [98, 52], [92, 48], [96, 46]])), 'px-spark', 'animation-duration:1.2s') + G(P(pk, dots([[88, 50], [100, 50], [94, 44]])), 'px-spark', 'animation-duration:1.2s;animation-delay:-.6s');
    s += R(66, 12, 22, 1, '#5a3a66') + sp('star', 68, 14, { shadow: false, fps: 4 }) + sp('star', 79, 14, { shadow: false, fps: 4 }) + R(124, 12, 20, 1, '#5a3a66') + R(128, 13, 1, 14, '#c8c0d8') + R(128, 27, 1, 3, pk) + R(136, 13, 1, 14, '#c8c0d8') + R(136, 27, 1, 3, pk);
    s += R(12, 72, 20, 8, '#3a2244') + R(12, 72, 20, 1, '#5a3a66') + sp('ncat', 144, 76, { fps: 2 });
    return s;
  };
  SN.market = () => {
    let s = nsky() + stars(20, 4, 30) + nmoon(130, 20, 9);
    s += firework(36, 22, pk, 0) + firework(80, 16, '#ffd6ec', 2) + firework(120, 34, '#c06aff', 3.5);
    s += ridge('#1a0a2c', 58, 14, 26, 0, 14, 5, '#2e1448') + R(0, 62, W, H - 62, '#0e0618');
    s += house(6, 66, 18, 14, '#0c0614', '#1e1030', pk) + house(130, 66, 20, 16, '#0c0614', '#1e1030', pk2) + house(100, 66, 14, 11, '#0c0614', '#1e1030', pk);
    s += R(0, 70, W, H - 70, '#1a0e26') + R(0, 70, W, 1, pk);
    for (let x = 0; x < W; x += 12) s += R(x, 74 + (x % 24 ? 3 : 0), 8, 1, '#2a1a3a');
    s += lanternString(0, 40, 80, 38, 7, 6) + lanternString(80, 38, 160, 42, 7, 6) + lanternString(0, 52, 80, 50, 6, 5) + lanternString(80, 50, 160, 52, 6, 5);
    s += stripeAwning(34, 62, 22, pk, bk2) + R(36, 67, 18, 6, '#1a0e26') + P(pk2, dots([[39, 69], [43, 70], [47, 69], [50, 70]]), ' class="px-flick"') + stripeAwning(70, 62, 22, '#c06aff', bk2) + R(72, 67, 18, 6, '#1a0e26');
    s += walk('ninja', 52, 1, 40, 10, .4) + sp('ncat', 124, 77, { fps: 1.6 }) + walk('ncat', 76, -1, 52, 24, .6);
    return s;
  };
  SN.stairs = () => {
    let s = nsky() + stars(22, 7, 34) + nmoon(30, 20, 10) + cloud(8, 28, 130, 20, '#3a1458', '#220a3a');
    s += ridge('#2a0f40', 46, 24, 30, 0, 18, 6, '#40165a') + ridge('#150820', 52, 16, 22, 8, 14, 1, '#2a1040') + R(0, 54, W, H - 54, '#0c0614') + R(0, 52, W, 5, '#ff3d9a', ' opacity=".12"');
    for (let i = 0; i < 28; i++) { const x = 4 + i * 4, y = 84 - i * 2; s += R(x, y, 18, 2, i % 2 ? '#2e1c44' : '#241436') + R(x, y + 2, 18, 1, i % 4 ? '#12081c' : pk); }
    s += R(112, 28, 36, 14, bk2) + R(112, 28, 36, 1, pk2) + R(118, 32, 8, 10, '#0a0510') + R(132, 32, 10, 6, pk, ' class="px-flick"') + R(106, 26, 48, 2, bk) + R(109, 24, 42, 2, bk) + R(114, 22, 32, 2, bk) + R(122, 20, 16, 2, bk) + R(104, 25, 2, 2, bk) + R(154, 25, 2, 2, bk);
    s += torii(100, 34, 18, pk) + toro(50, 62).replace(/#ffd36a/g, pk) + toro(78, 48).replace(/#ffd36a/g, pk);
    s += G(sp('ninja', 0, -18, { fps: .6 }), 'px-climb', 'animation-duration:20s') + falling(18, 4, pk2, 9, 1, 160, 0) + batfly(10, 44, 10, 1);
    return s;
  };
  const MAPN = {
    dashboard: 'roof', today: 'dojo', calendar: 'neon', weekly: 'bridge', daily: 'market', editor: 'dojo', builder: 'forge', kb: 'bamboo',
    projects: 'neon', backlog: 'market', changelog: 'stairs', analytics: 'peak', alerts: 'storm', focus: 'lake', world: 'peak', achievements: 'roof', settings: 'forge', search: 'bamboo'
  };
  const FLIPN = { editor: 1, projects: 1, backlog: 1, world: 1, achievements: 1, settings: 1, search: 1 };

  const MAP = {
    dashboard: 'village', today: 'dawn', calendar: 'seasons', weekly: 'bridge', daily: 'festival', editor: 'study', builder: 'forge',
    kb: 'bamboo', projects: 'harbor', backlog: 'market', changelog: 'stairs', analytics: 'sunset', alerts: 'storm', focus: 'moonlake', world: 'voyage',
    achievements: 'festival', settings: 'study', search: 'bamboo'
  };

  window.wanoScene = function (page) {
    const skinName = document.documentElement.dataset.skin;
    const id = 'pxv' + (++uid);
    if (skinName === 'ninja') {
      const nk = MAPN[page] || 'roof';
      let ni = SN[nk]();
      ni = ni.replace(/#d9382e/g, '#ff3d9a').replace(/#f08a3c/g, '#c06aff').replace(/#ffd36a/g, '#ff8cc6').replace(/#2f6a3a/g, '#7a0f5a').replace(/#e0ae3c/g, '#ff5cae').replace(/#ffe27a/g, '#ff8cc6');
      if (FLIPN[page]) ni = G(ni, '', '', 'translate(' + W + ' 0) scale(-1 1)');
      ni += vignette(id);
      return '<div class="quest-world world-illustration wano-scene px-scene px-ninja" data-scene="n-' + nk + '" aria-hidden="true"><svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">' + ni + '</svg></div>';
    }
    const key = MAP[page] || 'village';
    const crimson = skinName === 'crimson';
    let inner = SC[key]();
    if (crimson) inner += R(0, 0, W, H, '#9a1024', ' opacity=".42" style="mix-blend-mode:multiply"') + R(0, 0, W, H, '#14040a', ' opacity=".22"');
    inner += vignette(id);
    return '<div class="quest-world world-illustration wano-scene px-scene" data-scene="' + key + '" aria-hidden="true"><svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">' + inner + '</svg></div>';
  };
  window.pixelScenes = Object.keys(SC);
})();
