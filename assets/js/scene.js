// Draws the tree, the right-hand corner of the room and the gift boxes.
const Scene = (() => {
  const COLORS = ['#ff5a68', '#ffd35a', '#6fd0ff', '#ff9ad5', '#9dff9a'];
  const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const bauble = (x, y, r, fill) =>
    `<rect x="${x - 2.5}" y="${y - r - 4}" width="5" height="5" fill="#f4c45c"/>${circle(x, y, r, fill)}${circle(x - r / 3, y - r / 3, r / 4, '#ffffffaa')}`;

  // Positions of the 12 progress lights, listed bottom to top.
  const LIGHTS = [[62,338],[238,334],[150,354],[104,306],[204,298],[76,262],[164,256],[222,250],[116,206],[190,188],[128,140],[160,96]];

  function tree(goal) {
    const tier = (top, bottom, half, fill) => {
      // scalloped lower edge
      let d = `M150 ${top}Q${150 + half * .35} ${top + (bottom - top) * .65} ${150 + half} ${bottom}`;
      const step = half / 3;
      for (let i = 0; i < 6; i++) {
        const x = 150 + half - step * (i + 1);
        d += `Q${x + step / 2} ${bottom + 20} ${x} ${bottom + (i === 5 ? 0 : 5)}`;
      }
      return `<path d="${d}Q${150 - half * .35} ${top + (bottom - top) * .65} 150 ${top}Z" fill="${fill}"/>`;
    };
    let s = `<rect x="130" y="370" width="40" height="42" fill="#5b3418"/><path d="M98 402h104l-13 36h-78Z" fill="#c8323f"/><path d="M98 402h104v11H98Z" fill="#f4c45c"/>`;
    s += tier(182, 370, 142, '#14482f') + tier(122, 298, 120, '#1a5c3b') + tier(72, 226, 96, '#22744a') + tier(34, 148, 68, '#2c8c59');
    s += `<g fill="none" stroke-linecap="round"><path d="M112 118Q150 150 196 122M84 192Q150 240 228 196M60 262Q150 320 246 266M36 336Q150 398 268 338" stroke="#f4c45c" stroke-width="5" stroke-dasharray="1 7"/></g>`;
    [[150,78,7],[122,128,8],[178,134,8],[100,188,9],[152,174,9],[198,212,9],[130,240,10],[92,234,8],[186,278,10],[134,294,9],[64,300,9],[240,292,8],[96,354,10],[190,346,10],[232,362,8],[40,356,8],[148,120,6],[214,330,7]]
      .forEach(([x, y, r], i) => { s += bauble(x, y, r, ['#d9404d', '#e8b53c', '#4f9fe0', '#e47ac0', '#e9edf5'][i % 5]); });
    [[78,318],[212,226],[112,164],[168,322]].forEach(([x, y]) => {
      s += `<path d="M${x} ${y + 20}V${y}q0-9 9-9t9 9" fill="none" stroke="#fdf8ee" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y + 20}V${y}q0-9 9-9t9 9" fill="none" stroke="#d9404d" stroke-width="6" stroke-dasharray="5 6"/>`;
    });
    // progress lights
    for (let i = 0; i < goal; i++) {
      const [x, y] = LIGHTS[i];
      s += `<g class="treelight" style="--c:${COLORS[i % 5]}">${circle(x, y, 17, COLORS[i % 5], 'class="halo"')}<rect x="${x - 3}" y="${y - 12}" width="6" height="6" fill="#8a7a50"/>${circle(x, y, 8, '#41584c', 'class="lamp"')}${circle(x - 2.5, y - 2.5, 2, '#ffffff99')}</g>`;
    }
    s += `<path id="star" d="M150 0l11 25 27 2-21 18 7 27-24-15-24 15 7-27-21-18 27-2Z" stroke="#b8933f" stroke-width="2"/>`;
    return s;
  }

  // Fireplace, wreath, stockings, candles, hanging baubles, garland and presents.
  function hearth() {
    let s = '';
    [[40, 46, '#d9404d'], [220, 30, '#4f9fe0'], [190, 62, '#e8b53c']].forEach(([x, y, c], i) => {
      s += `<g class="swing" style="animation-delay:-${i}s"><path d="M${x} 0V${y}" stroke="#f4c45c" stroke-width="1.5"/>${bauble(x, y + 14, 13, c)}</g>`;
    });
    s += `<circle cx="130" cy="96" r="40" fill="none" stroke="#1f6b45" stroke-width="22"/><circle cx="130" cy="96" r="40" fill="none" stroke="#2c8c59" stroke-width="12" stroke-dasharray="6 8"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += circle(130 + 40 * Math.cos(a), 96 + 40 * Math.sin(a), 5, COLORS[i % 5], `class="bulb" style="animation-delay:-${i * .3}s"`); }
    s += `<path d="M130 132l-24 22 5-24ZM130 132l24 22-5-24Z" fill="#c8323f"/>${circle(130, 134, 8, '#c8323f')}`;
    s += `<rect x="30" y="206" width="200" height="214" fill="#9a4a38"/><path d="M30 236h200M30 266h200M30 296h200M30 326h200M30 356h200M30 386h200" stroke="#6e3024" stroke-width="3"/>`;
    s += `<rect x="12" y="192" width="236" height="22" rx="4" fill="#6b3f26"/>`;
    // candles
    [[30, 40], [52, 26], [210, 32], [230, 46]].forEach(([x, h], i) => {
      s += `${circle(x, 192 - h - 9, 15, '#ffcf6b', `opacity=".3" class="bulb" style="animation-delay:-${i * .4}s"`)}<rect x="${x - 7}" y="${192 - h}" width="14" height="${h}" rx="2" fill="#f7ecd8"/><path class="flame" style="animation-delay:-${i * .13}s" d="M${x} ${192 - h - 18}q9 12 0 17q-9-5 0-17Z" fill="#ffb53c"/>`;
    });
    // nutcracker
    s += `<g><rect x="118" y="160" width="24" height="24" fill="#c8323f"/><path d="M120 184v8h8v-8M132 184v8h8v-8" fill="#2a1620"/><rect x="121" y="146" width="18" height="15" fill="#f1bf9f"/><rect x="119" y="130" width="22" height="18" fill="#24447d"/><rect x="119" y="145" width="22" height="4" fill="#f4c45c"/><path d="M125 155h10" stroke="#fdf8ee" stroke-width="5"/></g>`;
    s += `<path d="M82 420V312Q130 250 178 312V420Z" fill="#1b0d0c"/>`;
    s += `<path class="flame" d="M130 408C84 404 102 364 120 350C118 370 130 372 130 360C128 340 140 328 146 312C146 345 184 366 168 394C160 408 146 410 130 408Z" fill="#f2762e"/><path class="flame" style="animation-duration:.37s" d="M132 408C108 404 116 382 128 370C130 386 142 380 140 362C158 380 164 404 132 408Z" fill="#ffd35a"/><path d="M92 411h80M102 401l66 16" stroke="#4a2814" stroke-width="10" stroke-linecap="round"/>`;
    // garland with lights
    const g = 'M14 210Q72 268 130 214T246 210';
    s += `<path d="${g}" fill="none" stroke="#1f6b45" stroke-width="15" stroke-linecap="round"/><path d="${g}" fill="none" stroke="#2c8c59" stroke-width="20" stroke-dasharray="3 7"/>`;
    [[26,220],[50,235],[76,238],[102,229],[130,216],[158,200],[184,192],[210,194],[234,204]].forEach(([x, y], i) => { s += circle(x, y, 5, COLORS[i % 5], `class="bulb" style="animation-delay:-${i * .25}s"`); });
    // stockings
    s += `<g stroke="#fdf8ee" stroke-width="3"><path d="M44 236h28v46q0 18-18 18H34q-12-13 4-20l6-4Z" fill="#c8323f"/><path d="M188 214h28v40l5 4q15 7 4 20h-18q-19 0-19-18Z" fill="#1f6b45"/></g><path d="M44 248h28M188 226h28" stroke="#fdf8ee" stroke-width="10"/>`;
    // small presents beside the fire
    [[8, 382, 42, 38, '#24447d'], [38, 396, 30, 24, '#e8b53c'], [208, 374, 44, 46, '#6b2d73']].forEach(([x, y, w, h, c]) => {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#fdf8ee" stroke-width="5"/><path d="M${x + w / 2} ${y}q-18-16-2-12t2 12q18-16 2-12" fill="#fdf8ee"/>`;
    });
    return s;
  }

  // [paper, dots, ribbon]
  const PAPERS = [['#c8323f','#fdf8ee','#f4c45c'],['#1f6b45','#f4c45c','#d9404d'],['#24447d','#dce8f7','#e8e8f0'],['#6b2d73','#f7b6d2','#f4c45c'],['#f2e9d8','#c8323f','#1f6b45'],['#0f7c8c','#bdf0e8','#ff8a5c']];
  const motif = (m, c) => [
    `<circle cx="7" cy="7" r="4" fill="${c}"/><circle cx="21" cy="21" r="4" fill="${c}"/>`,
    `<path d="M-7 7L7-7M0 28L28 0M21 35L35 21" stroke="${c}" stroke-width="6"/>`,
    `<path d="M14 5v18M5 14h18M8 8l12 12M20 8L8 20" stroke="${c}" stroke-width="2"/>`
  ][m];

  let uid = 0;
  // The same drawing is used for the big present and for the ones kept under the tree.
  function box({ p, m }, { extras = false, peek = '' } = {}) {
    const [bg, dots, rib] = PAPERS[p], id = `paper${++uid}`, fill = `fill="${rib}"`;
    return `<svg viewBox="0 0 220 220" aria-hidden="true">
<defs><pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${bg}"/>${motif(m, dots)}</pattern></defs>
<ellipse cx="110" cy="208" rx="92" ry="9" fill="#0005"/>
${extras ? '<g class="rays" fill="#ffe9a6"><path d="M110 100L40-30 75-38ZM110 100L98-55 126-55ZM110 100L148-38 185-28ZM110 100L-5 30 8 8ZM110 100L212 8 228 32Z"/></g><path class="inside" d="M35 100L55 82H165L185 100Z" fill="#3a1018"/>' : ''}
${peek ? `<path class="inside" d="M35 100L55 82H165L185 100Z" fill="#3a1018"/><g class="peeker"><text x="110" y="170" font-size="84" text-anchor="middle">${peek}</text></g>` : ''}
<rect x="35" y="100" width="150" height="106" rx="5" fill="url(#${id})"/><rect x="150" y="100" width="35" height="106" fill="#0002"/>
<rect class="part band" x="98" y="100" width="24" height="106" ${fill}/>
<g class="part lid"><rect x="27" y="78" width="166" height="32" rx="5" fill="url(#${id})"/><rect x="27" y="102" width="166" height="8" fill="#0003"/>
<rect class="part across" x="98" y="78" width="24" height="32" ${fill}/>
<path class="part tailL" ${fill} d="M106 78Q84 88 74 122L86 116 92 128Q96 96 114 80Z"/>
<path class="part tailR" ${fill} d="M114 78Q136 88 146 122L134 116 128 128Q124 96 106 80Z"/>
<path class="part bowL" ${fill} fill-rule="evenodd" d="M108 76C70 30 36 46 52 70C62 86 90 82 108 76ZM96 71C78 52 62 56 66 66C72 74 86 73 96 71Z"/>
<path class="part bowR" ${fill} fill-rule="evenodd" d="M112 76C150 30 184 46 168 70C158 86 130 82 112 76ZM124 71C142 52 158 56 154 66C148 74 134 73 124 71Z"/>
<rect class="part knot" x="97" y="64" width="26" height="22" rx="8" ${fill}/></g></svg>`;
  }

  const xml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // A carved wooden sign. Without a name it is a blank board (the photo writes the text itself).
  function plate(name = '') {
    let size = 40;
    if (name) {
      const g = document.createElement('canvas').getContext('2d');
      g.font = `800 ${size}px Nunito, Vazirmatn, sans-serif`;
      size = Math.min(size, size * 188 / Math.max(1, g.measureText(name).width));
    }
    const dir = /[\u0590-\u08FF]/.test(name) ? 'rtl' : 'ltr';
    const word = (dy, fill) => `<text x="120" y="${72 + dy}" text-anchor="middle" dominant-baseline="middle" direction="${dir}" font-family="Nunito, Vazirmatn, sans-serif" font-weight="800" font-size="${size}" fill="${fill}">${xml(name)}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="480" height="240" aria-hidden="true">
<defs><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset=".5" stop-color="#b87a43"/><stop offset="1" stop-color="#8f5528"/></linearGradient></defs>
<path d="M50 36L120 6L190 36" fill="none" stroke="#f4c45c" stroke-width="3"/><circle cx="120" cy="7" r="5" fill="#f4c45c"/>
<rect x="14" y="42" width="220" height="74" rx="16" fill="#0006"/>
<rect x="10" y="36" width="220" height="76" rx="16" fill="#5a3015"/>
<rect x="10" y="30" width="220" height="74" rx="16" fill="url(#wood)" stroke="#f0c48c" stroke-width="2"/>
<g fill="none" stroke="#6e3d1a" stroke-width="1.6" opacity=".55"><path d="M18 46q50-10 92 0t112-3M16 60q40 8 80 0t128 4M20 88q60-12 100 0t102-6M30 97q40 5 90-1t90 2"/><ellipse cx="46" cy="76" rx="14" ry="5"/><ellipse cx="46" cy="76" rx="7" ry="2.5"/><ellipse cx="196" cy="51" rx="11" ry="4"/></g>
<rect x="19" y="39" width="202" height="56" rx="10" fill="none" stroke="#6b3a18" stroke-width="2.5"/><rect x="20" y="41" width="202" height="56" rx="10" fill="none" stroke="#f2c992" stroke-width="1" opacity=".7"/>
<g fill="#e8c27a" stroke="#6b3a18"><circle cx="28" cy="67" r="3.5"/><circle cx="212" cy="67" r="3.5"/></g>
${name ? word(1.8, '#f6d3a0') + word(-1.2, '#2b1206') + word(0, '#4f260c') : ''}</svg>`;
  }

  // Where each collected present sits, as % of the tree area (left, bottom). Back row first.
  const SLOTS = [[2,9],[21,11],[40,9],[59,11],[78,9],[11,4],[31,3],[51,4],[70,3],[20,-3],[41,-4],[62,-3]];

  return { tree, hearth, box, plate, PAPERS, SLOTS, COLORS };
})();
