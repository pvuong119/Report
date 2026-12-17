/* FLOW · Tranh phong cảnh Nhật Bản kiểu Wano (cảnh và nhân vật tự vẽ, không dùng tác phẩm có sẵn).
   window.wanoScene(page) trả về khung .quest-world mà app đang dùng. Ba chế độ: ban ngày, hoàng hôn, ban đêm. */
(function () {
  'use strict';
  let serial = 0;
  const C = { red: '#d9382e', red2: '#a81d26', gold: '#e0ae3c', gold2: '#ffd978', wood: '#5a3226', sak: '#f8c4d2', sak2: '#ee95b3' };

  // [trên, giữa, dưới, chế độ] chế độ: 0 hoàng hôn, 1 đêm, 2 ngày
  const DAY = ['#2a74d6', '#62b0ee', '#d3effb', 2];
  const PAL = {
    dashboard: DAY, today: DAY, calendar: DAY, weekly: DAY, kb: DAY, projects: DAY, backlog: DAY, changelog: DAY, builder: DAY,
    analytics: ['#1f2f6b', '#7a5aa6', '#f6b27a', 0], alerts: ['#2a2058', '#b4506e', '#ffb067', 0],
    daily: ['#0a1038', '#1f2c78', '#5a62b4', 1], editor: ['#0a1038', '#25317e', '#6a62b0', 1], focus: ['#080d30', '#1a2570', '#4f5cae', 1]
  };
  const TINT = {
    2: { far: '#a8c3ec', far2: '#8fb0e0', rock: '#7e9d8a', rock2: '#6a8a7a', grass: '#56b867', grass2: '#3f9d56', ground: '#3d9a58', roof: '#33407f', roof2: '#7a2a3a', wall: '#fbf1d8', stone: '#b9b4a8', haze: '#ffffff', w1: '#3bb6d8', w2: '#1c6f9e', win: '#ffd36a' },
    0: { far: '#8a6aa8', far2: '#6a4f97', rock: '#5a4a80', rock2: '#46386a', grass: '#5f5a90', grass2: '#4a4580', ground: '#33306c', roof: '#2c3068', roof2: '#8a3048', wall: '#f6dcc0', stone: '#8d86a2', haze: '#ffc090', w1: '#3a8cb4', w2: '#1a4f7e', win: '#ffd36a' },
    1: { far: '#222c7c', far2: '#1a2368', rock: '#1b2462', rock2: '#141b54', grass: '#2d3c88', grass2: '#222e74', ground: '#10184c', roof: '#232c72', roof2: '#4a2e68', wall: '#cfc8ea', stone: '#5a5e94', haze: '#7478d6', w1: '#1b2c7a', w2: '#0a1342', win: '#ffd36a' }
  };

  const lanternString = (x1, y1, x2, y2, n, sag) => {
    let s = '<path d="M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2) + ' ' + (Math.max(y1, y2) + sag) + ' ' + x2 + ' ' + y2 + '" stroke="#2a1a24" stroke-width=".8" fill="none" opacity=".8"/>';
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), x = x1 + (x2 - x1) * t, y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * (Math.max(y1, y2) + sag) + t * t * y2;
      s += '<g transform="translate(' + x.toFixed(1) + ' ' + (y + 1).toFixed(1) + ')"><g class="w-sway" style="animation-delay:-' + (i * .6).toFixed(1) + 's"><ellipse cy="4" rx="2.8" ry="4" fill="' + C.red + '"/><path d="M-2 2.5h4M-2.2 5.6h4.4" stroke="' + C.gold + '" stroke-width=".7"/></g></g>';
    }
    return s;
  };

  const house = (x, y, w, h, roof, T) =>
    '<g transform="translate(' + x + ' ' + y + ')"><rect y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="' + T.wall + '"/>' +
    '<rect y="' + (-h) + '" width="' + w + '" height="2" fill="' + C.wood + '" opacity=".7"/>' +
    '<path d="M-3 ' + (-h + 1) + ' Q' + (w / 2) + ' ' + (-h - 9) + ' ' + (w + 3) + ' ' + (-h + 1) + ' L' + (w + 1) + ' ' + (-h + 4) + ' Q' + (w / 2) + ' ' + (-h - 4) + ' -1 ' + (-h + 4) + 'Z" fill="' + roof + '"/>' +
    '<rect class="w-win" x="' + (w * .2) + '" y="' + (-h * .62) + '" width="' + Math.max(3, w * .2) + '" height="' + (h * .34) + '" fill="' + T.win + '"/>' +
    '<rect class="w-win" style="animation-delay:-1.3s" x="' + (w * .62) + '" y="' + (-h * .62) + '" width="' + Math.max(3, w * .2) + '" height="' + (h * .34) + '" fill="' + T.win + '"/></g>';

  const tiers = (cx, base, widths, th, roof, T, shachi, SH) => {
    let s = '', y = base;
    widths.forEach((w, i) => {
      s += '<rect x="' + (cx - w / 2) + '" y="' + (y - th) + '" width="' + w + '" height="' + th + '" fill="' + T.wall + '"/>' +
        '<rect x="' + (cx - w / 2) + '" y="' + (y - th) + '" width="' + w + '" height="' + th + '" fill="url(#' + SH + ')" opacity=".5"/>' +
        '<rect x="' + (cx - w / 2) + '" y="' + (y - th) + '" width="' + w + '" height="1.8" fill="' + C.wood + '" opacity=".75"/>' +
        '<rect class="w-win" style="animation-delay:-' + (i * .7) + 's" x="' + (cx - 4) + '" y="' + (y - th + 5) + '" width="8" height="' + (th - 9) + '" fill="' + T.win + '" opacity=".95"/>' +
        '<path d="M' + (cx - w / 2 - 12) + ' ' + (y - th + 2) + ' Q' + cx + ' ' + (y - th - 14) + ' ' + (cx + w / 2 + 12) + ' ' + (y - th + 2) + ' L' + (cx + w / 2 + 6) + ' ' + (y - th + 6) + ' Q' + cx + ' ' + (y - th - 7) + ' ' + (cx - w / 2 - 6) + ' ' + (y - th + 6) + 'Z" fill="' + roof + '"/>' +
        '<path d="M' + (cx - w / 2 - 8) + ' ' + (y - th + 1) + ' Q' + cx + ' ' + (y - th - 11) + ' ' + (cx + w / 2 + 8) + ' ' + (y - th + 1) + '" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/>' +
        '<path d="M' + (cx - w / 2 - 12) + ' ' + (y - th + 2) + 'q-3-3-5-1M' + (cx + w / 2 + 12) + ' ' + (y - th + 2) + 'q3-3 5-1" stroke="' + C.gold + '" stroke-width="1.5" fill="none"/>';
      y -= th + 3;
    });
    if (shachi) s += '<g fill="' + C.gold + '"><path d="M' + (cx - 15) + ' ' + (y + 3) + 'q-6-9-1-14q3 6 5 10zM' + (cx + 15) + ' ' + (y + 3) + 'q6-9 1-14q-3 6-5 10z"/><path d="M' + cx + ' ' + (y + 3) + 'v-12l-3 4 3-9 3 9z"/></g>';
    return s;
  };

  // trụ đá xanh có thác nước
  const rock = (x, base, w, h, T, sak, fall, RK) => {
    const l = x - w / 2, r = x + w / 2;
    let s = '<path d="M' + l + ' ' + base + ' C' + (l - 3) + ' ' + (base - h * .4) + ' ' + (l + w * .08) + ' ' + (base - h * .75) + ' ' + (x - w * .26) + ' ' + (base - h) +
      ' Q' + x + ' ' + (base - h - 9) + ' ' + (x + w * .26) + ' ' + (base - h) + ' C' + (r - w * .06) + ' ' + (base - h * .7) + ' ' + (r + 3) + ' ' + (base - h * .35) + ' ' + r + ' ' + base + 'Z" fill="url(#' + RK + ')"/>';
    s += '<path d="M' + (x - w * .3) + ' ' + (base - h * .9) + 'V' + (base - h * .2) + 'M' + (x + w * .05) + ' ' + (base - h * .95) + 'V' + (base - h * .3) + 'M' + (x + w * .32) + ' ' + (base - h * .8) + 'V' + (base - h * .12) + '" stroke="' + T.rock2 + '" stroke-width="1.3" opacity=".6"/>';
    s += '<path d="M' + (x - w * .32) + ' ' + (base - h * .9) + ' Q' + (x - w * .28) + ' ' + (base - h * 1.02) + ' ' + x + ' ' + (base - h - 9) + ' Q' + (x + w * .3) + ' ' + (base - h * 1.02) + ' ' + (x + w * .34) + ' ' + (base - h * .88) + ' Q' + (x + w * .2) + ' ' + (base - h * .8) + ' ' + (x + w * .1) + ' ' + (base - h * .86) + ' Q' + (x - w * .05) + ' ' + (base - h * .76) + ' ' + (x - w * .18) + ' ' + (base - h * .84) + ' Q' + (x - w * .28) + ' ' + (base - h * .8) + ' ' + (x - w * .32) + ' ' + (base - h * .9) + 'Z" fill="' + T.grass + '"/>';
    if (fall) s += '<path class="w-fall-water" d="M' + (x + w * .12) + ' ' + (base - h * .78) + 'V' + (base - 2) + '" stroke="#fff" stroke-width="' + Math.max(2.5, w * .09) + '" opacity=".85" stroke-dasharray="7 4"/><ellipse cx="' + (x + w * .12) + '" cy="' + (base - 1) + '" rx="' + (w * .22) + '" ry="3" fill="#fff" opacity=".6"/>';
    if (sak) s += '<g><circle cx="' + x + '" cy="' + (base - h - 11) + '" r="9" fill="' + C.sak2 + '"/><circle cx="' + (x - 8) + '" cy="' + (base - h - 7) + '" r="7" fill="' + C.sak + '"/><circle cx="' + (x + 8) + '" cy="' + (base - h - 7) + '" r="7" fill="' + C.sak + '"/><circle cx="' + (x + 2) + '" cy="' + (base - h - 16) + '" r="5" fill="#fde0ea"/></g>';
    return s;
  };

  const cumulus = (x, y, s, d, o, shade) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + o + '"><g class="w-cloud" style="animation-delay:-' + d + 's">' +
    '<g fill="' + shade + '"><circle cx="8" cy="18" r="14"/><circle cx="30" cy="12" r="19"/><circle cx="56" cy="16" r="16"/><circle cx="76" cy="22" r="11"/><rect x="2" y="18" width="80" height="14" rx="7"/></g>' +
    '<g fill="#fff"><circle cx="8" cy="13" r="13"/><circle cx="30" cy="7" r="18"/><circle cx="56" cy="11" r="15"/><circle cx="76" cy="17" r="10"/><rect x="0" y="13" width="82" height="12" rx="6"/></g></g></g>';

  const sakuraBush = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="0" cy="-6" r="8" fill="' + C.sak2 + '"/><circle cx="-8" cy="-3" r="6.5" fill="' + C.sak + '"/><circle cx="8" cy="-3" r="6.5" fill="' + C.sak + '"/><circle cx="1" cy="-12" r="5" fill="#fde0ea"/></g>';

  const pine = (x, y, s, T) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0Q-6 -22 4 -40Q10 -52 0 -62" stroke="#4a2a1c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<g fill="' + T.grass2 + '"><ellipse cx="-14" cy="-52" rx="20" ry="7"/><ellipse cx="12" cy="-60" rx="22" ry="8"/><ellipse cx="0" cy="-72" rx="16" ry="6"/></g>' +
    '<g fill="' + T.grass + '"><ellipse cx="-15" cy="-55" rx="15" ry="4"/><ellipse cx="12" cy="-63" rx="17" ry="4.5"/><ellipse cx="0" cy="-75" rx="11" ry="3.5"/></g></g>';

  const torii = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-26 0V-52M26 0V-52" stroke="' + C.red + '" stroke-width="6"/>' +
    '<path d="M-36 -57Q0 -46 36 -57L33 -50Q0 -41 -33 -50Z" fill="' + C.red2 + '"/><path d="M-38 -60Q0 -49 38 -60" stroke="#1b1747" stroke-width="3" fill="none"/>' +
    '<rect x="-30" y="-42" width="60" height="5" fill="' + C.red + '"/><rect x="-3" y="-50" width="6" height="8" fill="' + C.gold + '"/></g>';

  const samurai = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="w-breathe">' +
    '<path d="M-9 -40 L-13 0 H13 L9 -40Z" fill="#1d2150"/><path d="M-9 -40 L-4 -26 L0 -40 L4 -26 L9 -40" fill="' + C.red + '"/>' +
    '<path d="M-12 -20H12" stroke="' + C.red2 + '" stroke-width="3"/>' +
    '<circle cy="-46" r="6" fill="#f2c6a0"/><path d="M-19 -49 L0 -68 L19 -49Z" fill="#d9a441" stroke="#8c5a1e" stroke-width="1"/>' +
    '<path d="M9 -26 L30 -6" stroke="#1a1018" stroke-width="3" stroke-linecap="round"/><path d="M28 -8l4 4" stroke="' + C.gold + '" stroke-width="3"/>' +
    '<g class="w-scarf"><path d="M-6 -39 Q-26 -34 -34 -44 Q-26 -28 -6 -33Z" fill="' + C.red + '"/></g></g></g>';

  const crane = (x, y, s, d) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="w-bird" style="animation-delay:-' + d + 's"><path d="M-9 0Q-4 -6 0 0Q4 -6 9 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>';

  window.wanoScene = function (page) {
    const k = ++serial, id = 'wn' + k + '-';
    const pal = PAL[page] || DAY, mode = pal[3], T = TINT[mode], night = mode === 1, day = mode === 2;
    const sunCol = night ? '#fff3cf' : (day ? '#fffbe0' : '#ffd66b');
    const SH = id + 'sh', RK = id + 'rk';

    const defs = '<defs>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset=".55" stop-color="' + pal[1] + '"/><stop offset="1" stop-color="' + pal[2] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop stop-color="' + sunCol + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + sunCol + '" stop-opacity=".35"/><stop offset="1" stop-color="' + sunCol + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + SH + '" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a40" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="' + RK + '" x1="0" y1="0" x2="1" y2="0"><stop stop-color="' + T.rock + '"/><stop offset="1" stop-color="' + T.rock2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'mi" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + T.haze + '" stop-opacity="0"/><stop offset="1" stop-color="' + T.haze + '" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.w1 + '"/><stop offset="1" stop-color="' + T.w2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'st" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + T.stone + '"/><stop offset="1" stop-color="' + T.rock2 + '"/></linearGradient>' +
      '<pattern id="' + id + 'p" width="22" height="11" patternUnits="userSpaceOnUse"><path d="M0 11a11 11 0 0 1 22 0M5.5 11a5.5 5.5 0 0 1 11 0" fill="none" stroke="' + C.gold2 + '" stroke-width="1" opacity=".5"/></pattern>' +
      '<radialGradient id="' + id + 'v" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#101a44" stop-opacity="0"/><stop offset="1" stop-color="#101a44" stop-opacity=".34"/></radialGradient>' +
      '<clipPath id="' + id + 'c"><rect width="480" height="260" rx="20"/></clipPath></defs>';

    let a = '<g clip-path="url(#' + id + 'c)"><rect width="480" height="260" fill="url(#' + id + 's)"/>';

    // trời
    if (night) a += '<g fill="#fff6d8">' + Array.from({ length: 30 }, (_, i) => '<circle class="w-twinkle" style="animation-delay:-' + (i * .37).toFixed(2) + 's" cx="' + ((i * 67) % 470 + 6) + '" cy="' + ((i * 41) % 110 + 6) + '" r="' + (.7 + i % 3 * .45) + '"/>').join('') + '</g>';
    if (day) {
      a += '<circle class="w-sun" cx="74" cy="30" r="96" fill="url(#' + id + 'g)"/><circle cx="74" cy="30" r="14" fill="#fffbe6"/>';
      a += '<g class="w-shaft"><path d="M96 0H128L196 214H114Z" fill="url(#' + id + 'l)"/><path d="M146 0H160L238 214H186Z" fill="url(#' + id + 'l)" opacity=".7"/><path d="M180 0H188L268 214H236Z" fill="url(#' + id + 'l)" opacity=".45"/></g>';
      a += cumulus(250, 12, 1.55, 0, .98, '#c4dcf4') + cumulus(6, 52, 1.15, 11, .96, '#c4dcf4') + cumulus(388, 50, 1.3, 20, .97, '#c4dcf4') + cumulus(162, 92, .85, 6, .9, '#cfe2f6');
    } else {
      a += '<circle class="w-sun" cx="352" cy="88" r="112" fill="url(#' + id + 'g)"/><circle cx="352" cy="88" r="' + (night ? 32 : 44) + '" fill="' + sunCol + '"/>' + (night ? '<circle cx="363" cy="80" r="28" fill="' + pal[1] + '" opacity=".3"/>' : '');
      a += cumulus(30, 30, 1.0, 0, night ? .25 : .55, night ? '#3b3f9a' : '#e7b0b8') + cumulus(250, 14, 1.1, 14, night ? .22 : .5, night ? '#3b3f9a' : '#e7b0b8');
    }

    // núi xa nhiều lớp + sương
    a += '<path d="M-10 168 L40 118 L84 150 L132 104 L190 150 L240 112 L300 148 L350 108 L410 150 L460 120 L490 140 V210 H-10Z" fill="' + T.far + '" opacity=".8"/>';
    a += '<path d="M-10 186 L60 140 L120 176 L180 132 L250 178 L330 138 L400 176 L490 144 V214 H-10Z" fill="' + T.far2 + '" opacity=".85"/>';
    a += '<rect y="140" width="480" height="70" fill="url(#' + id + 'mi)"/>';
    // trụ đá có thác
    a += rock(36, 206, 54, 108, T, false, true, RK) + rock(104, 206, 36, 70, T, false, false, RK) + rock(448, 206, 58, 98, T, true, true, RK) + rock(398, 206, 34, 64, T, false, false, RK);
    a += '<ellipse cx="60" cy="186" rx="70" ry="7" fill="' + T.haze + '" opacity=".35"/><ellipse cx="430" cy="186" rx="64" ry="6" fill="' + T.haze + '" opacity=".35"/>';
    // đồi
    a += '<path d="M-10 196 Q60 168 140 188 T290 178 T490 170 V232 H-10Z" fill="' + T.ground + '"/>';

    // bệ đá + lâu đài
    a += '<path d="M232 190 L244 168 H380 L392 190Z" fill="url(#' + id + 'st)"/><path d="M244 168H380" stroke="#fff" stroke-opacity=".3" stroke-width="1.5"/>' +
      '<g stroke="' + T.rock2 + '" stroke-width=".8" opacity=".55"><path d="M238 180H386M242 174H382"/></g>';
    a += tiers(312, 168, [92, 70, 50, 32], 19, T.roof, T, true, SH);
    // chùa
    a += tiers(138, 190, [48, 42, 36, 30, 24], 14, C.red2, T, false, SH) + '<path d="M138 98v-12" stroke="' + C.gold + '" stroke-width="2"/><circle cx="138" cy="84" r="2.6" fill="' + C.gold + '"/>';

    // phố: hai hàng nhà
    const roofs = [T.roof, T.roof2, '#2f6a68', T.roof, '#7a4a2a'];
    for (let i = 0; i < 17; i++) a += house(i * 29 + (i * 7) % 11 - 6, 186 + (i % 2) * 3, 16 + (i * 5) % 8, 10 + (i * 3) % 7, roofs[i % 5], T);
    a += sakuraBush(70, 190, 1.1) + sakuraBush(214, 186, 1) + sakuraBush(274, 194, .9) + sakuraBush(366, 192, 1.1);
    a += pine(232, 196, .7, T) + pine(400, 200, .6, T);
    a += lanternString(0, 160, 130, 172, 6, 14) + lanternString(150, 170, 300, 166, 6, 14) + lanternString(330, 170, 480, 158, 7, 15);
    for (let i = 0; i < 22; i++) a += house(i * 22 + (i * 9) % 7 - 8, 206 + (i % 3), 18 + (i * 7) % 9, 14 + (i * 5) % 9, roofs[(i + 2) % 5], T);

    // sông + sóng seigaiha
    a += '<rect y="208" width="480" height="52" fill="url(#' + id + 'w)"/><rect y="208" width="480" height="52" fill="url(#' + id + 'p)"/>';
    a += '<g stroke="' + sunCol + '" stroke-width="2" stroke-linecap="round" opacity=".5">' + [[300, 218, 40], [288, 228, 62], [306, 238, 30], [280, 248, 74]].map(l => '<path class="w-glint" d="M' + l[0] + ' ' + l[1] + 'h' + l[2] + '"/>').join('') + '</g>';
    // cầu vòm đỏ lớn
    a += '<g transform="translate(206 226)"><ellipse cx="0" cy="14" rx="72" ry="5" fill="#1b1747" opacity=".25"/>' +
      '<path d="M-72 8 Q0 -52 72 8" stroke="' + C.red2 + '" stroke-width="9" fill="none"/><path d="M-72 8 Q0 -52 72 8" stroke="' + C.red + '" stroke-width="5" fill="none"/>' +
      '<path d="M-72 4 Q0 -56 72 4" stroke="' + C.gold + '" stroke-width="1.4" fill="none"/>' +
      Array.from({ length: 9 }, (_, i) => { const t = -56 + i * 14, y = 8 - (52 * (1 - (t / 72) * (t / 72))) * .5 - 6; return '<path d="M' + t + ' ' + (y + 6) + 'V' + (y - 8) + '" stroke="' + C.red2 + '" stroke-width="2"/>'; }).join('') +
      '<circle cx="-72" cy="7" r="4" fill="' + C.gold + '"/><circle cx="72" cy="7" r="4" fill="' + C.gold + '"/></g>';
    a += samurai(206, 207, .62);
    a += '<g class="w-boat" transform="translate(330 240)"><path d="M-22 0Q0 10 22 0L16 -7H-16Z" fill="' + C.wood + '"/><path d="M0 -7V-30L16 -9Z" fill="#fff4dc"/><path d="M0 -30v-4" stroke="' + C.wood + '"/></g>';
    a += torii(426, 224, .78);

    // chim
    a += crane(70, 84, 1, 0) + crane(94, 98, .8, 1.2) + crane(300, 40, .9, .6) + crane(330, 52, .7, 1.8);

    // khung cảnh: cành anh đào góc trái, cành thông góc phải
    a += '<path d="M-6 42 Q40 30 70 58 T120 74" stroke="#4b2a22" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M40 38 Q60 20 84 28" stroke="#4b2a22" stroke-width="3" fill="none"/>' +
      [[20, 44, 15], [46, 40, 14], [72, 54, 14], [98, 68, 12], [62, 26, 11], [86, 30, 10], [8, 58, 11]].map((b, i) => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + (i % 2 ? C.sak : C.sak2) + '" opacity=".96"/>').join('') +
      '<g class="w-sway"><circle cx="36" cy="30" r="2.6" fill="#fff"/><circle cx="82" cy="46" r="2.4" fill="#fff"/></g>';
    a += '<path d="M486 20 Q440 24 410 50" stroke="#4a2a1c" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="' + T.grass2 + '"><ellipse cx="420" cy="46" rx="26" ry="8"/><ellipse cx="452" cy="30" rx="28" ry="9"/><ellipse cx="470" cy="50" rx="20" ry="7"/></g><g fill="' + T.grass + '"><ellipse cx="422" cy="43" rx="20" ry="4.5"/><ellipse cx="454" cy="27" rx="22" ry="5"/></g>';

    // cánh hoa rơi
    a += '<g fill="' + C.sak + '">' + Array.from({ length: 13 }, (_, i) => '<ellipse class="w-petal" style="animation-delay:-' + (i * .8).toFixed(1) + 's;--x:' + (i * 37 % 470 + 4) + 'px" cx="0" cy="-6" rx="3.4" ry="2"/>').join('') + '</g>';
    a += '<rect width="480" height="260" fill="url(#' + id + 'v)"/>';
    a += '<rect width="480" height="260" rx="20" fill="none" stroke="' + C.gold + '" stroke-width="2.5" opacity=".9"/></g>';
    return '<div class="quest-world world-illustration wano-scene" aria-hidden="true"><svg viewBox="0 0 480 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" fill="none">' + defs + a + '</svg></div>';
  };
})();
