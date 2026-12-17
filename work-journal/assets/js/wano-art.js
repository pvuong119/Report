/* FLOW · Bức tranh Wano (nhân vật và cảnh đều tự vẽ, không dùng tác phẩm có sẵn).
   window.wanoScene(page) trả về cùng khung .quest-world mà app dùng, thay cho toàn bộ cảnh cũ. */
(function () {
  'use strict';
  let serial = 0;
  const C = { red: '#e23a2e', red2: '#b3202a', gold: '#f6b93b', gold2: '#ffd978', ink: '#1b1747', ink2: '#2c2766', cream: '#fbeccb', sak: '#f7b3c8', sak2: '#e98aa8', teal: '#1d6f8f', wood: '#6b3b2a' };

  // [trên, giữa, dưới, ban đêm?, màu mặt trời/trăng]
  const PAL = {
    dashboard: ['#2574dc','#5db0f1','#c9ecfb', 2],
    today: ['#2574dc','#5db0f1','#c9ecfb', 2],
    daily: ['#0b0e30', '#27276f', '#6d4fa8', 1],
    editor: ['#0b0e30', '#2c2a78', '#7a4fa0', 1],
    calendar: ['#2574dc','#5db0f1','#c9ecfb', 2],
    analytics: ['#241a56', '#9a2f70', '#ffa94d', 0],
    alerts: ['#3a0d2c', '#c3304a', '#ff9a3c', 0],
    weekly: ['#2574dc','#5db0f1','#c9ecfb', 2],
    focus: ['#080b2a', '#1f2468', '#5b4aa0', 1],
    kb: ['#2574dc','#5db0f1','#c9ecfb', 2],
    projects: ['#2574dc','#5db0f1','#c9ecfb', 2],
    backlog: ['#2574dc','#5db0f1','#c9ecfb', 2],
    changelog: ['#2574dc','#5db0f1','#c9ecfb', 2],
    builder: ['#2574dc','#5db0f1','#c9ecfb', 2]
  };

  const lanternString = (x1, y1, x2, y2, n, sag) => {
    let s = '<path d="M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2) + ' ' + (Math.max(y1, y2) + sag) + ' ' + x2 + ' ' + y2 + '" stroke="#2a1a24" stroke-width="1" fill="none"/>';
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), x = x1 + (x2 - x1) * t, y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * (Math.max(y1, y2) + sag) + t * t * y2;
      s += '<g transform="translate(' + x.toFixed(1) + ' ' + (y + 1).toFixed(1) + ')"><g class="w-sway" style="animation-delay:-' + (i * .6).toFixed(1) + 's"><ellipse cy="5" rx="3.6" ry="5" fill="' + C.red + '"/><path d="M-2.6 2.5h5.2M-2.8 7h5.6" stroke="' + C.gold + '" stroke-width=".8"/></g></g>';
    }
    return s;
  };

  const house = (x, y, w, h, roof) =>
    '<g transform="translate(' + x + ' ' + y + ')"><rect y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="#f5e2bd"/>' +
    '<rect y="' + (-h) + '" width="' + w + '" height="3" fill="' + C.wood + '"/>' +
    '<path d="M-6 ' + (-h + 1) + ' Q' + (w / 2) + ' ' + (-h - 15) + ' ' + (w + 6) + ' ' + (-h + 1) + ' L' + (w + 2) + ' ' + (-h + 6) + ' Q' + (w / 2) + ' ' + (-h - 8) + ' -2 ' + (-h + 6) + 'Z" fill="' + roof + '"/>' +
    '<rect class="w-win" x="' + (w * .18) + '" y="' + (-h * .62) + '" width="' + (w * .22) + '" height="' + (h * .34) + '" fill="#ffd36a"/>' +
    '<rect class="w-win" style="animation-delay:-1.3s" x="' + (w * .6) + '" y="' + (-h * .62) + '" width="' + (w * .22) + '" height="' + (h * .34) + '" fill="#ffd36a"/></g>';

  const tower = (cx, base, widths, step, roofCol, withShachi) => {
    let s = '', y = base;
    widths.forEach((w, i) => {
      const th = step;
      s += '<rect x="' + (cx - w / 2) + '" y="' + (y - th) + '" width="' + w + '" height="' + th + '" fill="#fbf1d8"/>' +
        '<rect x="' + (cx - w / 2) + '" y="' + (y - th) + '" width="' + w + '" height="2" fill="' + C.wood + '"/>' +
        '<rect class="w-win" style="animation-delay:-' + (i * .7) + 's" x="' + (cx - 3) + '" y="' + (y - th + 5) + '" width="6" height="' + (th - 9) + '" fill="#ffd36a"/>' +
        '<path d="M' + (cx - w / 2 - 9) + ' ' + (y - th + 1) + ' Q' + cx + ' ' + (y - th - 12) + ' ' + (cx + w / 2 + 9) + ' ' + (y - th + 1) + ' L' + (cx + w / 2 + 4) + ' ' + (y - th + 5) + ' Q' + cx + ' ' + (y - th - 6) + ' ' + (cx - w / 2 - 4) + ' ' + (y - th + 5) + 'Z" fill="' + roofCol + '"/>' +
        '<path d="M' + (cx - w / 2 - 9) + ' ' + (y - th + 1) + 'q-3-3-5-1M' + (cx + w / 2 + 9) + ' ' + (y - th + 1) + 'q3-3 5-1" stroke="' + C.gold + '" stroke-width="1.6" fill="none"/>';
      y -= th + 2;
    });
    if (withShachi) s += '<g fill="' + C.gold + '"><path d="M' + (cx - 14) + ' ' + (y + 2) + 'q-6-8-1-12q3 5 5 9zM' + (cx + 14) + ' ' + (y + 2) + 'q6-8 1-12q-3 5-5 9z"/><path d="M' + cx + ' ' + (y + 2) + 'v-11l-3 4 3-8 3 8z"/></g>';
    return s;
  };

  const cloud = (x, y, s, d, o) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + o + '"><g class="w-cloud" style="animation-delay:-' + d + 's"><path d="M0 14c0-8 8-12 14-8 2-8 14-9 18-1 6-5 16-2 16 6 6 0 10 6 6 10H4C-3 21-3 14 0 14Z" fill="' + C.gold2 + '" stroke="' + C.gold + '" stroke-width="1.6"/><path d="M14 14c3-5 9-5 11 0M30 14c3-4 8-4 10 0" stroke="' + C.red + '" stroke-width="1.4" fill="none" opacity=".7"/></g></g>';


  const cumulus = (x, y, s, d, o) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + o + '"><g class="w-cloud" style="animation-delay:-' + d + 's">' +
    '<g fill="#cfe3f7"><circle cx="8" cy="16" r="14"/><circle cx="30" cy="10" r="19"/><circle cx="56" cy="14" r="16"/><circle cx="76" cy="20" r="11"/><rect x="2" y="16" width="80" height="14" rx="7"/></g>' +
    '<g fill="#fff"><circle cx="8" cy="12" r="13"/><circle cx="30" cy="6" r="18"/><circle cx="56" cy="10" r="15"/><circle cx="76" cy="16" r="10"/><rect x="0" y="12" width="82" height="12" rx="6"/></g></g></g>';

  const rock = (x, base, w, h, topCol, sakuraTop, fall) =>
    '<g transform="translate(' + x + ' ' + base + ')">' +
    '<path d="M' + (-w / 2) + ' 0 Q' + (-w / 2 - 4) + ' ' + (-h * .5) + ' ' + (-w * .32) + ' ' + (-h) + ' Q0 ' + (-h - 10) + ' ' + (w * .32) + ' ' + (-h) + ' Q' + (w / 2 + 4) + ' ' + (-h * .5) + ' ' + (w / 2) + ' 0Z" fill="#8fa493"/>' +
    '<path d="M' + (-w * .32) + ' ' + (-h) + ' Q0 ' + (-h - 10) + ' ' + (w * .32) + ' ' + (-h) + ' Q' + (w * .4) + ' ' + (-h * .86) + ' ' + (w * .2) + ' ' + (-h * .8) + ' Q0 ' + (-h * .74) + ' ' + (-w * .26) + ' ' + (-h * .82) + 'Z" fill="' + topCol + '"/>' +
    '<path d="M' + (w * .12) + ' ' + (-h * .78) + 'V0" stroke="#fff" stroke-width="' + (w * .07) + '" opacity=".75" stroke-dasharray="6 5" class="w-fall-water"/>' +
    (sakuraTop ? '<circle cx="0" cy="' + (-h - 10) + '" r="9" fill="' + C.sak2 + '"/><circle cx="-8" cy="' + (-h - 6) + '" r="7" fill="' + C.sak + '"/><circle cx="8" cy="' + (-h - 6) + '" r="7" fill="' + C.sak + '"/>' : '') + '</g>';

  const pine = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0Q-6 -22 4 -40Q10 -52 0 -62" stroke="#5a3322" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<g fill="#2f8a4a"><ellipse cx="-14" cy="-52" rx="20" ry="7"/><ellipse cx="12" cy="-60" rx="22" ry="8"/><ellipse cx="0" cy="-72" rx="16" ry="6"/></g>' +
    '<g fill="#4fb35f" opacity=".9"><ellipse cx="-15" cy="-55" rx="15" ry="4"/><ellipse cx="12" cy="-63" rx="17" ry="4.5"/><ellipse cx="0" cy="-75" rx="11" ry="3.5"/></g></g>';

  const samurai = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="w-breathe">' +
    '<path d="M-9 -40 L-13 0 H13 L9 -40Z" fill="' + C.ink2 + '"/><path d="M-9 -40 L-4 -26 L0 -40 L4 -26 L9 -40" fill="' + C.red + '"/>' +
    '<path d="M-12 -20H12" stroke="' + C.red2 + '" stroke-width="3"/><path d="M-13 0h10v6h-10zM3 0h10v6H3z" fill="#1b1747"/>' +
    '<path d="M-9 -38 Q-20 -30 -22 -16 L-15 -22Z" fill="' + C.ink + '"/>' +
    '<circle cy="-46" r="6" fill="#f2c6a0"/><path d="M-19 -49 L0 -68 L19 -49Z" fill="#d9a441" stroke="#8c5a1e" stroke-width="1"/><path d="M-12 -53L0 -64M12 -53L0 -64M-4 -51L2 -61" stroke="#8c5a1e" stroke-width=".8"/>' +
    '<path d="M9 -26 L30 -6" stroke="#2a1a24" stroke-width="3" stroke-linecap="round"/><path d="M28 -8l4 4" stroke="' + C.gold + '" stroke-width="3"/>' +
    '<g class="w-scarf"><path d="M-6 -39 Q-26 -34 -34 -44 Q-26 -28 -6 -33Z" fill="' + C.red + '"/></g></g></g>';

  const ninjaCat = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="w-breathe">' +
    '<path d="M-10 0 Q-10 -16 0 -18 Q10 -16 10 0Z" fill="' + C.ink2 + '"/><path d="M10 -2 Q24 -4 22 -16" stroke="' + C.ink2 + '" stroke-width="4" fill="none" stroke-linecap="round" class="w-tail"/>' +
    '<path d="M-9 -26 L-7 -36 L-1 -30 L3 -30 L9 -36 L11 -26 Q12 -16 1 -16 Q-10 -16 -9 -26Z" fill="' + C.ink2 + '"/>' +
    '<rect x="-7" y="-27" width="16" height="6" rx="3" fill="#f4dcc0"/><circle cx="-3" cy="-24" r="1.5" fill="#111"/><circle cx="5" cy="-24" r="1.5" fill="#111"/>' +
    '<path d="M-9 -28H11" stroke="' + C.red + '" stroke-width="2.2"/><path d="M-9 -28q-9-3-14 1q6 3 14 1z" class="w-scarf" fill="' + C.red + '"/></g></g>';

  const fox = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="w-breathe">' +
    '<g class="w-tail"><path d="M10 -4 Q32 -2 28 -26 Q20 -12 8 -12Z" fill="#f08a3c"/><path d="M26 -20Q30 -26 28 -26Q22 -22 21 -15Z" fill="#fff6e8"/></g>' +
    '<path d="M-10 0 Q-12 -18 0 -22 Q12 -18 10 0Z" fill="#f08a3c"/><path d="M-4 0Q0 -12 4 0Z" fill="#fff6e8"/>' +
    '<path d="M-10 -34 L-12 -46 L-4 -40 L4 -40 L12 -46 L10 -34 Q10 -24 0 -24 Q-10 -24 -10 -34Z" fill="#f08a3c"/>' +
    '<path d="M-7 -33Q0 -36 7 -33Q5 -26 0 -26Q-5 -26 -7 -33Z" fill="#fff6e8"/><path d="M-5 -35q2-2 3 0M2 -35q2-2 3 0" stroke="#2b1b2e" stroke-width="1.2" fill="none"/>' +
    '<path d="M-6 -41L-3 -43M6 -41L3 -43" stroke="' + C.red + '" stroke-width="1.4"/></g></g>';

  const torii = (x, y, s) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-26 0V-52M26 0V-52" stroke="' + C.red + '" stroke-width="6"/>' +
    '<path d="M-34 -56Q0 -46 34 -56L32 -50Q0 -42 -32 -50Z" fill="' + C.red2 + '"/><path d="M-36 -58Q0 -48 36 -58" stroke="#1b1747" stroke-width="3" fill="none"/>' +
    '<rect x="-30" y="-42" width="60" height="5" fill="' + C.red + '"/><rect x="-3" y="-50" width="6" height="8" fill="' + C.gold + '"/></g>';

  const bridge = (cx, y) =>
    '<g transform="translate(' + cx + ' ' + y + ')"><path d="M-60 6 Q0 -44 60 6" stroke="' + C.red + '" stroke-width="7" fill="none"/>' +
    '<path d="M-60 6 Q0 -44 60 6" stroke="' + C.gold + '" stroke-width="1.6" fill="none" transform="translate(0 -4)"/>' +
    '<path d="M-48 2V-6M-30 -8V-18M-10 -16V-26M10 -16V-26M30 -8V-18M48 2V-6" stroke="' + C.red2 + '" stroke-width="2.6"/>' +
    '<path d="M-48 -6Q0 -44 48 -6" stroke="' + C.red2 + '" stroke-width="2" fill="none" transform="translate(0 -5)"/>' +
    '<circle cx="-60" cy="4" r="3.6" fill="' + C.gold + '"/><circle cx="60" cy="4" r="3.6" fill="' + C.gold + '"/></g>';

  const sakura = (x, y, s) => {
    const blobs = [[0, -64, 26], [-22, -50, 20], [22, -52, 21], [-8, -40, 18], [14, -34, 16], [-26, -32, 13]];
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0Q-4 -24 -2 -44M-2 -34Q-16 -40 -24 -46M-1 -30Q12 -36 20 -46" stroke="#5a2f2a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      blobs.map((b, i) => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + (i % 2 ? C.sak : C.sak2) + '" opacity=".95"/>').join('') +
      '<g class="w-sway">' + [[-30, -24], [8, -22], [30, -40]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#fff2f6"/>').join('') + '</g></g>';
  };

  window.wanoScene = function (page, opts) {
    const k = ++serial, id = 'wn' + k + '-';
    const pal = PAL[page] || PAL.dashboard, night = pal[3] === 1, day = pal[3] === 2;
    const sun = night ? '#fff3cf' : (pal[3] === 2 ? '#fffbe0' : '#ffd66b');
    const defs = '<defs>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + pal[0] + '"/><stop offset=".55" stop-color="' + pal[1] + '"/><stop offset="1" stop-color="' + pal[2] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop stop-color="' + sun + '" stop-opacity=".95"/><stop offset=".5" stop-color="' + sun + '" stop-opacity=".35"/><stop offset="1" stop-color="' + sun + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (night ? '#1b2a78' : (day ? '#37b3d6' : '#2a8fb0')) + '"/><stop offset="1" stop-color="' + (night ? '#0b1240' : '#16507a') + '"/></linearGradient>' +
      '<pattern id="' + id + 'p" width="22" height="11" patternUnits="userSpaceOnUse"><path d="M0 11a11 11 0 0 1 22 0M5.5 11a5.5 5.5 0 0 1 11 0" fill="none" stroke="' + C.gold2 + '" stroke-width="1" opacity=".55"/></pattern>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + id + 'c"><rect width="480" height="260" rx="20"/></clipPath></defs>';

    let a = '<g clip-path="url(#' + id + 'c)"><rect width="480" height="260" fill="url(#' + id + 's)"/>';
    if (night) {
      a += '<g fill="#fff6d8">' + Array.from({ length: 26 }, (_, i) => '<circle class="w-twinkle" style="animation-delay:-' + (i * .37).toFixed(2) + 's" cx="' + ((i * 67) % 470 + 6) + '" cy="' + ((i * 41) % 110 + 6) + '" r="' + (.8 + i % 3 * .45) + '"/>').join('') + '</g>';
    } else if (!day) {
      a += '<g stroke="' + C.gold2 + '" stroke-width="2" opacity=".18">' + Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * Math.PI - Math.PI; return '<path d="M352 98L' + (352 + Math.cos(t) * 360).toFixed(0) + ' ' + (98 + Math.sin(t) * 360).toFixed(0) + '"/>'; }).join('') + '</g>';
    }
    if (day) {
      a += '<circle class="w-sun" cx="78" cy="30" r="90" fill="url(#' + id + 'g)"/><circle cx="78" cy="30" r="15" fill="#fffbe6"/>';
      a += '<g class="w-shaft"><path d="M104 0H134L196 214H120Z" fill="url(#' + id + 'l)"/><path d="M150 0H166L236 214H190Z" fill="url(#' + id + 'l)" opacity=".7"/></g>';
      a += cumulus(250, 18, 1.5, 0, .98) + cumulus(10, 58, 1.1, 11, .95) + cumulus(380, 56, 1.25, 20, .97) + cumulus(168, 96, .85, 6, .9) + cumulus(430, 128, .8, 14, .85);
      a += '<path d="M-10 170 L50 124 L110 160 L190 120 L270 158 L350 128 L420 160 L490 130 V200 H-10Z" fill="#9cc2ec" opacity=".75"/>';
      a += rock(52, 202, 46, 96, '#52b265', false) + rock(436, 202, 50, 88, '#4aa85f', true) + rock(402, 204, 30, 62, '#5ab96b', false);
      a += '<path d="M-10 208 Q60 176 140 198 T290 186 T490 180 V232 H-10Z" fill="#3c9a58"/><path d="M-10 214 Q80 194 170 210 T340 200 T490 198 V236 H-10Z" fill="#2f8449"/>';
    } else {
      a += '<circle class="w-sun" cx="352" cy="92" r="112" fill="url(#' + id + 'g)"/><circle cx="352" cy="92" r="' + (night ? 34 : 46) + '" fill="' + sun + '"/>' + (night ? '<circle cx="364" cy="84" r="30" fill="' + pal[1] + '" opacity=".28"/>' : '<circle cx="352" cy="92" r="46" fill="none" stroke="' + C.red + '" stroke-width="2" opacity=".5"/>');
      a += cloud(18, 34, 1.15, 0, .95) + cloud(140, 70, .8, 9, .8) + cloud(250, 22, .95, 17, .9) + cloud(402, 150, .75, 5, .75);
      a += '<path d="M-10 190 L90 124 L150 164 L226 74 L286 120 L330 96 L400 150 L490 128 V210 H-10Z" fill="' + (night ? '#141b57' : '#3a2a73') + '" opacity=".85"/><path d="M200 98 L226 74 L252 100 L238 96 L226 104 L214 96Z" fill="#fff2ee" opacity=".95"/>';
      a += '<path d="M-10 206 Q60 160 140 190 T290 176 T490 168 V230 H-10Z" fill="' + (night ? '#0f1442' : '#2b1f5e') + '"/>';
    }
    // lâu đài + chùa + nhà
    a += tower(312, 190, [104, 78, 54, 34], 20, night ? '#3b3f9a' : '#40408f', true);
    a += '<path d="M252 192H372L364 172H260Z" fill="#6b6a8c"/><path d="M252 192H372" stroke="#2b2850" stroke-width="2"/>';
    a += tower(150, 194, [52, 46, 40, 34, 28], 15, C.red2, false) + '<path d="M150 106v-12" stroke="' + C.gold + '" stroke-width="2"/><circle cx="150" cy="92" r="2.8" fill="' + C.gold + '"/>';
    a += house(20, 196, 46, 30, '#2e2a6b') + house(204, 198, 40, 24, '#8d2a3a') + house(398, 196, 52, 32, '#2e2a6b') + house(72, 200, 34, 20, '#8d2a3a');
    a += lanternString(10, 164, 210, 176, 6, 18) + lanternString(240, 168, 470, 160, 7, 16);
    a += torii(446, 204, .7);
    if (day) a += pine(238, 206, .8) + pine(372, 208, .6);
    // sông + sóng seigaiha
    a += '<rect y="204" width="480" height="56" fill="url(#' + id + 'w)"/><rect y="204" width="480" height="56" fill="url(#' + id + 'p)"/>';
    a += '<g stroke="' + sun + '" stroke-width="2" stroke-linecap="round" opacity=".55">' + [[336, 212, 36], [326, 222, 54], [340, 232, 26], [320, 242, 66]].map(l => '<path class="w-glint" d="M' + l[0] + ' ' + l[1] + 'h' + l[2] + '"/>').join('') + '</g>';
    a += bridge(196, 218);
    a += '<g class="w-boat" transform="translate(300 238)"><path d="M-22 0Q0 10 22 0L16 -7H-16Z" fill="' + C.wood + '"/><path d="M0 -7V-30L16 -9Z" fill="#fff4dc"/><path d="M0 -30v-4" stroke="' + C.wood + '"/></g>';
    // cây anh đào + nhân vật
    a += sakura(34, 214, 1.05);
    a += samurai(196, 192, .72);
    if (page === 'dashboard' || page === 'today' || page === 'weekly' || page === 'projects') a += ninjaCat(342, 168, .9);
    else a += ninjaCat(118, 192, .9);
    a += fox(424, 214, .85);
    // cánh hoa rơi
    a += '<g fill="' + C.sak + '">' + Array.from({ length: 11 }, (_, i) => '<ellipse class="w-petal" style="animation-delay:-' + (i * .9).toFixed(1) + 's;--x:' + (i * 43 % 470 + 4) + 'px" cx="0" cy="-6" rx="3.2" ry="1.9"/>').join('') + '</g>';
    a += '<rect width="480" height="260" rx="20" fill="none" stroke="' + C.gold + '" stroke-width="3" opacity=".9"/></g>';
    return '<div class="quest-world world-illustration wano-scene" aria-hidden="true"><svg viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" fill="none">' + defs + a + '</svg></div>';
  };
})();
