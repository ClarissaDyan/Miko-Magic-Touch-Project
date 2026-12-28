// Placeholder drawings (SVG). Swap for final art when AS-01 to AS-12 are approved.
(function () {
  const INK = '#23364A', TECH = '#168A9E', AQUA = '#7FDCE6', YEL = '#FFC928', ORG = '#FF8A4C', GRN = '#6CC04A';

  // ---- food -------------------------------------------------------------
  const FILL = [['#6FA84F', '#D9533B'], ['#D9533B', '#F4C542'], ['#8A5236', '#6FA84F'], ['#F4C542', '#7A3E63'], ['#E9E2C8', '#6FA84F']];
  function taco(crunchy, n = 0) {
    const [a, b] = FILL[n % 5];
    const back = crunchy ? '#D8922B' : '#E3BC78', front = crunchy ? '#F0AE3C' : '#F6DDA6', edge = crunchy ? '#B87420' : '#CFA35F';
    const dots = crunchy
      ? '<g fill="#D8922B"><circle cx="34" cy="60" r="2"/><circle cx="50" cy="48" r="2"/><circle cx="66" cy="58" r="2"/><circle cx="84" cy="52" r="2"/><circle cx="74" cy="68" r="2"/><circle cx="46" cy="68" r="2"/></g>'
      : '<g fill="#E3BC78"><ellipse cx="38" cy="58" rx="6" ry="4"/><ellipse cx="66" cy="48" rx="7" ry="4"/><ellipse cx="84" cy="64" rx="5" ry="3"/><ellipse cx="58" cy="67" rx="5" ry="3"/></g>';
    const shell = crunchy ? 'M8 74 C10 46 32 28 60 28 C88 28 110 46 112 74 Z' : 'M8 72 C12 44 34 30 60 30 C86 30 108 44 112 72 C96 80 24 80 8 72 Z';
    return `<path d="M12 62 C16 32 36 16 62 16 C88 16 106 34 110 62 Z" fill="${back}"/>
      <path d="M14 52 q4 -14 12 -12 q2 -14 13 -11 q5 -13 16 -8 q9 -10 17 0 q12 -4 15 8 q12 0 12 12 q9 2 9 13 Z" fill="${a}"/>
      <g fill="${b}"><circle cx="36" cy="36" r="6"/><circle cx="60" cy="27" r="6"/><circle cx="84" cy="35" r="6"/></g>
      <path d="${shell}" fill="${front}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>${dots}`;
  }
  const meat = n => {
    const c = ['#8A5236', '#A8613C', '#C47B4A', '#74412C', '#B5533C'][n % 5];
    return `<ellipse cx="60" cy="66" rx="48" ry="13" fill="#DCE9E9"/><ellipse cx="60" cy="62" rx="38" ry="9" fill="#fff"/>
      <g fill="${c}"><rect x="28" y="42" width="38" height="15" rx="7" transform="rotate(-14 47 50)"/><rect x="50" y="36" width="40" height="15" rx="7" transform="rotate(12 70 44)"/><rect x="38" y="50" width="42" height="15" rx="7"/></g>
      <g stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"><path d="M46 55 h9 M62 55 h9 M62 42 l9 2"/></g>`;
  };
  const veg = n => {
    const c = ['#D9533B', '#F4C542', '#7A3E63', '#F28C4B', '#4F8A3C'][n % 5];
    return `<ellipse cx="60" cy="68" rx="48" ry="11" fill="#DCE9E9"/>
      <path d="M18 60 q0 -18 14 -16 q4 -16 20 -10 q12 -12 24 0 q16 -4 18 12 q12 2 8 14 q-42 14 -84 0 Z" fill="#6FA84F"/>
      <path d="M28 58 q8 -14 22 -8 M62 56 q10 -14 26 -4" fill="none" stroke="#A9D18E" stroke-width="3" stroke-linecap="round"/>
      <g><circle cx="46" cy="42" r="12" fill="${c}"/><circle cx="74" cy="44" r="13" fill="${c}"/><circle cx="70" cy="40" r="4" fill="#fff" opacity=".45"/><circle cx="42" cy="38" r="3.5" fill="#fff" opacity=".45"/></g>`;
  };
  const drink = n => {
    const c = ['#F28C4B', '#D9533B', '#8BBF6A', '#C55A7E', '#72C6CA'][n % 5];
    return `<path d="M70 30 L80 4 L92 4" fill="none" stroke="${TECH}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 24 H84 L78 76 Q60 80 42 76 Z" fill="#EAF6F6" stroke="#9CC4C8" stroke-width="2"/>
      <path d="M38.5 38 H81.5 L77 73 Q60 77 43 73 Z" fill="${c}"/><path d="M45 44 l3 24" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
      <rect x="54" y="42" width="11" height="11" rx="2" fill="#fff" opacity=".5" transform="rotate(12 60 47)"/>`;
  };
  const MENU = [n => taco(false, n), n => taco(true, n), meat, veg, drink];
  const food = (row, col) => `<svg viewBox="0 0 120 84" aria-hidden="true">${MENU[row](col)}</svg>`;

  // ---- the four test objects, flat shapes, tip pointing down at (50,118) ---
  const hand = (skin, shade, cuff, rib, extra) => `
      <rect x="12" y="32" width="19" height="42" rx="9.5" fill="${shade}" transform="rotate(10 21 40)"/>
      <rect x="22" y="14" width="58" height="50" rx="17" fill="${skin}"/>
      <rect x="70" y="42" width="15" height="27" rx="7.5" fill="${shade}"/><rect x="60" y="44" width="16" height="33" rx="8" fill="${skin}"/><path d="M61 52 v17 q0 8 7.5 8" fill="none" stroke="${shade}" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="37" y="42" width="26" height="76" rx="13" fill="${skin}"/><path d="M38 58 v46" stroke="${shade}" stroke-width="3" stroke-linecap="round"/>
      ${extra}
      <rect x="18" y="0" width="66" height="25" rx="9" fill="${cuff}"/><path d="M30 6 v13 M41 6 v13 M52 6 v13 M63 6 v13 M73 6 v13" stroke="${rib}" stroke-width="3.5" stroke-linecap="round"/>`;
  const OBJ = {
    finger: hand('#FFCDA8', '#F2AF85', YEL, '#E8A400', '<rect x="43" y="101" width="14" height="12" rx="6" fill="#FFEADB"/>'),
    glove: hand('#A9A6EA', '#8582D0', '#8582D0', '#6B68B8', '<g fill="none" stroke="#C9C7F6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M44 74 l6 5 l6 -5 M44 86 l6 5 l6 -5 M44 98 l6 5 l6 -5 M33 36 l6 5 l6 -5 M54 36 l6 5 l6 -5"/></g>'),
    spoon: `<path d="M40 10 C40 -3 60 -3 60 10 L55.5 64 H44.5 Z" fill="#FF9582"/><path d="M50 54 C67 54 79 70 79 88 C79 106 66 118 50 118 C34 118 21 106 21 88 C21 70 33 54 50 54 Z" fill="#FF9582"/>
      <path d="M50 63 C62 63 70 75 70 88 C70 101 61 109 50 109 C39 109 30 101 30 88 C30 75 38 63 50 63 Z" fill="#F2705A"/><path d="M50 69 C60 69 70 78 70 88 C70 101 61 109 50 109 C39 109 31 102 30 91 C32 78 40 69 50 69 Z" fill="#FFB6A8"/><path d="M50 9 V46" stroke="#FFC9BE" stroke-width="5" stroke-linecap="round"/>`,
    stylus: `<rect x="60" y="10" width="9" height="38" rx="4.5" fill="#0E6B7C"/><rect x="35" y="0" width="30" height="86" rx="11" fill="${TECH}"/><rect x="41" y="8" width="6" height="58" rx="3" fill="#6FD0DD"/>
      <path d="M36 80 H64 L58 104 H42 Z" fill="#C9D9E0"/><rect x="35" y="72" width="30" height="10" fill="${YEL}"/><rect x="42" y="98" width="16" height="20" rx="8" fill="${INK}"/>`
  };
  const object = (o, cls = '') => `<svg class="obj ${cls}" viewBox="0 0 100 122" aria-hidden="true">${OBJ[o]}</svg>`;

  // ---- restaurant: the floor and wall run past the drawing on purpose ------
  const tile = (x, y, w, h, n, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${on ? YEL : '#fff'}"/><svg x="${x + 8}" y="${y + 6}" width="${w - 16}" height="${h - 12}" viewBox="0 0 120 84">${taco(n % 2 === 1, n)}</svg>`;
  const lamp = (x, h) => `<g class="lamp"><path d="M${x} -900 V${h}" stroke="#4FB9C6" stroke-width="6"/><circle cx="${x}" cy="${h + 58}" r="17" fill="#FFF6D2"/><path d="M${x - 62} ${h + 58} C${x - 58} ${h - 12} ${x + 58} ${h - 12} ${x + 62} ${h + 58} Z" fill="${YEL}"/><path d="M${x + 14} ${h + 7} C${x + 44} ${h + 12} ${x + 60} ${h + 34} ${x + 62} ${h + 58} H${x + 28} Z" fill="#F0B000"/></g>`;
  function restaurant(alt) {
    return `<svg class="scene" viewBox="0 0 860 740" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${alt}">
      <circle cx="500" cy="350" r="352" fill="#B4F0F4"/>
      <rect x="-3000" y="612" width="7000" height="1200" fill="#4FBECB"/><rect x="-3000" y="612" width="7000" height="12" fill="#3DAAB8"/>
      ${lamp(408, 24)}
      <ellipse cx="668" cy="686" rx="190" ry="20" fill="#3DAAB8"/>
      <rect x="626" y="540" width="88" height="130" fill="#BFD5DD"/><rect x="566" y="656" width="208" height="32" rx="16" fill="#9FBCC7"/><rect x="566" y="648" width="208" height="30" rx="15" fill="#fff"/>
      <rect x="508" y="122" width="324" height="462" rx="50" fill="#BFD5DD"/><rect x="508" y="104" width="324" height="462" rx="50" fill="#fff"/>
      <rect x="534" y="130" width="272" height="366" rx="30" fill="#DDF5F8"/><path d="M534 160 q0 -30 30 -30 h212 q30 0 30 30 v36 h-272 Z" fill="${TECH}"/>
      <svg x="552" y="136" width="72" height="52" viewBox="0 0 120 84">${taco(true, 0)}</svg><g fill="#fff"><rect x="640" y="148" width="112" height="13" rx="6.5"/><rect x="640" y="169" width="70" height="9" rx="4.5" opacity=".65"/></g>
      ${tile(550, 212, 114, 84, 0)}${tile(676, 212, 114, 84, 1)}${tile(550, 306, 114, 84, 2, true)}${tile(676, 306, 114, 84, 3)}${tile(550, 400, 114, 84, 4)}${tile(676, 400, 114, 84, 5)}
      <rect x="600" y="522" width="140" height="14" rx="7" fill="#DCE8ED"/>
      <ellipse cx="386" cy="702" rx="118" ry="16" fill="#3DAAB8"/>
      <image href="assets/miko-side.webp" x="286" y="172" width="202" height="533"/>
      <g fill="#fff"><circle cx="296" cy="186" r="10"/><circle cx="270" cy="160" r="17"/><rect x="66" y="22" width="190" height="136" rx="60"/></g>
      <svg x="92" y="36" width="138" height="100" viewBox="0 0 120 84">${taco(true, 1)}</svg>
      <ellipse cx="112" cy="724" rx="128" ry="16" fill="#3DAAB8"/><rect x="96" y="610" width="32" height="110" fill="#E06A4E"/><rect x="-14" y="592" width="252" height="34" rx="17" fill="#E06A4E"/><rect x="-14" y="584" width="252" height="32" rx="16" fill="#FF8F72"/>
      <ellipse cx="112" cy="586" rx="98" ry="14" fill="#fff"/><svg x="10" y="494" width="124" height="90" viewBox="0 0 120 84">${taco(false, 3)}</svg><svg x="96" y="500" width="124" height="90" viewBox="0 0 120 84">${taco(true, 0)}</svg>
    </svg>`;
  }

  // ---- story beats --------------------------------------------------------
  const frame = (bg, inner) => `<svg viewBox="0 0 320 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="320" height="250" fill="${bg}"/>${inner}</svg>`;
  const bubble = (cx, cy, r, o, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><svg x="${cx - w / 2}" y="${cy - w * .61}" width="${w}" height="${w * 1.22}" viewBox="0 0 100 122">${OBJ[o]}</svg>`;
  const beats = [
    () => frame('#FFD968', `<rect x="136" y="26" width="230" height="260" rx="30" fill="#E8B21E"/><rect x="136" y="16" width="230" height="260" rx="30" fill="#fff"/><rect x="152" y="32" width="230" height="260" rx="18" fill="#DDF5F8"/>
      ${tile(162, 42, 84, 66, 0)}${tile(254, 42, 84, 66, 1)}${tile(162, 116, 84, 66, 2, true)}${tile(254, 116, 84, 66, 3)}
      <g fill="none" stroke="${TECH}" stroke-width="5"><circle cx="208" cy="152" r="20"/><circle cx="208" cy="152" r="33" opacity=".45"/></g>
      <g transform="translate(208 156) rotate(-196) translate(-50 -118)">${OBJ.finger}</g>
      <image href="assets/miko-happy.webp" x="-6" y="96" width="146" height="158"/>`),
    () => frame('#A9EAF0', `<g fill="#fff"><circle cx="150" cy="120" r="8"/><circle cx="170" cy="150" r="7"/></g>${bubble(152, 60, 43, 'glove', 50)}${bubble(252, 62, 50, 'spoon', 58)}${bubble(238, 172, 48, 'stylus', 58)}
      <image href="assets/miko-curious.webp" x="-4" y="84" width="158" height="168"/>`),
    () => frame('#FFCDB9', `<g transform="rotate(4 226 120)"><rect x="150" y="34" width="152" height="196" rx="18" fill="#EFA88E"/><rect x="150" y="26" width="152" height="196" rx="18" fill="#fff"/><rect x="196" y="14" width="60" height="26" rx="10" fill="${TECH}"/>
      ${['finger', 'glove', 'spoon', 'stylus'].map((o, i) => `<svg x="162" y="${50 + i * 41}" width="30" height="36" viewBox="0 0 100 122">${OBJ[o]}</svg>${[0, 1, 2].map(k => `<circle cx="${214 + k * 30}" cy="${68 + i * 41}" r="9.5" fill="none" stroke="#B9CBD3" stroke-width="4"/>`).join('')}`).join('')}</g>
      <image href="assets/miko-thinking.webp" x="-4" y="84" width="146" height="168"/>`)
  ];

  // ---- four layers, exploded ---------------------------------------------
  const CX = 230, HW = 200, HH = 74;
  // Rounded corners come from a thick round-joined outline in the same colour.
  const IN = 14, W = HW - IN * 1.6, H = HH - IN * .6;
  const slab = (cy, t, top, side, o = 1, inner = '') => `<g opacity="${o}" stroke-linejoin="round" stroke-width="${IN * 1.6}">
      <path d="M${CX - W} ${cy} L${CX} ${cy - H} L${CX + W} ${cy} V${cy + t} L${CX} ${cy + H + t} L${CX - W} ${cy + t} Z" fill="${side}" stroke="${side}"/>
      <path d="M${CX} ${cy - H} L${CX + W} ${cy} L${CX} ${cy + H} L${CX - W} ${cy} Z" fill="${top}" stroke="${top}"/></g>
      <g transform="matrix(${W / 100} ${H / 100} ${-W / 100} ${H / 100} ${CX} ${cy - H})">${inner}</g>`;
  const wires = (w = 2.2) => {
    let g = '';
    for (let i = 0; i < 5; i++) { const p = 12 + i * 19; g += `<path d="M6 ${p} H94" stroke="#0E7F93"/><path d="M${p} 6 V94" stroke="${ORG}"/>`; }
    return `<g fill="none" stroke-width="${w}">${g}</g>`;
  };
  const screenFace = () => {
    let g = '<rect x="2" y="2" width="96" height="96" rx="6" fill="#DDF5F8"/><path d="M2 8 q0 -6 6 -6 h84 q6 0 6 6 v11 h-96 Z" fill="#168A9E"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g += `<rect x="${9 + c * 28.5}" y="${24 + r * 23.5}" width="25" height="20" rx="5" fill="#fff"/><svg x="${11.5 + c * 28.5}" y="${26 + r * 23.5}" width="20" height="16" viewBox="0 0 120 84">${MENU[(r + c) % 5](r * 3 + c)}</svg>`;
    return g;
  };
  const LAYERS = ['glass', 'sensing', 'display', 'body'];
  function layers(active, alt, gap = 110) {
    const y0 = Math.max(86, gap / 2), y = [0, 1, 2, 3].map(i => y0 + i * gap), dim = k => active && active !== k ? .38 : 1;
    const guide = [-HW, HW].map(d => `<path d="M${CX + d} ${y[0]} V${y[3]}"/>`).join('') + `<path d="M${CX} ${y[0] + HH} V${y[3] + HH}"/>`;
    const parts = {
      body: slab(y[3], 28, '#45658A', '#2B435F', 1, '<rect x="8" y="8" width="50" height="36" rx="7" fill="#6C8DB3"/><rect x="66" y="8" width="26" height="84" rx="7" fill="#7FA3CB"/><rect x="8" y="52" width="50" height="40" rx="7" fill="#587AA0"/>'),
      display: slab(y[2], 16, '#fff', '#B5C9D3', 1, screenFace()),
      sensing: slab(y[1], 12, '#A5ECF2', '#38AEBE', .97, wires(3)),
      glass: slab(y[0], 14, '#E3F8FD', '#A3DCEC', .88, '<path d="M10 40 L40 10 H60 L10 60 Z M10 76 L76 10 H84 L10 84 Z" fill="#fff"/>')
    };
    return `<svg viewBox="0 0 460 ${y[3] + HH + 40}" role="img" aria-label="${alt}"><g stroke="#A9BDC7" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11">${guide}</g>
      ${['body', 'display', 'sensing', 'glass'].map(k => `<g style="opacity:${dim(k)}">${parts[k]}${active === k ? `<path d="M${CX} ${y[LAYERS.indexOf(k)] - HH} l${HW} ${HH} l${-HW} ${HH} l${-HW} ${-HH} Z" fill="none" stroke="${YEL}" stroke-width="8" stroke-linejoin="round"/>` : ''}</g>`).join('')}</svg>`;
  }
  // Rows for a label list beside the drawing, so each label sits level with its layer.
  const layerRows = (gap = 110) => { const y0 = Math.max(86, gap / 2); return `${y0 - gap / 2}fr repeat(4, ${gap}fr) ${HH + 40 - gap / 2}fr`; };
  // Flat faces for the turnable web model
  const face = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${{
    glass: '<rect x="1" y="1" width="98" height="98" rx="12" fill="#C8F1FA" fill-opacity=".5" stroke="#8AD3E6" stroke-width="2"/><path d="M10 42 L42 10 H58 L10 58 Z" fill="#fff" opacity=".8"/>',
    sensing: `<rect x="1" y="1" width="98" height="98" rx="12" fill="#7FDCE6" fill-opacity=".45" stroke="#38AEBE" stroke-width="2"/>${wires(2.2)}`,
    display: `<rect width="100" height="100" rx="12" fill="#B5C9D3"/>${screenFace()}`,
    body: '<rect width="100" height="100" rx="12" fill="#2B435F"/><rect x="6" y="6" width="88" height="88" rx="9" fill="#45658A"/><rect x="58" y="16" width="26" height="68" rx="6" fill="#7FA3CB"/><rect x="16" y="16" width="34" height="30" rx="6" fill="#6C8DB3"/><rect x="16" y="54" width="34" height="30" rx="6" fill="#587AA0"/>'
  }[k]}</svg>`;

  // ---- conceptual field, cut through the glass at C3 ------------------------
  // phase: 'idle' | 'detected' | 'none'
  function field(o, phase, alt, words) {
    const xs = [40, 110, 180, 250, 320], base = 186;
    let arcs = '';
    xs.forEach((x, i) => {
      const mid = i === 2;
      [18, 40, 64].forEach((h, k) => {
        const a = x - 9 - k * 5, b = x + 9 + k * 5;
        let d = `M${a} ${base} C${a - 4} ${base - h} ${b + 4} ${base - h} ${b} ${base}`, c = '#4DB6C4', w = 3.4;
        if (mid && phase === 'detected') {
          c = '#F0692A'; w = 5;
          if (k) d = `M${a} ${base} C${a - 2} ${base - 34} ${x - 7} ${base - 44} ${x - 4} 118 M${b} ${base} C${b + 2} ${base - 34} ${x + 7} ${base - 44} ${x + 4} 118`;
          else d = `M${a} ${base} C${a} ${base - 12} ${b} ${base - 12} ${b} ${base}`;
        } else if (mid && phase === 'none') { c = '#7C79C9'; w = 4; const g = h + 5; d = `M${a} ${base} C${a - 1} ${base - g} ${b + 1} ${base - g} ${b} ${base}`; }
        arcs += `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
      });
    });
    return `<svg class="field ${phase}" viewBox="0 0 360 232" role="img" aria-label="${alt}">
      <rect width="360" height="232" fill="${phase === 'detected' ? '#FFF3CC' : '#F2FAFB'}"/>
      <rect y="120" width="360" height="46" fill="#C9EFF7"/><rect y="118" width="360" height="6" rx="3" fill="#8AD3E6"/>
      <rect y="164" width="360" height="42" fill="#E2F7F9"/><rect y="204" width="360" height="28" fill="#2B435F"/>
      <g fill="none" stroke-linecap="round">${arcs}</g>
      ${xs.map(x => `<rect x="${x - 23}" y="184" width="20" height="11" rx="5.5" fill="#0E7F93"/><rect x="${x + 3}" y="184" width="20" height="11" rx="5.5" fill="${ORG}"/>`).join('')}
      <g class="probe"><svg x="130" y="0" width="100" height="122" viewBox="0 0 100 122">${OBJ[o]}</svg></g>
      <g font-size="14" font-weight="800" fill="${INK}"><text x="12" y="110">${words.glass}</text><text x="12" y="223" fill="#fff">${words.lines}</text><text x="348" y="223" fill="#fff" text-anchor="end">C3</text></g></svg>`;
  }

  // ---- small signs for the pages and buttons ------------------------------
  const ICON = {
    home: '<path d="M4 15 L16 4 L28 15 V25 a3 3 0 0 1 -3 3 H7 a3 3 0 0 1 -3 -3 Z" fill="#FF8F72"/><path d="M13 28 v-7 a3 3 0 0 1 6 0 v7 Z" fill="#fff"/>',
    story: '<path d="M16 8 C12 4 7 4 3 6 V26 C7 24 12 24 16 27 C20 24 25 24 29 26 V6 C25 4 20 4 16 8 Z" fill="#8F8CE0"/><path d="M16 9 V26" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M7 11 q3 -1 5 0 M7 16 q3 -1 5 0 M20 11 q3 -1 5 0 M20 16 q3 -1 5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
    guide: '<path d="M16 15 L28 21 L16 28 L4 21 Z" fill="#45658A"/><path d="M16 9.5 L28 15.5 L16 22 L4 15.5 Z" fill="#38AEBE"/><path d="M16 3 L28 9.5 L16 16 L4 9.5 Z" fill="#A5ECF2"/>',
    lab: '<path d="M12 4 h8 v8 l7 12 a3 3 0 0 1 -3 4.5 H8 a3 3 0 0 1 -3 -4.5 l7 -12 Z" fill="#BDEFF4"/><path d="M9.5 17 h13 l4.5 7.5 a2.7 2.7 0 0 1 -2.5 4 h-17 a2.7 2.7 0 0 1 -2.5 -4 Z" fill="#168A9E"/><rect x="10" y="2" width="12" height="4.5" rx="2.2" fill="#45658A"/><circle cx="14" cy="23" r="1.8" fill="#fff"/><circle cx="19" cy="20.5" r="1.4" fill="#fff"/>',
    results: '<path d="M16 2.5 l4 8.3 9 1.2 -6.6 6.3 1.7 9 -8.1 -4.4 -8.1 4.4 1.7 -9 -6.6 -6.3 9 -1.2 Z" fill="#FFC928" stroke="#FFC928" stroke-width="2" stroke-linejoin="round"/>',
    back: '<path d="M19 7 L10 16 L19 25" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    tick: '<path d="M7 17 L13.5 23 L25 10" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
    family: '<circle cx="11" cy="9" r="6" fill="#FF8F72"/><path d="M1 28 c0 -8 4 -12 10 -12 s10 4 10 12 Z" fill="#FF8F72"/><circle cx="23.5" cy="14" r="4.5" fill="#168A9E"/><path d="M16.5 28 c0 -6 3 -8.5 7 -8.5 s7.5 2.5 7.5 8.5 Z" fill="#168A9E"/>',
    safe: '<path d="M16 2.5 L28 7 V16 C28 23 22 27.5 16 30 C10 27.5 4 23 4 16 V7 Z" fill="#6CC04A"/><path d="M10 16 l4.5 4.5 L22.5 11.5" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
    note: '<rect x="5" y="3" width="22" height="26" rx="5" fill="#BDEFF4"/><path d="M10.5 11 h11 M10.5 16.5 h11 M10.5 22 h6" stroke="#168A9E" stroke-width="3" stroke-linecap="round"/>'
  };
  const icon = (k, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 32 32" aria-hidden="true">${ICON[k]}</svg>`;

  window.Art = { taco: (c, n) => `<svg viewBox="0 0 120 84" aria-hidden="true">${taco(c, n)}</svg>`, food, object, icon, restaurant, beats, layers, layerRows, face, field, LAYERS };
})();
