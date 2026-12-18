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

  /* Linh vật Mochi: thân tròn kem, tai nhỏ, má hồng, chớp mắt. Tự vẽ, không dựa trên nhân vật có sẵn. */
  function mochi(x, y, s, mood) {
    const eyes = mood === 'sleep'
      ? '<path d="M-17 -2Q-12 3-7 -2M7 -2Q12 3 17 -2" stroke="' + C.ink + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : '<g class="cd-blink"><ellipse cx="-12" cy="-1" rx="3.6" ry="4.6" fill="' + C.ink + '"/><ellipse cx="12" cy="-1" rx="3.6" ry="4.6" fill="' + C.ink + '"/><circle cx="-13.2" cy="-3" r="1.3" fill="#fff"/><circle cx="10.8" cy="-3" r="1.3" fill="#fff"/></g>';
    const mouth = mood === 'wow' ? '<ellipse cx="0" cy="10" rx="3" ry="3.6" fill="#e0678e"/>' : '<path d="M-5 8Q0 14 5 8" stroke="' + C.ink + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="43" rx="30" ry="5" fill="#e9b4c8" opacity=".35"/><g class="cd-bob">' +
      '<path d="M-22-27Q-30-48-16-44Q-10-42-8-30Z" fill="' + C.body + '" stroke="' + C.line + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M22-27Q30-48 16-44Q10-42 8-30Z" fill="' + C.body + '" stroke="' + C.line + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-19-34Q-22-41-16-40" stroke="' + C.pink2 + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M19-34Q22-41 16-40" stroke="' + C.pink2 + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M0-32C26-32 38-18 38 3C38 28 22 40 0 40C-22 40-38 28-38 3C-38-18-26-32 0-32Z" fill="' + C.body + '" stroke="' + C.line + '" stroke-width="2.6"/>' +
      '<ellipse cx="-24" cy="9" rx="7" ry="4.4" fill="#ffb3cd" opacity=".75"/><ellipse cx="24" cy="9" rx="7" ry="4.4" fill="#ffb3cd" opacity=".75"/>' + eyes + mouth +
      '<ellipse class="cd-arm" cx="-36" cy="16" rx="6" ry="9" transform="rotate(24 -36 16)" fill="' + C.body + '" stroke="' + C.line + '" stroke-width="2.2"/><ellipse class="cd-arm cd-arm2" cx="36" cy="16" rx="6" ry="9" transform="rotate(-24 36 16)" fill="' + C.body + '" stroke="' + C.line + '" stroke-width="2.2"/>' +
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
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'g)"/>' + cloud(78, 54, 1, 38) + cloud(420, 92, .8, 52) + cloud(250, 36, .6, 46) + hills + sparkles + prop + mochi(150, 150, 1.12, mood) + hearts + '</svg></div>';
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
    el.addEventListener('click', () => {
      el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    });
    const foot = sb.querySelector('.sb-foot');
    foot ? sb.insertBefore(el, foot) : sb.append(el);
  }

  function init() {
    ambient();
    nook();
    const sb = document.getElementById('sb');
    if (sb) new MutationObserver(nook).observe(sb, { childList: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
