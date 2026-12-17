/* Fluid Studio: mỗi tab một bố cục "chất lỏng" riêng, đường cong mềm, bảng màu rượu vang - hồng anh đào. */
(function () {
  'use strict';
  const prev = window.wanoScene;
  const W = 480, H = 260;
  const C = { bg: '#201920', wine: '#422839', card: '#352330', rose: '#A45A7A', muted: '#DCA4B9', sakura: '#F5B8CE', sec: '#E4C4D4', pri: '#FFF1F6' };
  let uid = 0;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f = n => Math.round(n * 10) / 10;

  /* đường cong kín mượt qua các điểm (Catmull-Rom -> Bezier) */
  function closed(pts) {
    const n = pts.length; let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }
  function blob(cx, cy, r, seed, n, irr) {
    const rd = rng(seed); n = n || 8; irr = irr == null ? .28 : irr; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, rr = r * (1 - irr / 2 + rd() * irr); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return closed(pts);
  }
  /* sóng tuần hoàn (lặp mỗi 480 để trượt không đứt) */
  function wave(y, amp, k, phase, k2, amp2) {
    let d = 'M0 ' + H + 'L0 ' + f(y);
    for (let x = 0; x <= W * 2; x += 6) {
      const t = x / W * 6.2832;
      d += 'L' + x + ' ' + f(y + Math.sin(t * k + phase) * amp + Math.sin(t * (k2 || 2) + phase * 1.7) * (amp2 || 0));
    }
    return d + 'L' + W * 2 + ' ' + H + 'Z';
  }
  function hills(y, amp, seed, points) {
    const rd = rng(seed); const n = points || 7; const pts = [];
    for (let i = 0; i <= n; i++) pts.push([i / n * (W + 80) - 40, y + (rd() - .5) * amp * 2]);
    let d = 'M-40 ' + H + 'L' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'L' + (W + 40) + ' ' + H + 'Z';
  }
  const P = (d, fill, op, cls, style, ex) => '<path d="' + d + '" fill="' + fill + '"' + (op != null ? ' fill-opacity="' + op + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + (ex || '') + '/>';
  const E = (cx, cy, rx, ry, fill, op, cls, style) => '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (op != null ? ' fill-opacity="' + op + '"' : '') + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '/>';
  const Gp = (inner, cls, style) => '<g' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '>' + inner + '</g>';
  const del = (r, a, b) => 'animation-delay:-' + f(a + r() * (b - a)) + 's';

  function petals(n, seed, x0, x1, sizeMin, sizeMax, dur) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), sz = sizeMin + r() * (sizeMax - sizeMin), rot = Math.floor(r() * 360);
      const d = 'M0 0C' + f(sz * .9) + ' ' + f(-sz * .7) + ' ' + f(sz * 1.6) + ' ' + f(sz * .2) + ' ' + f(sz * .9) + ' ' + f(sz * 1.2) + 'C' + f(sz * .4) + ' ' + f(sz * 1.5) + ' ' + f(-sz * .2) + ' ' + f(sz * .7) + ' 0 0Z';
      s += '<g transform="translate(' + f(x) + ' -20)"><g class="fl-petal" style="animation-duration:' + f(dur * (.8 + r() * .5)) + 's;' + del(r, 0, dur) + '"><path d="' + d + '" fill="' + (i % 3 ? C.sakura : C.muted) + '" fill-opacity="' + f(.5 + r() * .4) + '" transform="rotate(' + rot + ')"/></g></g>';
    }
    return s;
  }
  function sparkles(n, seed, y0, y1) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += '<circle cx="' + Math.floor(r() * W) + '" cy="' + Math.floor(y0 + r() * (y1 - y0)) + '" r="' + f(.6 + r() * 1.1) + '" fill="' + C.pri + '" class="fl-tw" style="' + del(r, 0, 5) + '"/>';
    return s;
  }
  const orbGlow = (cx, cy, r, id) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 3.2) + '" fill="url(#' + id + 'g)" class="fl-pulse" style="transform-origin:' + cx + 'px ' + cy + 'px"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + 'o)"/>';

  const T = {};
  T.mountains = (id, r, s0) => {
    let s = orbGlow(350 + (s0 % 3) * 20, 84, 34, id) + sparkles(20, s0, 0, 100);
    s += P(hills(150, 22, s0 + 1, 6), C.rose, .55, 'fl-float', 'animation-duration:18s') + P(hills(176, 20, s0 + 2, 7), '#6a3a56', .8, 'fl-float', 'animation-duration:22s;animation-delay:-4s') + P(hills(204, 16, s0 + 3, 6), C.wine, 1) + P(hills(232, 12, s0 + 4, 5), C.card, 1);
    s += '<rect x="0" y="150" width="' + W + '" height="60" fill="url(#' + id + 'm)"/>' + petals(10, s0, 40, 460, 3, 5, 18);
    return s;
  };
  T.dunes = (id, r, s0) => {
    let s = '<ellipse cx="240" cy="190" rx="300" ry="120" fill="url(#' + id + 'g)" class="fl-pulse" style="transform-origin:240px 190px"/>' + orbGlow(250 + (s0 % 4) * 20, 150, 26, id);
    const cols = [[C.sakura, .35], [C.muted, .5], [C.rose, .7], ['#6a3a56', .85], [C.wine, 1]];
    cols.forEach((c, i) => { s += Gp(P(wave(138 + i * 22, 9 + i * 2, 1, s0 + i, 2, 4), c[0], c[1]), 'fl-drift', 'animation-duration:' + (60 - i * 8) + 's;' + (i % 2 ? 'animation-direction:reverse' : '')); });
    return s + sparkles(14, s0, 0, 80);
  };
  T.rings = (id, r, s0) => {
    const cx = 330 + (s0 % 3) * 16, cy = 130; let s = '<g filter="url(#' + id + 'b)">' + P(blob(cx, cy, 110, s0, 9, .3), 'url(#' + id + 'a)', .45, 'fl-float', 'animation-duration:16s') + '</g>';
    for (let i = 0; i < 9; i++) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (22 + i * 20) + '" fill="none" stroke="' + (i % 2 ? C.muted : C.sakura) + '" stroke-opacity="' + f(.62 - i * .055) + '" stroke-width="' + (i % 3 ? 1 : 2) + '" class="fl-pulse" style="transform-origin:' + cx + 'px ' + cy + 'px;animation-delay:-' + f(i * .5) + 's"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + C.pri + '"/><circle cx="' + cx + '" cy="' + cy + '" r="18" fill="' + C.sakura + '" fill-opacity=".25" class="fl-pulse" style="transform-origin:' + cx + 'px ' + cy + 'px"/>';
    return s + sparkles(16, s0, 0, H);
  };
  T.ribbons = (id, r, s0) => {
    const rd = rng(s0); let s = '';
    for (let i = 0; i < 6; i++) {
      const y = 40 + i * 34, a = 50 + rd() * 40;
      const d = 'M-20 ' + f(y + rd() * 40) + 'C' + f(110 + rd() * 40) + ' ' + f(y - a) + ' ' + f(230 + rd() * 40) + ' ' + f(y + a) + ' ' + f(340 + rd() * 40) + ' ' + f(y - a * .4) + 'S' + f(440) + ' ' + f(y + a * .6) + ' 500 ' + f(y - 10);
      s += Gp('<path d="' + d + '" fill="none" stroke="url(#' + id + 'a)" stroke-width="' + (8 + (i % 3) * 8) + '" stroke-linecap="round" stroke-opacity="' + f(.28 + (i % 3) * .14) + '"/>', 'fl-float', 'animation-duration:' + (12 + i * 3) + 's;animation-delay:-' + i * 2 + 's');
      s += '<path d="' + d + '" fill="none" stroke="' + C.pri + '" stroke-opacity=".5" stroke-width="1" stroke-dasharray="4 14" class="fl-dash" style="animation-duration:' + (10 + i * 2) + 's"/>';
    }
    return s + sparkles(14, s0, 0, H);
  };
  function waveTop(y, amp, k, phase, k2, amp2) {
    let d = 'M0 0L0 ' + f(y);
    for (let x = 0; x <= W * 2; x += 6) { const t = x / W * 6.2832; d += 'L' + x + ' ' + f(y + Math.sin(t * k + phase) * amp + Math.sin(t * (k2 || 2) + phase * 1.7) * (amp2 || 0)); }
    return d + 'L' + W * 2 + ' 0Z';
  }
  T.petals = (id, r, s0) => {
    let s = '<circle cx="360" cy="110" r="96" fill="url(#' + id + 'g)" class="fl-pulse" style="transform-origin:360px 110px"/><circle cx="360" cy="110" r="62" fill="url(#' + id + 'a)" fill-opacity=".85"/>';
    s += '<circle cx="360" cy="110" r="82" fill="none" stroke="' + C.sakura + '" stroke-opacity=".45"/><circle cx="360" cy="110" r="104" fill="none" stroke="' + C.muted + '" stroke-opacity=".25"/>';
    s += P(wave(196, 8, 1, 1, 3, 2), C.rose, .35, 'fl-drift', 'animation-duration:60s') + P(wave(214, 7, 2, 3, 1, 3), '#6a3a56', .8, 'fl-drift', 'animation-duration:44s;animation-direction:reverse') + P(wave(236, 5, 1, 5, 3, 2), C.wine, 1, 'fl-drift', 'animation-duration:36s');
    return s + petals(26, s0, 0, W, 4, 9, 16) + sparkles(12, s0, 0, 120);
  };
  T.aurora = (id, r, s0) => {
    let s = sparkles(26, s0, 0, 120) + orbGlow(110, 70, 16, id);
    const cur = [[C.rose, 90, 0], [C.sakura, 60, 2], [C.muted, 40, 4]];
    cur.forEach((c, i) => { s += Gp(P(waveTop(c[1] + 40, 26 - i * 5, 1, s0 + c[2], 2, 8), 'url(#' + id + 'c' + i + ')', c[0] === C.rose ? .55 : .4), 'fl-drift', 'animation-duration:' + (70 - i * 14) + 's;' + (i % 2 ? 'animation-direction:reverse' : '')); });
    return s + P(hills(218, 10, s0, 6), C.wine, .95) + P(hills(238, 8, s0 + 1, 6), C.card, 1);
  };
  T.bloom = (id, r, s0) => {
    const cx = 340, cy = 130; let s = '<circle cx="' + cx + '" cy="' + cy + '" r="130" fill="url(#' + id + 'g)"/>';
    for (let ring = 0; ring < 3; ring++) {
      let g = ''; const n = 10 - ring * 2, len = 100 - ring * 26, wd = 26 - ring * 5;
      for (let i = 0; i < n; i++) g += '<ellipse cx="' + cx + '" cy="' + (cy - len / 2) + '" rx="' + wd + '" ry="' + len / 2 + '" fill="' + [C.rose, C.muted, C.sakura][ring] + '" fill-opacity="' + [.4, .5, .6][ring] + '" transform="rotate(' + f(i * 360 / n + ring * 12) + ' ' + cx + ' ' + cy + ')"/>';
      s += Gp(g, ring % 2 ? 'fl-spinr' : 'fl-spin', 'transform-origin:' + cx + 'px ' + cy + 'px;animation-duration:' + (80 - ring * 15) + 's');
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="' + C.pri + '"/>' + petals(8, s0, 0, W, 3, 6, 20);
    return s + sparkles(16, s0, 0, H);
  };
  T.contours = (id, r, s0) => {
    let s = '';
    [[330, 120, s0], [120, 180, s0 + 9]].forEach((c, k) => { for (let i = 1; i <= 11; i++) s += '<path d="' + blob(c[0], c[1], 14 + i * 14, c[2], 9, .22) + '" fill="none" stroke="' + (i % 3 ? C.muted : C.sakura) + '" stroke-opacity="' + f(.6 - i * .045) + '" stroke-width="' + (i % 4 ? 1 : 1.8) + '" class="fl-float" style="animation-duration:' + (14 + i) + 's;animation-delay:-' + (i * 1.3 + k * 4) + 's"/>'; });
    s += '<circle cx="330" cy="120" r="5" fill="' + C.pri + '"/><circle cx="120" cy="180" r="4" fill="' + C.sakura + '"/>';
    return s + sparkles(12, s0, 0, H);
  };
  T.orbs = (id, r, s0) => {
    const rd = rng(s0); let s = '<g filter="url(#' + id + 'b)">' + P(blob(240, 130, 150, s0, 8, .35), 'url(#' + id + 'a)', .35, 'fl-float', 'animation-duration:20s') + '</g>';
    const sizes = [46, 30, 22, 38, 16, 26, 12];
    sizes.forEach((sz, i) => {
      const cx = 70 + rd() * 340, cy = 50 + rd() * 150;
      s += Gp('<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + sz + '" fill="url(#' + id + 's)" fill-opacity="' + f(.5 + rd() * .4) + '"/><ellipse cx="' + f(cx - sz * .35) + '" cy="' + f(cy - sz * .4) + '" rx="' + f(sz * .3) + '" ry="' + f(sz * .18) + '" fill="#fff" fill-opacity=".45" transform="rotate(-30 ' + f(cx - sz * .35) + ' ' + f(cy - sz * .4) + ')"/>', 'fl-float', 'animation-duration:' + (9 + i * 2) + 's;animation-delay:-' + i * 2 + 's');
    });
    return s + P(wave(238, 6, 1, 2, 2, 3), C.wine, .9, 'fl-drift', 'animation-duration:44s') + sparkles(14, s0, 0, H);
  };
  T.tide = (id, r, s0) => {
    let s = orbGlow(120, 80, 24, id) + sparkles(16, s0, 0, 90); const cols = [[C.sakura, .3], [C.muted, .4], [C.rose, .6], ['#6a3a56', .8], [C.wine, .95], [C.card, 1]];
    cols.forEach((c, i) => { s += Gp(P(wave(120 + i * 22, 8 + i * 2, 2 - (i % 2 ? 1 : 0), s0 + i * 1.3, 3, 3), c[0], c[1]), 'fl-drift', 'animation-duration:' + (46 - i * 5) + 's;' + (i % 2 ? 'animation-direction:reverse' : '')); });
    const rd = rng(s0); for (let i = 0; i < 9; i++) s += '<circle cx="' + Math.floor(rd() * W) + '" cy="250" r="' + f(2 + rd() * 4) + '" fill="none" stroke="' + C.sakura + '" stroke-opacity=".6" class="fl-bubble" style="animation-duration:' + f(7 + rd() * 6) + 's;' + del(rd, 0, 10) + '"/>';
    return s;
  };
  T.bars = (id, r, s0) => {
    const rd = rng(s0); let s = '';
    for (let y = 60; y < H; y += 40) s += '<line x1="30" y1="' + y + '" x2="450" y2="' + y + '" stroke="' + C.muted + '" stroke-opacity=".14"/>';
    const hs = []; for (let i = 0; i < 10; i++) { const h = 50 + rd() * 120; hs.push(h); s += '<rect x="' + (46 + i * 40) + '" y="' + f(236 - h) + '" width="24" height="' + f(h) + '" rx="12" fill="url(#' + id + 'a)" fill-opacity="' + f(.55 + (i % 3) * .15) + '" class="fl-rise" style="animation-duration:' + f(5 + rd() * 4) + 's;' + del(rd, 0, 6) + '"/>'; }
    let d = '', pts = hs.map((h, i) => [58 + i * 40, 230 - h - 14]);
    d = 'M' + pts[0][0] + ' ' + f(pts[0][1]); for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + p2[0] + ' ' + f(p2[1]); }
    s += '<path d="' + d + '" fill="none" stroke="' + C.pri + '" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 8" class="fl-dash" style="animation-duration:14s"/>';
    pts.forEach((p, i) => { s += '<circle cx="' + p[0] + '" cy="' + f(p[1]) + '" r="4" fill="' + C.pri + '" class="fl-pulse" style="transform-origin:' + p[0] + 'px ' + f(p[1]) + 'px;animation-delay:-' + f(i * .4) + 's"/>'; });
    return s + sparkles(10, s0, 0, 60);
  };
  const MAP = {
    dashboard: ['mountains', 3], today: ['dunes', 5], calendar: ['rings', 2], weekly: ['ribbons', 7], daily: ['petals', 4], editor: ['aurora', 6], builder: ['bloom', 1],
    kb: ['contours', 8], projects: ['orbs', 9], backlog: ['tide', 3], changelog: ['dunes', 11], analytics: ['bars', 5], alerts: ['aurora', 14], focus: ['rings', 12],
    world: ['contours', 15], achievements: ['bloom', 4], settings: ['orbs', 2], search: ['ribbons', 3]
  };

  function scene(page) {
    const m = MAP[page] || ['mountains', 3], id = 'fl' + (++uid);
    const defs = '<defs>' +
      '<linearGradient id="' + id + 'bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#352330"/><stop offset=".55" stop-color="#2a1d28"/><stop offset="1" stop-color="#201920"/></linearGradient>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.rose + '"/><stop offset="1" stop-color="' + C.sakura + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + C.sakura + '" stop-opacity=".5"/><stop offset="1" stop-color="' + C.sakura + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'o" cx=".4" cy=".35"><stop offset="0" stop-color="' + C.pri + '"/><stop offset="1" stop-color="' + C.sakura + '"/></radialGradient>' +
      '<radialGradient id="' + id + 's" cx=".35" cy=".3"><stop offset="0" stop-color="' + C.pri + '"/><stop offset=".5" stop-color="' + C.sakura + '"/><stop offset="1" stop-color="' + C.rose + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.sakura + '" stop-opacity="0"/><stop offset="1" stop-color="' + C.sakura + '" stop-opacity=".18"/></linearGradient>' +
      '<radialGradient id="' + id + 'v" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#150f13" stop-opacity=".45"/></radialGradient>' +
      '<linearGradient id="' + id + 'c0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.rose + '"/><stop offset="1" stop-color="' + C.rose + '" stop-opacity="0"/></linearGradient><linearGradient id="' + id + 'c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.sakura + '"/><stop offset="1" stop-color="' + C.sakura + '" stop-opacity="0"/></linearGradient><linearGradient id="' + id + 'c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.muted + '"/><stop offset="1" stop-color="' + C.muted + '" stop-opacity="0"/></linearGradient>' +
      '<filter id="' + id + 'b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter></defs>';
    const body = '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'bg)"/>' + T[m[0]](id, rng(m[1]), m[1]) + '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'v)"/>';
    return '<div class="quest-world world-illustration wano-scene fluid-scene" data-scene="' + m[0] + '" aria-hidden="true"><svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' + defs + body + '</svg></div>';
  }

  window.wanoScene = function (page) {
    if (document.documentElement.dataset.skin === 'fluid') return scene(page);
    return prev ? prev(page) : '';
  };
})();
