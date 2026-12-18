/* FLOW · Hiệu ứng Nhật Bản: hồ cá koi, đèn lồng + đom đóm, hoa anh đào khi bấm, cửa shoji khi chuyển trang, sóng seigaiha ở hero. Không phụ thuộc dữ liệu. */
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const off = () => root.dataset.neoMotion === 'off' || reduce.matches;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- 1. Đèn lồng giấy bay lên + đom đóm ----------
  function ambient() {
    if (document.querySelector('.jfx-ambient')) return;
    const el = document.createElement('div');
    el.className = 'jfx-ambient';
    el.setAttribute('aria-hidden', 'true');
    let h = '';
    for (let i = 0; i < 7; i++) {
      const d = rnd(48, 76);
      h += '<i class="jfx-lantern" style="--x:' + (6 + i * 13.5 + rnd(-3, 3)).toFixed(1) + '%;--s:' + rnd(.72, 1.2).toFixed(2) + ';--d:' + d.toFixed(0) + 's;--delay:-' + rnd(0, d).toFixed(0) + 's;--sway:' + rnd(3.6, 6).toFixed(1) + 's;--drift:' + rnd(-60, 60).toFixed(0) + 'px"><b></b></i>';
    }
    for (let i = 0; i < 16; i++) {
      h += '<i class="jfx-firefly" style="--x:' + rnd(3, 97).toFixed(1) + '%;--y:' + rnd(18, 96).toFixed(1) + '%;--d:' + rnd(9, 18).toFixed(1) + 's;--delay:-' + rnd(0, 12).toFixed(1) + 's;--dx:' + rnd(-80, 80).toFixed(0) + 'px;--dy:' + rnd(-70, 70).toFixed(0) + 'px"></i>';
    }
    el.innerHTML = h;
    document.body.prepend(el);
  }

  // ---------- 2. Hồ cá koi ở menu ----------
  const koiBody = '<g class="jfx-koi-tail"><path d="M-13 0C-19-7-26-9-30-5C-26-2-26 2-30 5C-26 9-19 7-13 0Z" style="fill:var(--k)" opacity=".88"><animateTransform attributeName="transform" type="rotate" values="-16 -13 0;16 -13 0;-16 -13 0" dur="1.1s" repeatCount="indefinite"/></path></g>' +
    '<path d="M3-4C0-11-6-12-8-9C-5-7-2-5-1-3Z" style="fill:var(--k)" opacity=".8"><animateTransform attributeName="transform" type="rotate" values="0 3 -4;-14 3 -4;0 3 -4" dur="1.1s" repeatCount="indefinite"/></path>' +
    '<path d="M3 4C0 11-6 12-8 9C-5 7-2 5-1 3Z" style="fill:var(--k)" opacity=".8"><animateTransform attributeName="transform" type="rotate" values="0 3 4;14 3 4;0 3 4" dur="1.1s" repeatCount="indefinite"/></path>' +
    '<path d="M16 0C13-7 2-8-13-2C-14-1-14 1-13 2C2 8 13 7 16 0Z" fill="#fff6ec"/>' +
    '<path d="M9-5.6C3-7.2-4-6.4-9-3C-3-2 4-3 9-5.6Z" style="fill:var(--k)"/><ellipse cx="-3" cy="3.2" rx="5.5" ry="2.3" style="fill:var(--k)"/><path d="M16 0C15-3 12-5 9-5C9-2 11 1 16 0Z" style="fill:var(--k2)"/><circle cx="12.4" cy="-2.2" r=".75" fill="#2b1d24"/>';
  const pondSvg = '<svg viewBox="0 0 260 96" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="jfx-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc4d2" stop-opacity=".28"/><stop offset=".5" stop-color="#5b97b3" stop-opacity=".46"/><stop offset="1" stop-color="#34607f" stop-opacity=".72"/></linearGradient><g id="jfx-koi">' + koiBody + '</g></defs>' +
    '<rect width="260" height="96" fill="url(#jfx-water)"/>' +
    '<g fill="none" stroke="#fff" stroke-width="1" opacity=".22"><path d="M-30 12Q-17 8-4 12T22 12T48 12T74 12T100 12T126 12T152 12T178 12T204 12T230 12T256 12T282 12"><animateTransform attributeName="transform" type="translate" values="0 0;26 0;0 0" dur="7s" repeatCount="indefinite"/></path><path d="M-30 86Q-17 82-4 86T22 86T48 86T74 86T100 86T126 86T152 86T178 86T204 86T230 86T256 86T282 86"><animateTransform attributeName="transform" type="translate" values="0 0;-26 0;0 0" dur="9s" repeatCount="indefinite"/></path></g>' +
    [[58, 30, 0], [196, 62, 1.6], [120, 78, 3.1]].map(r => '<circle cx="' + r[0] + '" cy="' + r[1] + '" r="2" fill="none" stroke="#fff"><animate attributeName="r" values="2;17" dur="4.6s" begin="' + r[2] + 's" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".55;0" dur="4.6s" begin="' + r[2] + 's" repeatCount="indefinite"/></circle>').join('') +
    '<g><ellipse cx="214" cy="24" rx="11" ry="7" fill="#6f9f78"/><path d="M214 24L225 21" stroke="#4f7d5e" stroke-width="1.5"/><g fill="#f8bfd2"><ellipse cx="214" cy="19" rx="2.2" ry="4.3"/><ellipse cx="209" cy="21" rx="2.2" ry="4.3" transform="rotate(-50 209 21)"/><ellipse cx="219" cy="21" rx="2.2" ry="4.3" transform="rotate(50 219 21)"/></g><circle cx="214" cy="21.5" r="1.8" fill="#f6d77f"/><animateTransform attributeName="transform" type="translate" values="0 0;1.5 1;0 0" dur="6s" repeatCount="indefinite"/></g>' +
    '<g><ellipse cx="30" cy="70" rx="9" ry="5.5" fill="#79a67f"/><path d="M30 70L38.5 67" stroke="#4f7d5e" stroke-width="1.4"/><animateTransform attributeName="transform" type="translate" values="0 0;-1.4 1;0 0" dur="7.5s" repeatCount="indefinite"/></g>' +
    '<g><use href="#jfx-koi" style="--k:#ec5a31;--k2:#d63a2b" transform="scale(1)"/><animateMotion dur="27s" repeatCount="indefinite" rotate="auto" path="M34 58C72 18 130 20 170 46S246 80 232 50S152 82 96 76S8 92 34 58Z"/></g>' +
    '<g><use href="#jfx-koi" style="--k:#f0a13c;--k2:#e0742e" transform="scale(.82)"/><animateMotion dur="35s" begin="-12s" repeatCount="indefinite" rotate="auto" path="M222 30C172 8 112 14 82 38S22 70 62 78S202 70 226 52S246 36 222 30Z"/></g>' +
    '<g fill="#f7b9cf" opacity=".9"><ellipse rx="3" ry="2"><animateMotion dur="19s" repeatCount="indefinite" path="M-6 40C50 20 120 60 270 36"/></ellipse><ellipse rx="2.6" ry="1.8"><animateMotion dur="25s" begin="-8s" repeatCount="indefinite" path="M270 70C190 88 80 52 -6 74"/></ellipse></g></svg>';

  function pond() {
    const sb = document.getElementById('sb');
    if (!sb || sb.querySelector('.jfx-pond') || !sb.children.length) return;
    const el = document.createElement('div');
    el.className = 'jfx-pond';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="jfx-fox-wrap">' + FOX + '</span>' + pondSvg;
    const foot = sb.querySelector('.sb-foot');
    foot ? sb.insertBefore(el, foot) : sb.append(el);
  }


  // ---------- 3b. Phố Edo hoàng hôn (lấy cảm hứng Wano): lâu đài, tháp chùa, torii, cầu vòm, mây ukiyo-e ----------
  function tiers(cx, base, n, w0, step, h, fill) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const w = w0 - i * step, y = base - i * h;
      d += '<path d="M' + (cx - w - 7) + ' ' + y + 'Q' + (cx - w - 3) + ' ' + (y - 3) + ' ' + (cx - w + 4) + ' ' + (y - 5) + 'L' + (cx + w - 4) + ' ' + (y - 5) + 'Q' + (cx + w + 3) + ' ' + (y - 3) + ' ' + (cx + w + 7) + ' ' + y + 'Z" fill="' + fill + '"/>' +
        '<rect x="' + (cx - w + 5) + '" y="' + (y - h + 1) + '" width="' + (2 * w - 10) + '" height="' + (h - 6) + '" fill="' + fill + '"/>';
    }
    return d;
  }
  function edoSvg() {
    const far = '#3b2948', near = '#2a1c37', gold = '#f4cd7e', red = '#d4503f';
    let windows = '';
    [[330, 77], [322, 77], [338, 77], [330, 62], [148, 88], [148, 74], [148, 60], [118, 96], [196, 96]].forEach((w, i) => {
      windows += '<rect x="' + w[0] + '" y="' + w[1] + '" width="3" height="4" fill="' + gold + '"><animate attributeName="opacity" values=".25;1;.25" dur="' + (3 + i % 4) + 's" begin="-' + i + 's" repeatCount="indefinite"/></rect>';
    });
    const cloud = y => '<path d="M0 ' + y + 'q9-13 22-5q9-10 22 0q12-9 22 3q10-8 20 1q12-10 22 2q11-8 22 2q9-9 20 0q12-10 24 1q10-7 20 2" fill="none" stroke="' + gold + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M8 ' + (y + 5) + 'q7-8 16-3q7-7 16 0M70 ' + (y + 5) + 'q7-8 16-3q7-7 16 0" fill="none" stroke="' + gold + '" stroke-width="1" opacity=".7"/>';
    return '<svg class="jfx-edo" viewBox="0 0 640 120" preserveAspectRatio="xMaxYMax meet" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="jfx-kumo jfx-kumo-a" opacity=".5">' + cloud(26) + '<g transform="translate(300 8)">' + cloud(26) + '</g></g>' +
      '<g class="jfx-kumo jfx-kumo-b" opacity=".32"><g transform="translate(40 36)">' + cloud(26) + '</g><g transform="translate(360 30)">' + cloud(26) + '</g></g>' +
      '<path d="M0 120V84Q60 44 120 82T250 72T380 80T520 62T640 84V120Z" fill="' + far + '" opacity=".85"/>' +
      '<g>' + tiers(148, 104, 5, 30, 4.5, 15, near) + '<path d="M148 24V12" stroke="' + gold + '" stroke-width="2"/></g>' +
      '<g><path d="M268 120L276 92H384L392 120Z" fill="' + near + '"/>' + tiers(330, 92, 3, 52, 11, 20, near) +
      '<path d="M300 52Q330 34 360 52Z" fill="' + near + '"/><path d="M322 36Q330 24 338 36" fill="none" stroke="' + gold + '" stroke-width="2.4"/><circle cx="321" cy="36" r="2.2" fill="' + gold + '"/><circle cx="339" cy="36" r="2.2" fill="' + gold + '"/></g>' +
      '<path d="M404 108Q440 66 476 108" fill="none" stroke="' + red + '" stroke-width="5"/><path d="M404 108H476" stroke="' + near + '" stroke-width="3"/>' +
      '<g><rect x="520" y="62" width="5" height="46" fill="' + red + '"/><rect x="560" y="62" width="5" height="46" fill="' + red + '"/><path d="M510 60Q542 52 575 60V68H510Z" fill="' + red + '"/><rect x="518" y="74" width="54" height="4" fill="' + red + '"/></g>' +
      '<path d="M0 120V104Q40 96 80 106T170 104T300 108T640 106V120Z" fill="' + near + '"/>' +
      '<g class="jfx-sakura"><path d="M584 120C586 96 590 88 596 72" stroke="' + near + '" stroke-width="5" fill="none"/>' +
      [[592, 64, 16], [604, 74, 13], [580, 76, 12], [598, 54, 11], [612, 62, 10]].map(c => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#f6bcd2" opacity=".85"/>').join('') + '</g>' +
      windows + '</svg>';
  }

  // ---------- 3. Hero: sóng seigaiha trôi + ánh sáng quét ----------
  const HERO = '.neo-hero,.flow-feature-hero,.wj-collection-hero,.quest-hero,.page-h.flow-hero-heading';
  const CAT = `<svg class="jfx-cat" viewBox="0 0 64 52" aria-hidden="true"><g class="jfx-cat-b">
<path class="jfx-scarf" d="M38 20 C28 18 20 24 8 20 C16 28 26 24 38 27 Z" fill="#d8344b"/>
<g class="jfx-leg jfx-l1"><rect x="24" y="36" width="6" height="12" rx="3" fill="#1d2142"/></g>
<g class="jfx-leg jfx-l2"><rect x="38" y="36" width="6" height="12" rx="3" fill="#1d2142"/></g>
<path d="M22 22 Q34 16 46 24 L46 40 Q34 44 22 40 Z" fill="#2b3160"/>
<path d="M22 30 Q10 28 6 16" stroke="#2b3160" stroke-width="5" fill="none" stroke-linecap="round" class="jfx-tail"/>
<rect x="22" y="31" width="24" height="3" fill="#d8344b"/>
<g class="jfx-leg jfx-l3"><rect x="30" y="36" width="6" height="12" rx="3" fill="#2b3160"/></g>
<path d="M36 8 L40 -1 L47 6 Q52 8 54 16 Q54 25 45 27 L36 27 Q28 25 28 16 Q29 10 36 8 Z" fill="#2b3160"/>
<path d="M35 5 L37 -2 L42 4 Z" fill="#2b3160"/>
<rect x="31" y="13" width="23" height="8" rx="4" fill="#f4dcc0"/>
<ellipse cx="38" cy="17" rx="2.1" ry="2.6" fill="#1a1a2e"/><ellipse cx="48" cy="17" rx="2.1" ry="2.6" fill="#1a1a2e"/>
<circle cx="38.7" cy="16.2" r=".7" fill="#fff"/><circle cx="48.7" cy="16.2" r=".7" fill="#fff"/>
<path d="M30 11 L54 11" stroke="#d8344b" stroke-width="2.6"/>
<path d="M30 11 Q22 8 16 12 Q22 15 30 14 Z" fill="#d8344b"/>
</g></svg>`;
  const FOX = `<svg class="jfx-fox" viewBox="0 0 70 70" aria-hidden="true">
<g class="jfx-fox-tail"><path d="M48 58 Q70 54 66 30 Q58 44 44 46 Z" fill="#f08a3c"/><path d="M62 38 Q67 32 66 30 Q58 36 56 42 Z" fill="#fff6e8"/></g>
<path d="M20 66 Q18 44 34 40 Q50 44 48 66 Z" fill="#f08a3c"/>
<path d="M28 66 Q34 50 40 66 Z" fill="#fff6e8"/>
<path d="M18 30 L14 8 L30 18 L40 18 L56 8 L52 30 Q50 46 34 46 Q20 46 18 30 Z" fill="#f08a3c"/>
<path d="M17 12 L21 22 L26 18 Z M53 12 L49 22 L44 18 Z" fill="#2b1b2e"/>
<path d="M24 34 Q34 30 46 34 Q42 46 34 46 Q26 46 24 34 Z" fill="#fff6e8"/>
<path class="jfx-fox-eye" d="M24 28 Q28 24 31 28 M39 28 Q42 24 46 28" stroke="#2b1b2e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M32 36 L36 36 L34 39 Z" fill="#2b1b2e"/>
<path d="M27 26 L31 24 M43 26 L39 24" stroke="#d8344b" stroke-width="2" stroke-linecap="round"/>
<path d="M30 12 Q34 9 38 12" stroke="#d8344b" stroke-width="2" fill="none"/>
</svg>`;

  function decorateHeroes() {
    document.querySelectorAll('#view ' + HERO.split(',').join(',#view ')).forEach(h => {
      if (h.querySelector(':scope > .jfx-hero-fx')) return;
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      const fx = document.createElement('div');
      fx.className = 'jfx-hero-fx';
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<i class="jfx-waves"></i><i class="jfx-sheen"></i>';
      h.append(fx);
    });
  }

  // ---------- 4. Hoa anh đào: nổ khi bấm + vệt theo chuột ----------
  let live = 0;
  function petal(cls, x, y, vars, life) {
    if (live > 40) return;
    const p = document.createElement('i');
    p.className = cls;
    p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;' + vars;
    live++;
    document.body.append(p);
    setTimeout(() => { p.remove(); live--; }, life);
  }
  function burst(x, y) {
    const r = document.createElement('i');
    r.className = 'jfx-ripple';
    r.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
    document.body.append(r);
    setTimeout(() => r.remove(), 900);
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(30, 78), t = rnd(700, 1150);
      petal('jfx-burst', x, y, '--dx:' + (Math.cos(a) * d).toFixed(0) + 'px;--dy:' + (Math.sin(a) * d - rnd(8, 28)).toFixed(0) + 'px;--rot:' + rnd(-280, 280).toFixed(0) + 'deg;--s:' + rnd(7, 13).toFixed(0) + 'px;--t:' + t.toFixed(0) + 'ms', t + 60);
    }
  }
  function bindPointer() {
    document.addEventListener('pointerdown', e => {
      if (off() || e.button !== 0) return;
      const t = e.target;
      if (!t.closest || t.closest('input,textarea,select,[contenteditable]')) return;
      if (!t.closest('a,button,.btn,summary,[role=button],[data-nav]')) return;
      burst(e.clientX, e.clientY);
    }, { passive: true });
    let last = 0, lx = 0, ly = 0;
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || off()) return;
      const n = performance.now();
      if (n - last < 110 || Math.hypot(e.clientX - lx, e.clientY - ly) < 34) return;
      last = n; lx = e.clientX; ly = e.clientY;
      const t = rnd(1300, 1900);
      petal('jfx-trail', e.clientX + rnd(-6, 6), e.clientY + rnd(-6, 6), '--s:' + rnd(5, 8).toFixed(0) + 'px;--dx:' + rnd(-26, 26).toFixed(0) + 'px;--rot:' + rnd(-200, 200).toFixed(0) + 'deg;--t:' + t.toFixed(0) + 'ms', t + 60);
    }, { passive: true });
  }

  // ---------- 5. Cửa shoji trượt mở khi chuyển trang ----------
  function shoji() {
    const el = document.createElement('div');
    el.className = 'jfx-shoji';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i><i></i>';
    document.body.append(el);
    const path = () => location.hash.split('?')[0];
    let prev = path();
    window.addEventListener('hashchange', () => {
      const now = path();
      const moved = now !== prev && now.indexOf('#/') === 0;
      prev = now;
      if (!moved || off()) return;
      el.classList.remove('go');
      void el.offsetWidth;
      el.classList.add('go');
    });
    el.addEventListener('animationend', e => { if (e.target === el.lastElementChild) el.classList.remove('go'); });
  }


  function skinBtn() {
    const foot = document.querySelector('#sb .sb-foot');
    if (!foot || foot.querySelector('.jfx-skin')) return;
    const order = ['candy', 'fluid', 'wano', 'crimson', 'ninja'], names = { candy: 'Kẹo bông (sáng)', fluid: 'Fluid Studio', wano: 'Wano pixel', crimson: 'Trăng đỏ', ninja: 'Ninja pixel' };
    const d = document.documentElement.dataset.skin;
    const cur = order.indexOf(d) >= 0 ? d : 'candy';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn ghost jfx-skin';
    b.innerHTML = '<span aria-hidden="true">◐</span><span>Chủ đề: ' + names[cur] + '</span>';
    b.title = 'Đổi sang chủ đề ' + names[next];
    b.addEventListener('click', () => {
      try { localStorage.setItem('flow-skin', next); } catch (e) { /* bỏ qua */ }
      location.reload();
    });
    foot.prepend(b);
  }
  function sbExtras() { pond(); skinBtn(); }

  function init() {
    ambient();
    sbExtras();
    decorateHeroes();
    shoji();
    bindPointer();
    const sb = document.getElementById('sb');
    if (sb) new MutationObserver(sbExtras).observe(sb, { childList: true });
    const view = document.getElementById('view');
    if (view) new MutationObserver(decorateHeroes).observe(view, { childList: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
