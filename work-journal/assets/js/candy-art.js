/* FLOW · Chủ đề sáng "Kẹo bông": cảnh minh họa dễ thương cho từng tab, linh vật Mochi (nhân vật tự vẽ), bong bóng bay nhẹ.
   Chỉ chạy khi data-skin="candy". Hiệu ứng tắt theo nút "Tắt hiệu ứng" và prefers-reduced-motion (xem candy.css). */
(function () {
  'use strict';
  const root = document.documentElement;
  const prev = window.wanoScene;
  const W = 480, H = 260;
  const C = { ink: '#6b3f5c', body: '#fffaf4', line: '#e79ab9', pink: '#ff9ec4', pink2: '#ffc6dc', peach: '#ffd2b8', butter: '#ffe49a', mint: '#a9ecd6', sky: '#b8e0ff', lav: '#d6c8ff', white: '#ffffff' };
  let uid = 0;

  /* [trên, dưới] cho mỗi trang */
  const SKY = {
    dashboard: ['#d9eeff', '#ffe9f2'], today: ['#fff1c9', '#ffe0ec'], calendar: ['#e1f6ee', '#e8e0ff'], weekly: ['#e8e0ff', '#ffe5ee'],
    daily: ['#ffe5ee', '#fff0cf'], analytics: ['#dff2ff', '#e6fbef'], alerts: ['#ffe7d2', '#ffd9e6'], focus: ['#e3dcff', '#d8f0ff'],
    backlog: ['#fff0cf', '#ffe0ec'], projects: ['#dcf3ff', '#dff8e8'], kb: ['#efe5ff', '#ffe9ef'], changelog: ['#e0f4ff', '#fdeaf5'],
    builder: ['#ffe7f1', '#e5e9ff'], editor: ['#ffe7f1', '#fff1d6']
  };

  const sparkle = (x, y, r, i) => '<g transform="translate(' + x + ' ' + y + ')"><path class="cd-twinkle" style="animation-delay:-' + (i * .7).toFixed(1) + 's" d="M0 -' + r + 'Q' + r * .18 + ' -' + r * .18 + ' ' + r + ' 0Q' + r * .18 + ' ' + r * .18 + ' 0 ' + r + 'Q-' + r * .18 + ' ' + r * .18 + ' -' + r + ' 0Q-' + r * .18 + ' -' + r * .18 + ' 0 -' + r + 'Z" fill="#fff" stroke="' + C.butter + '" stroke-width="1.2"/></g>';
  const cloud = (x, y, s, d) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="cd-cloud" style="animation-duration:' + d + 's"><path d="M-30 8Q-38 8-38 0Q-38-9-28-9Q-26-22-12-22Q0-22 3-11Q6-14 12-14Q24-14 24-3Q36-3 36 4Q36 8 28 8Z" fill="#fff" opacity=".92"/></g></g>';
  const heart = (x, y, s, i) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="cd-float" style="animation-delay:-' + (i * .9).toFixed(1) + 's" d="M0 5C-9-2-8-9-3-9C-1-9 0-7 0-6C0-7 1-9 3-9C8-9 9-2 0 5Z" fill="' + C.pink + '"/></g>';

  /* Linh vật Thỏ Mochi: thỏ ngồi, lông có khối, tai dài, râu, mắt bóng. Nhân vật tự vẽ, không dựa trên nhân vật có sẵn.
     Tương tác (xem phần điều khiển bên dưới): mắt và đầu nhìn theo chuột, tai dựng khi chuột lại gần, bấm để nhảy, giữ chuột để vuốt ve. */
  function mochi(x, y, s, mood) {
    const id = 'bn' + (++uid), L = '#d9a58f', ink = '#3a2433';
    const u = n => 'url(#' + id + n + ')';
    const defs = '<defs>' +
      '<radialGradient id="' + id + 'f" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff3e6"/><stop offset="1" stop-color="#efd2bb"/></radialGradient>' +
      '<linearGradient id="' + id + 'd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcebdc"/><stop offset="1" stop-color="#e6c5ac"/></linearGradient>' +
      '<linearGradient id="' + id + 'e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd3df"/><stop offset="1" stop-color="#f594b3"/></linearGradient>' +
      '<radialGradient id="' + id + 'i" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#9a5e48"/><stop offset=".5" stop-color="#4f2c2a"/><stop offset="1" stop-color="#1f1018"/></radialGradient>' +
      '<radialGradient id="' + id + 'b" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8fb2" stop-opacity=".8"/><stop offset="1" stop-color="#ff8fb2" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    const st = 'stroke="' + L + '" stroke-width="1.8" stroke-linejoin="round"';
    const ear = (side) => {
      const m = side === 'l' ? 1 : -1;
      const o = side === 'l' ? 'M-19 -34C-30 -52-27 -70-17 -72C-7 -73-4 -55-5 -36Z' : 'M19 -34C30 -50 30 -66 21 -69C12 -70 6 -55 5 -36Z';
      const inn = side === 'l' ? 'M-17 -38C-24 -52-22 -66-17 -67C-11 -67-9 -54-9 -39Z' : 'M17 -38C23 -50 23 -62 20 -64C14 -65 10 -54 9 -39Z';
      const vein = side === 'l' ? 'M-15.5 -40C-17.5 -52-17 -60-16.5 -64' : 'M15.5 -40C17 -50 17.5 -57 18.5 -61';
      return '<g class="bn-ear ' + side + '"><g class="bn-ear-in"><path d="' + o + '" fill="' + u('f') + '" ' + st + '/><path d="' + inn + '" fill="' + u('e') + '" opacity=".95"/><path d="' + vein + '" stroke="#e9789b" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/></g></g>';
    };
    const eyeball = (cx) => '<g class="bn-eyeball"><ellipse cx="' + cx + '" cy="-23" rx="5.7" ry="6.5" fill="#2a1520"/><g class="bn-pupil"><ellipse cx="' + cx + '" cy="-23" rx="4.7" ry="5.5" fill="' + u('i') + '"/><circle cx="' + (cx - 1.7) + '" cy="-25.3" r="1.95" fill="#fff"/><circle cx="' + (cx + 1.6) + '" cy="-20.6" r="1" fill="#fff" opacity=".8"/></g></g>';
    const whisk = (side) => {
      const p = side === 'l' ? 'M-9 -12Q-24 -15-35 -12M-9 -10Q-24 -9-35 -6M-9 -14Q-22 -20-32 -20' : 'M9 -12Q24 -15 35 -12M9 -10Q24 -9 35 -6M9 -14Q22 -20 32 -20';
      return '<path class="bn-whisk ' + side + '" d="' + p + '" stroke="#b89a8a" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".6"/>';
    };
    const paw = (side) => {
      const l = side === 'l';
      return '<g class="bn-paw ' + side + '"><path d="' + (l ? 'M-12 14C-15 24-14 34-12 39C-10 42-4 42-3.5 38C-3 30-4 20-5 14Z' : 'M12 14C15 24 14 34 12 39C10 42 4 42 3.5 38C3 30 4 20 5 14Z') + '" fill="' + u('f') + '" ' + st + '/><path d="' + (l ? 'M-10 39v2.5M-7 39v2.5' : 'M10 39v2.5M7 39v2.5') + '" stroke="' + L + '" stroke-width="1.1" stroke-linecap="round"/></g>';
    };
    const cls = 'bn' + (mood === 'sleep' ? ' bn-sleep' : mood === 'wow' ? ' bn-wow' : '');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + defs + '<g class="' + cls + '">' +
      '<ellipse class="bn-shadow" cx="0" cy="43" rx="36" ry="5.5" fill="#e9b4c8" opacity=".38"/>' +
      '<g class="bn-hopper">' +
        '<g class="bn-body">' +
          '<circle cx="33" cy="30" r="9.5" fill="' + u('f') + '" ' + st + '/><path d="M28 26q3 3 1 6M33 22q3 3 2 7" stroke="#ecd0bb" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="-21" cy="27" rx="17" ry="16" fill="' + u('d') + '" ' + st + '/><ellipse cx="21" cy="27" rx="17" ry="16" fill="' + u('d') + '" ' + st + '/>' +
          '<path d="M-24 18C-26 -4-16 -14 0 -14C16 -14 26 -4 24 18C23 34 12 41 0 41C-12 41-23 34-24 18Z" fill="' + u('f') + '" ' + st + '/>' +
          '<path d="M-11 6C-8 -2 8 -2 11 6C13 20 8 32 0 33C-8 32-13 20-11 6Z" fill="#fffdf9" opacity=".92"/>' +
          '<path d="M-6 12q2 3 0 6M0 14q2 3 0 7M6 12q-2 3 0 6M-3 22q2 3 0 5M4 22q-2 3 0 5" stroke="#ecd0bb" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="-22" cy="41" rx="13" ry="5" fill="' + u('d') + '" ' + st + '/><ellipse cx="22" cy="41" rx="13" ry="5" fill="' + u('d') + '" ' + st + '/>' +
          '<path d="M-29 41v2M-25 41.5v2M25 41.5v2M29 41v2" stroke="' + L + '" stroke-width="1" stroke-linecap="round"/>' +
          paw('l') + paw('r') +
        '</g>' +
        '<g class="bn-head"><g class="bn-head-in">' + ear('l') + ear('r') +
          '<path d="M-26 -20C-26 -38-14 -44 0 -44C14 -44 26 -38 26 -20C26 -6 14 2 0 2C-14 2-26 -6-26 -20Z" fill="' + u('f') + '" ' + st + '/>' +
          '<ellipse cx="-6" cy="-36" rx="11" ry="4" fill="#fff" opacity=".6"/>' +
          '<path d="M0 -43q-2 4 0 7M4 -43q0 4 2 6M-19 -8q2 1.5 1 4M19 -8q-2 1.5 -1 4" stroke="#ecd0bb" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="0" cy="-10" rx="13" ry="9.5" fill="#fffdf9" opacity=".95"/>' +
          '<ellipse class="bn-blush" cx="-18" cy="-12" rx="8.5" ry="5.5" fill="' + u('b') + '"/><ellipse class="bn-blush" cx="18" cy="-12" rx="8.5" ry="5.5" fill="' + u('b') + '"/>' +
          '<g class="bn-eyes">' + eyeball(-12) + eyeball(12) + '</g>' +
          '<path class="bn-eye-happy" d="M-17.5 -22Q-12 -29-6.5 -22M6.5 -22Q12 -29 17.5 -22" stroke="#4a2a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          '<path class="bn-eye-sleep" d="M-17.5 -23Q-12 -18-6.5 -23M6.5 -23Q12 -18 17.5 -23" stroke="#4a2a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
          whisk('l') + whisk('r') +
          '<rect class="bn-teeth" x="-2.4" y="-9" width="4.8" height="4.6" rx="1.3" fill="#fff" stroke="#e5b9a8" stroke-width=".7"/>' +
          '<path class="bn-mouth" d="M0 -12.5V-9M0 -9Q-3.5 -5.5-7 -8M0 -9Q3.5 -5.5 7 -8" stroke="#b9677e" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path class="bn-mouth-smile" d="M0 -12.5V-9M0 -9Q-5 -3.5-9 -8M0 -9Q5 -3.5 9 -8" stroke="#b9677e" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<ellipse class="bn-mouth-o" cx="0" cy="-7" rx="2.6" ry="3.2" fill="#e0678e"/>' +
          '<g class="bn-nose"><path d="M-3.8 -16C-3.8 -19.4 3.8 -19.4 3.8 -16C3.8 -13.4 1 -12.4 0 -12.4C-1 -12.4-3.8 -13.4-3.8 -16Z" fill="#f2879f" stroke="#d9667f" stroke-width=".8"/><ellipse cx="-1" cy="-17.2" rx="1.4" ry=".8" fill="#fff" opacity=".7"/></g>' +
        '</g></g>' +
        '<g class="bn-fx" transform="translate(0 -46)"></g>' +
      '</g>' +
      '<ellipse class="bn-hit" cx="0" cy="-8" rx="42" ry="58"/>' +
    '</g></g>';
  }

  /* Đồ vật đi kèm từng trang, đặt bên phải cảnh */
  const props = {
    dashboard: () => '<g transform="translate(350 70)"><circle class="cd-spin" r="30" fill="' + C.butter + '"/><circle r="22" fill="#fff3b8"/></g><path d="M270 205Q350 100 450 205" stroke="#ff9ec4" stroke-width="9" fill="none" opacity=".7"/><path d="M280 205Q350 116 440 205" stroke="#ffe08a" stroke-width="9" fill="none" opacity=".7"/><path d="M290 205Q350 132 430 205" stroke="#a9ecd6" stroke-width="9" fill="none" opacity=".7"/>',
    today: () => '<g transform="translate(300 40)"><rect width="140" height="150" rx="16" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/>' + [0, 1, 2].map(i => '<g transform="translate(18 ' + (24 + i * 40) + ')"><rect width="22" height="22" rx="7" fill="' + (i < 2 ? C.mint : '#fff') + '" stroke="' + C.line + '" stroke-width="2"/>' + (i < 2 ? '<path class="cd-tick" style="animation-delay:' + i * .5 + 's" d="M5 11l5 5 8-10" stroke="' + C.ink + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '<rect x="34" y="6" width="' + (70 - i * 12) + '" height="9" rx="4.5" fill="' + C.pink2 + '"/></g>').join('') + '</g>',
    calendar: () => '<g transform="translate(290 38)"><rect width="156" height="158" rx="16" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/><path d="M0 34V16Q0 0 16 0H140Q156 0 156 16V34Z" fill="' + C.pink + '"/><circle cx="38" cy="-2" r="6" fill="#fff" stroke="' + C.line + '" stroke-width="2"/><circle cx="118" cy="-2" r="6" fill="#fff" stroke="' + C.line + '" stroke-width="2"/>' + Array.from({ length: 15 }, (_, i) => '<circle cx="' + (24 + (i % 5) * 27) + '" cy="' + (58 + Math.floor(i / 5) * 30) + '" r="8" fill="' + (i === 7 ? C.butter : i === 12 ? C.mint : '#f7e8f0') + '"/>').join('') + '<path class="cd-float" d="M81 98C72 91 73 84 78 84C80 84 81 86 81 87C81 86 82 84 84 84C89 84 90 91 81 98Z" fill="#ff7aa8"/></g>',
    weekly: () => '<g transform="translate(284 52)"><rect width="164" height="136" rx="16" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/>' + [44, 70, 54, 92, 66, 30, 80].map((h, i) => '<rect class="cd-grow" style="animation-delay:' + i * .15 + 's" x="' + (14 + i * 20) + '" y="' + (112 - h) + '" width="14" height="' + h + '" rx="6" fill="' + [C.pink, C.peach, C.butter, C.mint, C.sky, C.lav, C.pink2][i] + '"/>').join('') + '</g>',
    daily: () => '<g transform="translate(300 40)"><rect width="140" height="160" rx="14" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/><rect width="22" height="160" rx="10" fill="' + C.pink2 + '"/>' + [0, 1, 2, 3].map(i => '<rect x="40" y="' + (28 + i * 30) + '" width="' + (84 - (i % 2) * 22) + '" height="8" rx="4" fill="#f4dbe7"/>').join('') + '<g class="cd-write" transform="translate(96 112) rotate(35)"><rect x="-5" y="-40" width="10" height="46" rx="3" fill="' + C.butter + '" stroke="' + C.line + '" stroke-width="2"/><path d="M-5 6H5L0 16Z" fill="#ffd2b8" stroke="' + C.line + '" stroke-width="1.6"/></g></g>',
    analytics: () => '<g transform="translate(290 40)"><rect width="156" height="160" rx="16" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/>' + [50, 86, 64, 112].map((h, i) => '<rect class="cd-grow" style="animation-delay:' + i * .2 + 's" x="' + (20 + i * 34) + '" y="' + (140 - h) + '" width="24" height="' + h + '" rx="8" fill="' + [C.sky, C.mint, C.butter, C.pink][i] + '"/>').join('') + '</g>',
    alerts: () => '<g transform="translate(370 60)"><g class="cd-ring"><path d="M-36 52Q-34 6 0 4Q34 6 36 52Z" fill="' + C.butter + '" stroke="' + C.line + '" stroke-width="2.6" stroke-linejoin="round"/><rect x="-44" y="50" width="88" height="10" rx="5" fill="' + C.peach + '" stroke="' + C.line + '" stroke-width="2.4"/><circle cy="-2" r="6" fill="' + C.peach + '" stroke="' + C.line + '" stroke-width="2.2"/><circle cy="70" r="8" fill="' + C.pink + '"/></g></g>',
    focus: () => '<g transform="translate(366 118)"><circle r="62" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/><circle class="cd-breathe" r="50" fill="none" stroke="' + C.lav + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="230 90"/><path d="M0 -26V0L18 12" stroke="' + C.ink + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><text class="cd-zzz" x="228" y="70" font-size="20" font-weight="800" fill="#b9a6ee">z</text><text class="cd-zzz" style="animation-delay:-1.2s" x="246" y="52" font-size="15" font-weight="800" fill="#b9a6ee">z</text>',
    backlog: () => '<g transform="translate(296 44)">' + [0, 1, 2].map(i => '<g transform="translate(' + (i * 6) + ' ' + (i * 46) + ')"><rect class="cd-float" style="animation-delay:-' + i * .8 + 's" width="140" height="38" rx="12" fill="#fff" stroke="' + C.line + '" stroke-width="2.4"/><circle cx="22" cy="19" r="8" fill="' + [C.pink, C.butter, C.mint][i] + '"/><rect x="40" y="14" width="' + (80 - i * 14) + '" height="9" rx="4.5" fill="#f4dbe7"/></g>').join('') + '</g>',
    projects: () => '<path d="M250 210Q340 120 460 210Z" fill="' + C.mint + '"/><path d="M230 214Q330 150 440 214Z" fill="#c7f3e3"/><g transform="translate(352 62)"><path d="M0 0V108" stroke="' + C.line + '" stroke-width="5" stroke-linecap="round"/><path class="cd-flag" d="M3 4H60Q50 24 60 44H3Z" fill="' + C.pink + '"/></g>',
    kb: () => '<g transform="translate(296 56)"><path d="M0 14Q40 0 78 18V132Q40 116 0 130Z" fill="#fff" stroke="' + C.line + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M156 14Q116 0 78 18V132Q116 116 156 130Z" fill="#fff8ef" stroke="' + C.line + '" stroke-width="2.6" stroke-linejoin="round"/>' + [0, 1, 2].map(i => '<path d="M14 ' + (46 + i * 22) + 'Q40 ' + (40 + i * 22) + ' 64 ' + (50 + i * 22) + '" stroke="#f1d5e3" stroke-width="5" fill="none" stroke-linecap="round"/>').join('') + '</g><g transform="translate(372 52)"><path class="cd-twinkle" d="M0-12L3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" fill="' + C.butter + '"/></g>',
    changelog: () => '<g transform="translate(366 118)"><circle r="60" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/>' + Array.from({ length: 12 }, (_, i) => '<rect x="-1.5" y="-54" width="3" height="' + (i % 3 ? 5 : 9) + '" rx="1.5" fill="' + C.pink + '" transform="rotate(' + i * 30 + ')"/>').join('') + '<path class="cd-hand" d="M0 0V-36" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/><path d="M0 0L22 10" stroke="' + C.ink + '" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="' + C.pink + '"/></g>',
    builder: () => '<g transform="translate(300 54)"><rect width="150" height="130" rx="16" fill="#fff" stroke="' + C.line + '" stroke-width="2.6"/><rect x="16" y="18" width="52" height="40" rx="10" fill="' + C.sky + '"/><rect x="80" y="18" width="54" height="18" rx="9" fill="' + C.pink2 + '"/><rect x="80" y="44" width="40" height="14" rx="7" fill="' + C.butter + '"/><rect x="16" y="72" width="118" height="12" rx="6" fill="#f4dbe7"/><rect x="16" y="94" width="76" height="12" rx="6" fill="#f4dbe7"/></g>'
  };
  props.editor = props.daily;

  function scene(page) {
    const sky = SKY[page];
    if (!sky) return '';
    const id = 'cdsc' + (++uid);
    const prop = (props[page] || props.dashboard)();
    const mood = page === 'focus' ? 'sleep' : page === 'alerts' ? 'wow' : 'smile';
    const defs = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs>';
    const hills = '<path d="M-10 230Q90 180 190 222T380 214T500 200V270H-10Z" fill="#fff" opacity=".55"/><path d="M-10 248Q110 212 230 244T500 232V270H-10Z" fill="#fff" opacity=".8"/>';
    const sparkles = [[34, 36, 7], [210, 24, 5], [262, 96, 6], [454, 30, 7], [70, 120, 4]].map((s, i) => sparkle(s[0], s[1], s[2], i)).join('');
    const hearts = [[188, 70, 1.1], [246, 168, .9]].map((h, i) => heart(h[0], h[1], h[2], i)).join('');
    return '<div class="quest-world world-illustration wano-scene candy-scene" data-scene="' + page + '" aria-hidden="true"><svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' + defs +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'g)"/>' + '<g class="px px1">' + cloud(78, 54, 1, 38) + cloud(420, 92, .8, 52) + cloud(250, 36, .6, 46) + sparkles + '</g><g class="px px2">' + hills + '</g><g class="px px3">' + prop + '</g>' + mochi(150, 150, 1.12, mood) + hearts + '</svg></div>';
  }

  window.wanoScene = function (page) {
    if (root.dataset.skin === 'candy') return scene(page);
    return prev ? prev(page) : '';
  };

  /* ---------- Bong bóng, tim, sao bay lên rất chậm ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  function ambient() {
    if (root.dataset.skin !== 'candy' || document.querySelector('.candy-ambient')) return;
    const el = document.createElement('div');
    el.className = 'candy-ambient';
    el.setAttribute('aria-hidden', 'true');
    const kinds = ['bubble', 'heart', 'star', 'bubble'];
    let h = '';
    for (let i = 0; i < 16; i++) {
      const d = rnd(34, 62);
      h += '<i class="cd-' + kinds[i % 4] + '" style="--x:' + (3 + i * 6 + rnd(-2, 2)).toFixed(1) + '%;--s:' + rnd(10, 26).toFixed(0) + 'px;--d:' + d.toFixed(0) + 's;--delay:-' + rnd(0, d).toFixed(0) + 's;--drift:' + rnd(-40, 40).toFixed(0) + 'px;--c:' + ['#ffc6dc', '#ffe49a', '#b8e0ff', '#a9ecd6', '#d6c8ff'][i % 5] + '"></i>';
    }
    el.innerHTML = h;
    document.body.prepend(el);
  }

  /* ---------- Góc Mochi ở cuối menu ---------- */
  function greeting() {
    const h = new Date().getHours();
    return h < 11 ? 'Chào buổi sáng! Hôm nay làm từng việc nhỏ thôi nhé.' : h < 14 ? 'Giữa trưa rồi, nhớ ăn uống đầy đủ nha.' : h < 18 ? 'Buổi chiều rồi, cố thêm chút nữa nè!' : 'Tối rồi, nghỉ ngơi cho khỏe nhé.';
  }
  function nook() {
    const sb = document.getElementById('sb');
    if (root.dataset.skin !== 'candy' || !sb || sb.querySelector('.candy-nook') || !sb.children.length) return;
    const el = document.createElement('div');
    el.className = 'candy-nook';
    el.innerHTML = '<svg viewBox="0 0 120 96" aria-hidden="true">' + cloud(30, 22, .55, 30) + sparkle(100, 18, 5, 1) + mochi(60, 52, .72, 'smile') + '</svg><p class="candy-say" role="status">' + greeting() + '</p>';
    el.addEventListener('click', e => {
      if (e.target.closest('.bn-hit')) return;
      const b = el.querySelector('.bn');
      if (b) hop(b);
      const say = el.querySelector('.candy-say');
      if (say) say.textContent = LINES[(++lineAt) % LINES.length];
    });
    const foot = sb.querySelector('.sb-foot');
    foot ? sb.insertBefore(el, foot) : sb.append(el);
  }


  /* ---------- Điều khiển thỏ: nhìn theo chuột, dựng tai, nhảy, vuốt ve ---------- */
  const LINES = ['Hôm nay làm từng việc nhỏ thôi nhé.', 'Đã ghi sổ rồi, nghỉ tay một chút nha.', 'Bấm giữ để vuốt ve mình nè!', 'Làm xong việc nào tick việc đó nhé.', 'Uống nước chưa? Mình nhắc đó.'];
  let lineAt = 0;
  const motionOff = () => root.dataset.neoMotion === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const live = new Map();
  let raf = 0, px = null, py = null, lastMove = 0, holdTimer = 0, heartTimer = 0, pet = null;

  function setVars(b, lx, ly, near) {
    const t = b.closest('svg') || b;
    t.style.setProperty('--lx', lx.toFixed(3));
    t.style.setProperty('--ly', ly.toFixed(3));
    t.style.setProperty('--near', near.toFixed(3));
    b.classList.toggle('is-near', near > .5);
  }
  function tick() {
    raf = 0;
    let busy = false;
    document.querySelectorAll('.bn').forEach(b => {
      let st = live.get(b);
      if (!st) { st = { x: 0, y: 0, n: 0 }; live.set(b, st); }
      let tx = 0, ty = 0, tn = 0;
      const r = b.querySelector('.bn-hit') ? b.querySelector('.bn-hit').getBoundingClientRect() : null;
      if (r && r.width && px !== null && !motionOff()) {
        const cx = r.left + r.width / 2, cy = r.top + r.height * .3, dx = px - cx, dy = py - cy;
        const R = Math.max(r.width * 2, 240);
        tx = clamp(dx / R * 1.8, -1, 1); ty = clamp(dy / R * 1.8, -1, 1);
        tn = Math.hypot(dx, dy) < r.width * 1.5 ? 1 : 0;
      } else if (r && r.width && !motionOff() && st.idle) { tx = st.idle[0]; ty = st.idle[1]; }
      st.x += (tx - st.x) * .14; st.y += (ty - st.y) * .14; st.n += (tn - st.n) * .12;
      setVars(b, st.x, st.y, st.n);
      if (Math.abs(tx - st.x) > .004 || Math.abs(ty - st.y) > .004 || Math.abs(tn - st.n) > .01) busy = true;
    });
    if (busy) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function spawnHeart(b, n) {
    const fx = b.querySelector('.bn-fx');
    if (!fx || motionOff()) return;
    for (let i = 0; i < n; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      h.setAttribute('d', 'M0 3C-6 -1-5 -6-2 -6C-1 -6 0 -5 0 -4C0 -5 1 -6 2 -6C5 -6 6 -1 0 3Z');
      h.setAttribute('class', 'bn-heart');
      h.setAttribute('fill', ['#ff7fa8', '#ffa6c4', '#ffc6dc', '#ffb36b'][Math.floor(Math.random() * 4)]);
      h.style.setProperty('--dx', rnd(-26, 26).toFixed(0) + 'px');
      h.style.setProperty('--dy', rnd(-46, -30).toFixed(0) + 'px');
      h.style.setProperty('--dr', rnd(-28, 28).toFixed(0) + 'deg');
      h.style.animationDelay = (i * .08).toFixed(2) + 's';
      fx.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    }
  }
  function hop(b) {
    if (motionOff()) return;
    b.classList.remove('is-hop'); void b.getBoundingClientRect(); b.classList.add('is-hop');
    spawnHeart(b, 3);
    clearTimeout(b._hopT); b._hopT = setTimeout(() => b.classList.remove('is-hop'), 950);
  }
  function endPet() {
    clearTimeout(holdTimer); clearInterval(heartTimer);
    if (pet) { pet.classList.remove('is-pet'); pet = null; }
  }

  document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; lastMove = Date.now(); kick(); }, { passive: true });
  document.addEventListener('pointerleave', () => { px = null; kick(); });
  document.documentElement.addEventListener('mouseleave', () => { px = null; kick(); });
  document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('.bn-hit') && e.target.closest('.bn'); if (b && !motionOff()) b.classList.add('is-hover'); });
  document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.bn-hit') && e.target.closest('.bn'); if (b) { b.classList.remove('is-hover'); if (pet === b) endPet(); } });
  document.addEventListener('pointerdown', e => {
    const hit = e.target.closest && e.target.closest('.bn-hit');
    if (!hit || motionOff()) return;
    const b = hit.closest('.bn');
    b._down = Date.now();
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      pet = b; b.classList.add('is-pet'); spawnHeart(b, 1);
      heartTimer = setInterval(() => spawnHeart(b, 1), 520);
    }, 260);
  });
  const release = e => {
    const hit = e.target.closest && e.target.closest('.bn-hit');
    const b = hit && hit.closest('.bn');
    const wasPet = !!pet;
    endPet();
    if (b && !wasPet && b._down && Date.now() - b._down < 260) hop(b);
    if (b) b._down = 0;
  };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', endPet);

  /* Khi không có chuột: thỉnh thoảng thỏ nhìn quanh */
  setInterval(() => {
    if (motionOff() || Date.now() - lastMove < 4500) return;
    document.querySelectorAll('.bn').forEach(b => {
      let st = live.get(b);
      if (!st) { st = { x: 0, y: 0, n: 0 }; live.set(b, st); }
      st.idle = Math.random() < .35 ? [0, 0] : [rnd(-.7, .7), rnd(-.4, .3)];
    });
    px = null; kick();
  }, 2800);

  function init() {
    ambient();
    nook();
    const sb = document.getElementById('sb');
    if (sb) new MutationObserver(nook).observe(sb, { childList: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
