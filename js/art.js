/* MUNCHD. treat illustrations: little SVG drawings, one per treat.
   Swap any treat for a real photo later by giving it `photo: 'img/…'` in menu.js. */
(function () {
  'use strict';
  let uid = 0;
  const C = {
    d: '#2A1008', d2: '#3A170B', m: '#55260F', m2: '#6E3A1F', l: '#8E5634', hl: '#B97E52',
    car: '#D9A15E', bisc: '#C47A3A', biscD: '#A45F27', biscL: '#E3A867',
    cream: '#F1E4D1', white: '#F6EEE2', pink: '#EF5F92', green: '#6CC25A', yellow: '#F6D365',
    blue: '#6BB7E8', red: '#E2483F', orange: '#F08A3C', amber: '#C77A2E',
    lid: '#3F8738', lid2: '#2F6E2A', lidhi: '#63B455', gold: '#C9A15B', latte: '#CDB497', ink: '#3F1909'
  };
  const f = (n) => (Math.round(n * 10) / 10).toString();

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

  function shadow(u, cx = 100, cy = 176, rx = 72, ry = 11) {
    return `<radialGradient id="sh${u}"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#sh${u})"/>`;
  }

  function sticker(cx, cy, r, fill = C.cream) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-opacity=".12"/>` +
      `<text x="${cx}" y="${f(cy + r * 0.14)}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="${f(r * 0.4)}" textLength="${f(r * 1.5)}" lengthAdjust="spacingAndGlyphs" fill="${C.ink}">MUNCHD.</text>`;
  }

  /* ---------- brownie ---------- */
  function slab(x, y, w, h, u, r) {
    const dx = 16, dy = -11;
    let s = '';
    s += `<path d="M${x + w} ${y} L${x + w + dx} ${y + dy} V${y + dy + h - 4} Q${x + w + dx} ${y + dy + h} ${x + w + dx - 4} ${y + dy + h + 2} L${x + w} ${y + h} Z" fill="${C.d}"/>`;
    s += `<path d="M${x} ${y} H${x + w} V${y + h - 5} Q${x + w} ${y + h} ${x + w - 5} ${y + h} H${x + 5} Q${x} ${y + h} ${x} ${y + h - 5} Z" fill="url(#fr${u})"/>`;
    for (let i = 0; i < 16; i++) {
      s += `<circle cx="${f(x + 6 + r() * (w - 12))}" cy="${f(y + 6 + r() * (h - 11))}" r="${f(0.9 + r() * 2.1)}" fill="${r() < 0.62 ? C.d : C.hl}" opacity="${f(0.35 + r() * 0.45)}"/>`;
    }
    s += `<path d="M${x} ${y} L${x + dx} ${y + dy} H${x + w + dx} L${x + w} ${y} Z" fill="url(#tp${u})"/>`;
    for (let i = 0; i < 6; i++) {
      const sx = x + 8 + r() * (w - 6), sy = y - 2 - r() * 7;
      s += `<path d="M${f(sx)} ${f(sy)} l${f(4 + r() * 7)} ${f(-1.5 - r() * 2.5)} l${f(3 + r() * 6)} ${f(1 + r() * 2)}" stroke="${C.hl}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }
    s += `<path d="M${x + 3} ${y + 0.8} H${x + w - 3}" stroke="${C.hl}" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>`;
    return s;
  }
  function brownie(u, r, top, bare) {
    let s = `<linearGradient id="fr${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.m2}"/><stop offset="1" stop-color="${C.m}"/></linearGradient>` +
      `<linearGradient id="tp${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.l}"/><stop offset="1" stop-color="${C.m2}"/></linearGradient>`;
    if (!bare) s += shadow(u, 104, 162, 78, 10);
    s += slab(32, 120, 112, 36, u, r);
    s += slab(46, 84, 98, 34, u, r);
    if (top === 'biscoff') {
      s += `<path d="M54 80 q9 -7 18 0 t18 0 t18 0 t18 0 t14 -2" stroke="${C.bisc}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        `<path d="M55 78.5 q9 -7 18 0 t18 0 t18 0 t18 0" stroke="${C.biscL}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>`;
      s += `<g transform="rotate(-16 108 56)"><rect x="84" y="40" width="50" height="32" rx="5" fill="${C.bisc}"/>` +
        `<rect x="84" y="40" width="50" height="32" rx="5" fill="none" stroke="${C.biscD}" stroke-width="2.4" stroke-dasharray="3 2.2"/>` +
        `<rect x="90" y="46" width="38" height="20" rx="3" fill="none" stroke="${C.biscL}" stroke-width="1" opacity=".7"/>` +
        [0, 1, 2].map(i => `<circle cx="${97 + i * 12}" cy="56" r="1.4" fill="${C.biscD}"/>`).join('') + `</g>`;
      for (let i = 0; i < 7; i++) s += `<rect x="${f(60 + r() * 80)}" y="${f(72 + r() * 8)}" width="${f(2 + r() * 3)}" height="${f(2 + r() * 2.4)}" rx=".7" fill="${r() < .5 ? C.bisc : C.biscL}"/>`;
    } else if (top === 'triple') {
      const chunks = [[C.white, 66, 76], [C.l, 84, 79], [C.d, 102, 75], [C.white, 120, 79], [C.l, 136, 75], [C.d, 75, 81], [C.white, 110, 82]];
      chunks.forEach(([c, cx, cy]) => {
        s += `<path d="M${cx - 5} ${cy} l${f(3 + r() * 2)} ${f(-4 - r() * 2)} l${f(6 + r() * 2)} ${f(1 + r())} l${f(-1 - r())} ${f(5 + r())} Z" fill="${c}"/>`;
      });
      s += `<path d="M52 92 L60 80 L68 94 L78 79 L88 95 L98 79 L108 95 L118 79 L128 95 L138 80 L146 92" stroke="${C.white}" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>`;
    } else {
      s += `<path d="M64 78 q6 -3 12 0" stroke="${C.hl}" stroke-width="1.4" fill="none" opacity=".7"/>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${f(62 + r() * 76)}" cy="${f(74 + r() * 8)}" r="1.1" fill="${C.white}" opacity=".85"/>`;
    }
    return s;
  }

  /* ---------- bonbons ---------- */
  function bonbon(cx, cy, k, u, r) {
    let o = `<path d="M${f(cx - 25 * k)} ${cy} L${f(cx - 19 * k)} ${f(cy + 22 * k)} H${f(cx + 19 * k)} L${f(cx + 25 * k)} ${cy} Z" fill="${C.l}"/>`;
    for (let i = -3; i <= 3; i++) o += `<path d="M${f(cx + i * 6.8 * k)} ${cy} L${f(cx + i * 5.3 * k)} ${f(cy + 22 * k)}" stroke="${C.m2}" stroke-width="1.5"/>`;
    o += `<path d="M${f(cx - 25 * k)} ${f(cy + 2 * k)} C${f(cx - 25 * k)} ${f(cy - 28 * k)} ${f(cx + 25 * k)} ${f(cy - 28 * k)} ${f(cx + 25 * k)} ${f(cy + 2 * k)} Z" fill="url(#dm${u})"/>`;
    o += `<ellipse cx="${f(cx - 9 * k)}" cy="${f(cy - 13 * k)}" rx="${f(6.5 * k)}" ry="${f(3.2 * k)}" fill="#fff" opacity=".3" transform="rotate(-28 ${f(cx - 9 * k)} ${f(cy - 13 * k)})"/>`;
    o += `<path d="M${f(cx - 15 * k)} ${f(cy - 9 * k)} q${f(7.5 * k)} ${f(-9 * k)} ${f(15 * k)} 0 t${f(15 * k)} 0" stroke="${C.car}" stroke-width="${f(3.2 * k)}" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) o += `<rect x="${f(cx - 11 * k + r() * 22 * k)}" y="${f(cy - 18 * k + r() * 7 * k)}" width="${f(2 + r() * 2.4)}" height="${f(1.8 + r() * 2)}" rx=".6" fill="${r() < .5 ? C.bisc : C.biscL}"/>`;
    return o;
  }
  function bonbons(u, r) {
    let s = `<radialGradient id="dm${u}" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="${C.l}"/><stop offset=".55" stop-color="${C.m}"/><stop offset="1" stop-color="${C.d}"/></radialGradient>`;
    s += shadow(u, 100, 162, 76, 10);
    s += bonbon(100, 98, 1, u, r) + bonbon(62, 132, 1.08, u, r) + bonbon(138, 132, 1.08, u, r);
    return s;
  }

  /* ---------- donut in a market bag ---------- */
  function donut(u, r) {
    let s = `<linearGradient id="dg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D79A62"/><stop offset="1" stop-color="#A9683A"/></linearGradient>` +
      `<radialGradient id="cc${u}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="${C.m2}"/><stop offset=".6" stop-color="${C.d2}"/><stop offset="1" stop-color="${C.d}"/></radialGradient>`;
    s += shadow(u, 100, 170, 72, 10);
    s += `<path d="M30 52 L38 44 L46 52 L54 44 L62 52 L70 44 L78 52 L86 44 L94 52 L102 44 L110 52 L118 44 L126 52 L134 44 L142 52 L150 44 L158 52 L166 44 L170 50 V160 Q170 170 160 170 H40 Q30 170 30 160 Z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".38" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<path d="M100 132 m-56 0 a56 34 0 1 0 112 0 a56 34 0 1 0 -112 0 Z M100 127 m-15 0 a15 8.5 0 1 1 30 0 a15 8.5 0 1 1 -30 0 Z" fill="url(#dg${u})" fill-rule="evenodd"/>`;
    s += `<path d="M100 124 m-52 0 a52 29 0 1 0 104 0 a52 29 0 1 0 -104 0 Z M100 124 m-17 0 a17 9.5 0 1 1 34 0 a17 9.5 0 1 1 -34 0 Z" fill="url(#cc${u})" fill-rule="evenodd"/>`;
    [[62, 148, 7], [84, 152, 5], [122, 151, 6], [143, 144, 5]].forEach(([x, y, rr]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr + 2}" fill="${C.d2}"/>`; });
    s += `<ellipse cx="100" cy="126" rx="14" ry="7.5" fill="${C.d}" opacity=".9"/>`;
    s += `<path d="M58 114 q16 -16 44 -17" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".22"/>`;
    const cols = [C.pink, C.yellow, C.blue, C.green, C.white, C.pink, C.yellow];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, rad = 0.45 + r() * 0.5;
      const x = 100 + Math.cos(a) * 47 * rad, y = 123 + Math.sin(a) * 25 * rad;
      if (Math.abs(x - 100) < 19 && Math.abs(y - 124) < 11) continue;
      s += `<rect x="${f(x - 3)}" y="${f(y - 1)}" width="6" height="2.2" rx="1.1" fill="${cols[i % cols.length]}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`;
    }
    s += `<path d="M44 64 L62 150 M150 60 L160 120" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-linecap="round"/>`;
    s += sticker(138, 74, 17);
    return s;
  }

  /* ---------- six-bonbon box ---------- */
  function box6(u, r) {
    let s = shadow(u, 100, 172, 80, 10);
    s += `<g transform="rotate(-6 100 64)"><rect x="34" y="26" width="132" height="70" rx="10" fill="${C.d2}" stroke="${C.gold}" stroke-width="2"/>` +
      `<rect x="90" y="26" width="20" height="70" fill="${C.cream}" opacity=".92"/>` + sticker(100, 60, 14, C.latte) + `</g>`;
    s += `<rect x="22" y="88" width="156" height="82" rx="14" fill="${C.d}" stroke="${C.gold}" stroke-width="2"/>`;
    s += `<rect x="30" y="96" width="140" height="66" rx="10" fill="#160702"/>`;
    const styles = [
      [C.d, 'gold'], [C.l, 'stripe'], [C.white, 'pink'],
      ['#D9577F', 'gloss'], [C.m2, 'crumb'], [C.d2, 'caramel']
    ];
    const pos = [[56, 114], [100, 114], [144, 114], [56, 146], [100, 146], [144, 146]];
    pos.forEach(([cx, cy], i) => {
      const [col, deco] = styles[i];
      s += `<ellipse cx="${cx}" cy="${cy + 3}" rx="19" ry="13" fill="#0B0301"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="14" fill="${col}"/>`;
      if (deco === 'gold') for (let j = 0; j < 5; j++) s += `<circle cx="${f(cx - 7 + r() * 14)}" cy="${f(cy - 7 + r() * 10)}" r="1.2" fill="${C.gold}"/>`;
      if (deco === 'stripe') s += `<path d="M${cx - 9} ${cy - 3} l18 -5 M${cx - 9} ${cy + 3} l18 -5" stroke="${C.white}" stroke-width="2" stroke-linecap="round"/>`;
      if (deco === 'pink') for (let j = 0; j < 7; j++) s += `<circle cx="${f(cx - 8 + r() * 16)}" cy="${f(cy - 8 + r() * 12)}" r="1.1" fill="${C.pink}"/>`;
      if (deco === 'crumb') for (let j = 0; j < 5; j++) s += `<rect x="${f(cx - 7 + r() * 13)}" y="${f(cy - 8 + r() * 9)}" width="2.6" height="2.2" rx=".6" fill="${C.biscL}"/>`;
      if (deco === 'caramel') s += `<path d="M${cx - 8} ${cy - 2} q4 -6 8 0 t8 0" stroke="${C.car}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      s += `<ellipse cx="${cx - 5}" cy="${cy - 6}" rx="4.5" ry="2.4" fill="#fff" opacity="${deco === 'pink' ? .5 : .28}" transform="rotate(-30 ${cx - 5} ${cy - 6})"/>`;
    });
    return s;
  }

  /* ---------- sweet bottle ---------- */
  const MIXES = {
    fizzy: [C.pink, C.blue, C.pink, '#B58BE0', C.blue, C.white],
    sour: [C.green, C.yellow, C.red, C.orange, C.green, C.yellow],
    classic: [C.amber, C.red, C.orange, C.yellow, C.green, C.pink, C.amber]
  };
  function bottleBody(u, r, mixName) {
    const cols = MIXES[mixName] || MIXES.classic.concat(MIXES.fizzy);
    const outline = 'M80 56 V44 H120 V56 C120 64 150 66 150 84 V152 Q150 168 134 168 H66 Q50 168 50 152 V84 C50 66 80 64 80 56 Z';
    let s = `<clipPath id="cl${u}"><path d="${outline}"/></clipPath>`;
    s += `<path d="${outline}" fill="#fff" fill-opacity=".1"/>`;
    s += `<g clip-path="url(#cl${u})">`;
    const pieces = [];
    for (let i = 0; i < 64; i++) pieces.push({ x: 52 + r() * 96, y: 74 + r() * 94, t: Math.floor(r() * 4), c: cols[Math.floor(r() * cols.length)], a: Math.round(r() * 180) });
    pieces.sort((a, b) => a.y - b.y);
    for (const p of pieces) {
      const tr = `transform="rotate(${p.a} ${f(p.x)} ${f(p.y)})"`;
      if (p.t === 0) s += `<rect x="${f(p.x - 8)}" y="${f(p.y - 3.5)}" width="16" height="7" rx="3.5" fill="${p.c}" ${tr}/><rect x="${f(p.x - 8)}" y="${f(p.y - 3.5)}" width="7" height="7" rx="3.5" fill="#fff" opacity=".28" ${tr}/>`;
      else if (p.t === 1) s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="5.5" fill="none" stroke="${p.c}" stroke-width="3.8"/>`;
      else if (p.t === 2) s += `<rect x="${f(p.x - 10)}" y="${f(p.y - 2.6)}" width="20" height="5.2" rx="1.6" fill="${p.c}" ${tr}/><rect x="${f(p.x - 10)}" y="${f(p.y - 0.2)}" width="20" height="2" fill="#fff" opacity=".45" ${tr}/>`;
      else s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="5" ry="6.6" fill="${p.c}"/><circle cx="${f(p.x)}" cy="${f(p.y - 7.6)}" r="3.8" fill="${p.c}"/>`;
      if (r() < 0.5) s += `<circle cx="${f(p.x + 2)}" cy="${f(p.y - 2)}" r=".9" fill="#fff" opacity=".8"/>`;
    }
    s += `</g>`;
    s += `<path d="${outline}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2"/>`;
    s += `<path d="M58 92 V150" stroke="#fff" stroke-opacity=".38" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<path d="M88 60 q-14 6 -26 16" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="75" y="24" width="50" height="22" rx="5" fill="${C.lid}"/>`;
    for (let x = 79; x <= 121; x += 3.2) s += `<path d="M${f(x)} 26 V44" stroke="${C.lid2}" stroke-width="1.3"/>`;
    s += `<rect x="75" y="24" width="50" height="5" rx="2.5" fill="${C.lidhi}" opacity=".9"/>`;
    s += sticker(100, 122, 20);
    return s;
  }
  function bottle(u, r, mini, mix) {
    let s = shadow(u, 100, 170, 60, 9);
    const body = bottleBody(u, r, mix);
    s += mini ? `<g transform="translate(100 170) scale(.8) translate(-100 -170)">${body}</g>` : body;
    return s;
  }

  /* ---------- launch box (drop 001) ---------- */
  function launch(u, r) {
    let s = shadow(u, 102, 170, 80, 11);
    s += `<path d="M140 92 L166 70 V146 L140 168 Z" fill="#2E1208"/>`;
    s += `<path d="M34 92 L60 70 H166 L140 92 Z" fill="#6B3A22"/>`;
    s += `<rect x="34" y="92" width="106" height="76" rx="3" fill="#4A1F0E"/>`;
    s += `<path d="M34 92 H140" stroke="${C.hl}" stroke-opacity=".6" stroke-width="1.5"/>`;
    s += `<rect x="34" y="118" width="106" height="24" fill="${C.cream}"/>`;
    s += `<path d="M140 118 L166 96 V120 L140 142 Z" fill="#D8C7AE"/>`;
    s += `<path d="M80 92 L106 70 H118 L92 92 Z" fill="${C.cream}" opacity=".95"/>`;
    s += sticker(86, 130, 18, C.latte);
    s += `<path d="M156 78 C170 84 176 96 170 108" stroke="${C.cream}" stroke-width="1.4" fill="none"/>`;
    s += `<g transform="rotate(14 172 118)"><path d="M160 108 H186 V130 H160 L154 119 Z" fill="${C.cream}"/><circle cx="159" cy="119" r="1.8" fill="#2E1208"/>` +
      `<text x="172" y="123.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="700" font-size="11" fill="${C.ink}">001</text></g>`;
    const star = (x, y, k, c) => `<path d="M${x} ${y - 7 * k} Q${x} ${y} ${x + 7 * k} ${y} Q${x} ${y} ${x} ${y + 7 * k} Q${x} ${y} ${x - 7 * k} ${y} Q${x} ${y} ${x} ${y - 7 * k} Z" fill="${c}"/>`;
    s += star(40, 54, 1.2, C.car) + star(178, 46, .9, C.pink) + star(24, 126, .8, C.car) + star(120, 40, .7, C.cream);
    return s;
  }

  /* ---------- bundle ---------- */
  function treat(u, r) {
    let s = shadow(u, 100, 170, 84, 11);
    s += `<g transform="translate(-14 22) scale(.78)">${brownie(u, r, 'plain', true)}</g>`;
    s += `<g transform="translate(78 42) scale(.62)">${bottleBody(u + 'b', r, 'fizzy')}</g>`;
    return s;
  }

  /* ---------- party box ---------- */
  function party(u, r) {
    let s = shadow(u, 100, 172, 82, 11);
    s += `<rect x="28" y="120" width="144" height="50" rx="8" fill="${C.ink}"/><path d="M28 132 H172" stroke="${C.hl}" stroke-opacity=".5"/>`;
    s += `<g transform="rotate(-3 100 100)"><rect x="42" y="84" width="116" height="38" rx="7" fill="#6B3A22"/><rect x="92" y="84" width="16" height="38" fill="${C.cream}"/></g>`;
    s += `<g transform="rotate(4 100 66)"><rect x="58" y="50" width="84" height="34" rx="7" fill="${C.l}"/><rect x="58" y="62" width="84" height="10" fill="${C.pink}"/>` +
      `<path d="M100 50 C86 32 72 40 84 50 Z M100 50 C114 32 128 40 116 50 Z" fill="${C.pink}"/><circle cx="100" cy="50" r="5" fill="#D9457A"/></g>`;
    s += sticker(100, 146, 15, C.latte);
    const cols = [C.pink, C.yellow, C.blue, C.green, C.cream];
    for (let i = 0; i < 22; i++) {
      const x = 14 + r() * 172, y = 14 + r() * 100;
      if (x > 50 && x < 150 && y > 40) continue;
      s += `<rect x="${f(x)}" y="${f(y)}" width="7" height="2.6" rx="1.3" fill="${cols[i % cols.length]}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`;
    }
    return s;
  }

  function draw(kind, opts) {
    const u = 'm' + (++uid);
    const r = rng(hash(kind + (opts && opts.seed || '')));
    let body = '';
    switch (kind) {
      case 'brownie': body = brownie(u, r, 'plain'); break;
      case 'brownie-biscoff': body = brownie(u, r, 'biscoff'); break;
      case 'brownie-triple': body = brownie(u, r, 'triple'); break;
      case 'bonbons': body = bonbons(u, r); break;
      case 'donut': body = donut(u, r); break;
      case 'box6': body = box6(u, r); break;
      case 'bottle': body = bottle(u, r, false); break;
      case 'bottle-mini': body = bottle(u, r, true, 'sour'); break;
      case 'launch': body = launch(u, r); break;
      case 'treat': body = treat(u, r); break;
      case 'party': body = party(u, r); break;
      default: body = bonbons(u, r);
    }
    const vb = { 'brownie': '12 28 176 168', 'brownie-biscoff': '12 22 176 172', 'brownie-triple': '12 26 176 170', 'bonbons': '22 44 156 150', 'donut': '14 30 172 160', 'treat': '6 38 188 156', 'bottle-mini': '20 28 160 162' }[kind] || '0 0 200 200';
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  /* small sweets for the logo easter egg */
  function sweet(i) {
    const cols = [C.pink, C.green, C.yellow, C.blue, C.orange, C.red];
    const c = cols[i % cols.length];
    const shapes = [
      `<rect x="2" y="9" width="28" height="12" rx="6" fill="${c}"/><rect x="2" y="9" width="12" height="12" rx="6" fill="#fff" opacity=".3"/>`,
      `<circle cx="16" cy="16" r="10" fill="none" stroke="${c}" stroke-width="6"/>`,
      `<ellipse cx="16" cy="19" rx="8" ry="10" fill="${c}"/><circle cx="16" cy="7" r="6" fill="${c}"/>`,
      `<circle cx="16" cy="16" r="12" fill="${C.m2}"/><path d="M8 14 q4 -5 8 0 t8 0" stroke="${C.car}" stroke-width="2.6" fill="none"/>`
    ];
    return `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">${shapes[i % shapes.length]}</svg>`;
  }

  window.MunchdArt = { draw, sweet };
})();
