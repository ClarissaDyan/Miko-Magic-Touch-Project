// Pages, routing and controls. Wording comes from strings*.js, rules from model.js.
{
  const M = window.Model, Art = window.Art;
  const ROUTES = ['home', 'story', 'guide', 'lab', 'results'];
  const $ = id => document.getElementById(id);
  const page = $('page');
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  // ---- session state: this tab only, gone when the tab closes --------------
  const STORE = 'miko-ch1';
  let S = M.blank('en');
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    if (saved) S = Object.assign(M.blank(saved.locale), saved);
    if (S.scene === 'AR') S.scene = S.arReturn || 'S01'; // never reopen AR by itself
  } catch (e) { /* storage blocked: carry on in memory */ }
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* same */ } };

  // ---- words -----------------------------------------------------------------
  const t = (key, vars) => {
    const pair = window.STRINGS[key];
    if (!pair) { console.warn('Missing string', key); return key; }
    let s = pair[S.locale === 'zh' ? 1 : 0];
    for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  };
  // Punctuation that changes with the language
  const zh = () => S.locale === 'zh';
  const dot = () => zh() ? '。' : '. ';
  const gap = () => zh() ? '' : ' ';
  const colon = () => zh() ? '：' : ': ';
  // "Question? A one; B two; C three." -> stem and options
  const choices = key => {
    const m = t(key).match(/^(.*?[?？])\s*A\s*(.*?)[;；]\s*B\s*(.*?)[;；]\s*C\s*(.*?)[.。]?$/);
    const up = s => s.charAt(0).toUpperCase() + s.slice(1);
    return { stem: m[1], options: [['A', up(m[2])], ['B', up(m[3])], ['C', up(m[4])]] };
  };
  const sentences = key => t(key).match(zh() ? /[^。！？]+[。！？]/g : /[^.!?]+[.!?]/g).map(s => s.trim());
  const ANSWER = { yes: 'predict.yes', no: 'predict.no', unsure: 'predict.unsure' };
  const result = r => r ? t(r.detected ? 'result.detected' : 'result.none') : t('result.blank');
  const mark = r => `<span class="mark ${r ? (r.detected ? 'on' : 'off') : 'blank'}" aria-hidden="true"></span>`;

  // ---- shared pieces -----------------------------------------------------------
  // Every page is a stage with a dock under it: Back on the left, what to do next on the right.
  const miko = (pose, cls = '') => `<img class="miko ${cls}" src="assets/miko-${pose}.webp" alt="">`;
  const face = pose => `<span class="face">${miko(pose)}</span>`;
  const say = (pose, html) => `<div class="say">${face(pose)}<div class="bubble">${html}</div></div>`;
  const title = (text, cls = '') => `<h1 id="title" tabindex="-1" class="${cls}">${text}</h1>`;
  const family = key => `<aside class="tip">${Art.icon('family')}<div><h2>${t('family.title')}</h2><p>${t(key)}</p></div></aside>`;
  const safe = () => `<p class="tip safe">${Art.icon('safe')}<span>${t('family.safe')}</span></p>`;
  const small = (...parts) => `<p class="small fine">${parts.join(gap())}</p>`;
  const btn = (id, label, cls = '', extra = '') => `<button type="button" id="${id}" class="btn ${cls}" ${extra}>${label}</button>`;
  const go = (route, label, cls = '') => `<a class="btn ${cls}" href="#${route}">${label}</a>`;
  const radios = (name, options, value) => `<div class="pills">${options.map(([v, label]) =>
    `<label class="pill"><input type="radio" id="${name}-${v}" name="${name}" value="${v}" ${value === v ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`;
  const three = () => M.ANSWERS.map(a => [a, t(ANSWER[a])]);
  const back = () => btn('back', `${Art.icon('back')}<span>${t('action.back')}</span>`, 'back');
  const next = (cls = 'primary') => btn('next', t('action.next'), cls);
  const dock = (right, status = '', tone = '') => `<div class="dock ${tone}"><div class="dock-in">${back()}<div class="dock-mid">${status}</div><div class="dock-go">${right}</div></div></div>`;
  const bar = r => {
    const a = S.step[r] + 1, b = STEPS[r];
    return `<div class="bar-line" role="progressbar" aria-label="${t('step.of', { a, b })}" aria-valuemin="1" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${a / b * 100}%"></i></div>`;
  };

  // ---- 1 home ------------------------------------------------------------------
  const home = () => `
    <section class="hero">
      <div class="hero-art">${Art.restaurant(esc(t('narration.P01')))}</div>
      <div class="hero-text">
        <p class="chapter">${t('chapter')}</p>
        ${title(t('site.title'))}
        <p class="question">${t('home.question')}</p>
        <p class="mission">${t('story.mission')}</p>
        ${go('story', t('action.start'), 'primary big')}
        ${family('family.p01')}
      </div>
    </section>`;

  // ---- 2 story: the comic, then one prediction at a time --------------------------
  const STEPS = { story: 1 + M.OBJECTS.length, guide: 2, results: 9 };
  const story = () => S.step.story ? predictStep(M.OBJECTS[S.step.story - 1]) : comic();
  const comic = () => {
    const parts = sentences('narration.P02'), first = parts.length - 2;
    const lines = [parts.slice(0, first).join(gap()), parts[first], parts[first + 1]];
    return `<div class="stage">${bar('story')}${title(t('title.P02'))}
      <ol class="beats">${['notice', 'wonder', 'predict'].map((b, i) => `<li><div class="pic">${Art.beats[i]()}</div><div><h2>${t('beat.' + b)}</h2><p>${lines[i]}</p></div></li>`).join('')}</ol>
    </div>${dock(next())}`;
  };
  const answered = o => !!(S.predictions[o] || {}).latest;
  const predictStep = o => {
    const p = S.predictions[o] || {}, n = M.OBJECTS.filter(answered).length;
    return `<div class="stage narrow">${bar('story')}${title(t('screen.P02'))}
      <div class="thumbs" role="group" aria-label="${t('lab.object')}">${M.OBJECTS.map((k, i) => `<button type="button" id="thumb-${k}" class="thumb" data-step="${i + 1}" ${k === o ? 'aria-current="step"' : ''} aria-label="${t('object.' + k)}${answered(k) ? `, ${t('nav.done')}` : ''}">${Art.object(k)}${answered(k) ? Art.icon('tick', 'badge') : ''}</button>`).join('')}</div>
      <section class="guess" aria-labelledby="guess-name">
        <div class="guess-pic" aria-hidden="true">${Art.object(o)}<i></i></div>
        <div class="guess-ask"><h2 id="guess-name">${t('object.' + o)}</h2>
          <fieldset class="tall"><legend class="sr">${t('predict.title')}${colon()}${t('object.' + o)}</legend>${radios('pre-' + o, three(), p.latest)}</fieldset>
          <p class="small">${p.first && p.first !== p.latest ? `${t('results.first')}${colon()}${t(ANSWER[p.first])}` : `<span id="predict-count">${t('predict.count', { n })}</span>`}</p></div>
      </section>
      ${family('family.p02')}
    </div>${dock(btn('skip-predict', t('predict.skip'), 'quiet') + next(p.latest ? 'primary' : ''))}`;
  };

  // On a phone the layers sit further apart so the labels fit beside them.
  const phone = matchMedia('(max-width: 767px)');
  const spread = () => innerWidth < 380 ? 190 : phone.matches ? 160 : 112;
  phone.addEventListener('change', () => draw());

  // ---- 3 guide: under the glass, then the three steps ------------------------------
  const JOB = { glass: 'meaning.VOC-05', sensing: 'meaning.VOC-06', display: 'meaning.VOC-07', body: 'layer.body.job' };
  const figure = (active, inner, alt) => `<figure class="stack"><div class="stack-art">${Art.layers(active, esc(alt), spread())}
      <ol style="grid-template-rows:${Art.layerRows(spread())}">${Art.LAYERS.map(k => `<li>${inner(k)}</li>`).join('')}</ol></div>
      <figcaption class="small">${t('limit.SC-01')}${dot()}${t('model.notice')}</figcaption></figure>`;
  const guide = () => {
    const lines = sentences('narration.P03');
    if (!S.step.guide) return `<div class="stage">${bar('guide')}${title(t('title.P03'))}
      <div class="split">${figure(null, k => `<strong>${t('layer.' + k)}</strong><span>${t(JOB[k])}</span>`, Art.LAYERS.map(k => t('layer.' + k)).join(', '))}
        <div class="side">${say('happy', `<p class="lead">${t('guide.notice')}</p><p>${lines.slice(0, 2).join(gap())}</p>`)}${family('family.p03')}</div></div>
    </div>${dock(next())}`;
    return `<div class="stage">${bar('guide')}${title(t('steps.title'))}
      <ol class="steps"><li><b>1</b>${Art.object('stylus')}<span>${t('lab.object')}</span></li><li><b>2</b><i class="c3" aria-hidden="true">C3</i><span>${t('lab.tap')}</span></li><li><b>3</b>${Art.icon('note')}<span>${t('step.record')}</span></li></ol>
      ${say('happy', `<p>${lines.slice(2).join(gap())}</p>`)}
      ${safe()}
    </div>${dock(btn('open-ar', t('action.ar')) + next().replace(t('action.next'), t('action.lab')))}`;
  };

  // ---- 4 lab -----------------------------------------------------------------------
  const SCENES = ['S01', 'S02', 'S03'];
  const lab = () => {
    const ar = S.scene === 'AR';
    const [body, foot] = { S01: layersScene, S02: testScene, S03: findScene, AR: webScene }[S.scene]();
    return `<div class="stage lab"><div class="lab-head">${title(t('lab.title'))}
        <nav class="parts" aria-label="${t('lab.parts')}">${SCENES.map((k, i) => `<button type="button" id="part-${k}" data-scene="${k}" ${(ar ? S.arReturn : S.scene) === k ? 'aria-current="step"' : ''}><b>${i + 1}</b><span>${t('title.P04.' + k)}</span></button>`).join('')}</nav></div>
      ${body}</div>${foot}`;
  };
  const tools = (lead = '') => `<div class="tools">${lead}${btn('compare', t('action.compare'), 'quiet')}${btn('open-ar', t('action.ar'), 'quiet')}${go('results', t('action.discovery'), 'quiet')}${btn('reset', t('action.reset'), 'quiet')}</div>`;
  const countObjects = () => `<p class="count" id="count-objects">${t('lab.object_progress', { n: M.progress(S).objects })}</p>`;
  const countCells = () => `<p class="count" id="count-cells">${t('lab.cell_progress', { n: M.progress(S).cells })}</p>`;

  const layersScene = () => [`<div class="split">
      ${figure(S.layer, k => `<button type="button" id="layer-${k}" class="tag" data-layer="${k}" aria-pressed="${S.layer === k}">${t('layer.' + k)}</button>`, t('lab.layers'))}
      <div class="side">${say('curious', `<div id="layer-job"><p class="lead">${t('layer.' + S.layer)}</p><p>${t(JOB[S.layer])}</p></div>`)}
        <p>${t('narration.P04.S01')}</p></div></div>`,
    dock(btn('open-ar', t('action.ar')) + btn('to-S02', t('action.test'), 'primary', 'data-scene="S02"'))];

  const testScene = () => {
    const p = S.pending, phase = p ? (p.detected ? 'detected' : 'none') : 'idle', ready = M.canRecord(S);
    const left = M.OBJECTS.filter(o => !S.records[o]);
    const status = p
      ? `<strong>${mark(p)}${t(p.detected ? 'feedback.detected' : 'feedback.none')}</strong><span>${p.detected ? '' : t('feedback.no_field_zero') + gap()}${p.recorded ? S.note || t('feedback.recorded') : t('feedback.tested')}</span>`
      : `<strong>${mark()}${t('feedback.pending')}</strong><span>${t('feedback.selected')}</span>`;
    const buttons = p && p.recorded
      ? btn('test', t('lab.tap')) + (left.length ? btn('next-object', t('lab.next_object'), 'primary') : btn('to-S03', t('action.next'), 'primary', 'data-scene="S03"'))
      : btn('test', t('lab.tap'), ready ? '' : 'primary') + btn('record', t('action.record'), ready ? 'primary' : '', `aria-disabled="${!ready}"`);
    return [`<fieldset class="objects"><legend class="sr">${t('lab.object')}</legend>${M.OBJECTS.map(o => `<label class="object ${S.object === o ? 'is-on' : ''}"><input type="radio" id="obj-${o}" name="object" value="${o}" ${S.object === o ? 'checked' : ''}>${Art.object(o)}<span><strong>${t('object.' + o)}</strong><small id="rec-${o}">${mark(S.records[o])}${result(S.records[o])}</small></span></label>`).join('')}</fieldset>
      <div class="views">
        <figure class="wide"><div class="card">${Art.field(S.object, phase, esc(`${t('object.' + S.object)}. ${t('model.field_notice')}`), { glass: t('layer.glass'), lines: t('lab.electrodes') })}</div><figcaption>${t('lab.inside')}${dot()}${t('model.field_notice')}</figcaption></figure>
        <figure><div class="device">${grid(false, phase)}</div><figcaption>${t('lab.grid')}</figcaption></figure>
        <div class="side">${say('focused', `<p class="lead">${t('screen.P04.S02')}</p><p>${t('lab.fixed')}</p>`)}${family('family.p04')}</div>
      </div>
      ${tools(countObjects())}${small(t('model.notice'), t('limit.SC-03') + dot().trim())}`,
    dock(buttons, `<div class="status" id="status">${status}</div>`, phase)];
  };

  // The same 5x5 grid is a picture in the fair test and a set of buttons in Find the Touch.
  const grid = (live, phase) => {
    const hit = live ? S.touch && S.touch.cell : phase === 'detected' ? 'C3' : null;
    const focus = S.touch ? S.touch.cell : 'C3';
    let h = '<i></i>' + M.COLS.map(c => `<i>${c}</i>`).join('');
    for (const r of M.ROWS) {
      h += `<i>${r}</i>`;
      for (const c of M.COLS) {
        const cell = r + c, cls = `cell ${hit === cell ? 'hit' : ''} ${!live && cell === 'C3' ? 'picked' : ''} ${live && S.cells.includes(cell) ? 'kept' : ''}`;
        h += live ? `<button type="button" class="${cls}" id="cell-${cell}" data-cell="${cell}" aria-pressed="${hit === cell}" tabindex="${focus === cell ? 0 : -1}"><span>${cell}</span></button>`
          : `<span class="${cls}"><span>${cell}</span></span>`;
      }
    }
    const label = live ? t('lab.grid') : `${t('lab.grid')}. ${t('lab.selected')}${colon()}C3. ${t(phase === 'idle' ? 'feedback.pending' : phase === 'detected' ? 'result.detected' : 'result.none')}`;
    return `<div class="grid" role="${live ? 'group' : 'img'}" aria-label="${esc(label)}">${h}</div>`;
  };

  // Guess: menu rows by food group, one tile per sensor cell. The storyboard leaves this mapping open.
  const MENU_ROWS = ['taco.soft', 'taco.crunchy', 'taco.meat', 'taco.veg', 'menu.drinks'];
  const findScene = () => {
    const c = S.touch && S.touch.cell, ready = M.canRecordTouch(S), full = M.progress(S).complete;
    const status = c
      ? `<strong>${mark({ detected: true })}${t('lab.detected')}${colon()}${c}</strong><span>${t('lab.tile', { cell: c })}${gap()}${S.touch.recorded ? S.note || t('feedback.recorded') : t('lab.controller')}</span>`
      : `<strong>${mark()}${t('feedback.pending')}</strong><span>${t('lab.pick_cell')}</span>`;
    const done = S.touch && S.touch.recorded;
    return [`<div class="views find">
        <figure><div class="device">${grid(true)}</div><figcaption>${t('lab.grid')}</figcaption></figure>
        <figure><div class="menu" role="img" aria-label="${esc(`${t('lab.menu')}. ${c ? t('lab.tile', { cell: c }) : ''}`)}">${M.ROWS.map((r, i) => `<b>${t(MENU_ROWS[i])}</b>${M.COLS.map((k, j) => `<span class="tile ${c === r + k ? 'hit' : ''}">${Art.food(i, j)}<em>${r + k}</em></span>`).join('')}`).join('')}</div><figcaption>${t('lab.menu')}</figcaption></figure>
        <div class="side">${say('curious', `<p class="lead">${t('screen.P04.S03')}</p><p>${t('lab.pick_cell')}${gap()}${t('lab.menu_response')}</p>`)}
          <div class="found"><h2>${t('lab.positions')}</h2><p class="chips" id="cells">${S.cells.length ? S.cells.map(x => `<b>${x}</b>`).join('') : t('result.blank')}</p>${countCells()}</div></div>
      </div>
      ${tools()}${small(t('model.notice'), t('limit.SC-04') + dot().trim())}`,
    dock(btn('record-cell', t('action.record'), ready ? 'primary' : '', `aria-disabled="${!ready}"`) + (done && full ? btn('to-results', t('action.discovery'), 'primary') : ''), `<div class="status" id="status">${status}</div>`, c ? 'detected' : 'idle')];
  };

  const predicted = o => {
    const p = S.predictions[o];
    if (!p) return t('diary.no_answer');
    if (p.skipped) return t('diary.skipped');
    return t(ANSWER[p.first]) + (p.latest !== p.first ? `<span class="small">${t('diary.changed', { answer: t(ANSWER[p.latest]) })}</span>` : '');
  };
  // One card per object: guess, model result and, on the diary, the answer after testing.
  const recordCards = rows => `<ul class="cards">${M.OBJECTS.map(o => `<li><div class="card-top">${Art.object(o)}<h2>${t('object.' + o)}</h2></div><dl>${rows(o).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></li>`).join('')}</ul>`;
  const twoRows = o => [[t('results.first'), predicted(o)], [t('col.result'), mark(S.records[o]) + result(S.records[o])]];
  const compare = () => {
    const d = $('dialog');
    d.className = 'wide';
    d.innerHTML = `<div id="compare-panel"><h2 id="dialog-title">${t('compare.title')}</h2><p>${t('say.INT-P04-04')}${gap()}${t('hint.LO-S02')}</p>${recordCards(twoRows)}
      <p>${t('lab.positions')}${colon()}${S.cells.join(', ') || t('result.blank')}</p><p class="note">${t(M.progress(S).complete ? 'compare.complete' : 'feedback.missing')}</p></div>
      <div class="row end">${btn('compare-close', t('compare.close'), 'primary')}</div>`;
    $('compare-close').onclick = () => d.close();
    d.showModal();
  };

  // ---- the place where AR attaches ----------------------------------------------------
  // An AR module sets window.MikoAR = { start(options) } and start() returns { stop() }.
  //   options.element  an empty box on the lab page to draw into
  //   options.origin   'S01' | 'S02' | 'S03', the lab part the learner came from
  //   options.locale   'en' | 'zh'
  //   options.exit(r)  call with 'back', 'denied' or 'unsupported' when AR ends
  // stop() must turn the camera off. It is called on every page, part or language change.
  // The module asks for the camera itself, after its own button. Until one exists,
  // "Explore in AR" opens the turnable web model below and never touches a camera.
  let live = null;
  const endAR = reason => { S.scene = reason === 'back' ? S.arReturn : 'AR'; S.arReason = reason; draw(true); };
  const openAR = origin => {
    S.arReturn = origin; S.scene = 'AR'; S.arReason = window.MikoAR ? 'live' : 'not_ready';
    if (route() === 'lab') draw(true); else { save(); location.hash = '#lab'; }
  };
  const syncAR = () => {
    if ($('ar-slot')) live = window.MikoAR.start({ element: $('ar-slot'), origin: S.arReturn, locale: S.locale, exit: endAR });
  };
  const view = { x: 62, z: 38 };
  const webScene = () => S.arReason === 'live' ? ['<div id="ar-slot"></div>', ''] : [`<div class="split">
      <section aria-labelledby="ar-title"><div class="space" role="img" aria-label="${esc(Art.LAYERS.map(k => t('layer.' + k)).join(', '))}"><div class="model" id="model">${Art.LAYERS.map((k, i) => `<div class="sheet" style="--i:${3 - i}">${Art.face(k)}</div>`).join('')}</div></div>
        <div class="turn"><label for="turn">${t('ar.turn')}</label><input type="range" id="turn" min="0" max="360" value="${view.z}"></div>
        <div class="row">${btn('view-side', t('ar.side'))}${btn('view-top', t('ar.top'))}</div></section>
      <div class="side"><h2 id="ar-title">${t('title.P04.FB')}</h2>
        <p class="note">${t({ denied: 'ar.denied', unsupported: 'ar.unsupported' }[S.arReason] || 'ar.not_ready')}</p>
        ${say('happy', `<p class="lead">${t('screen.P04.AR')}</p><p>${t('narration.P04.FB')}</p>`)}
        <ol class="order">${Art.LAYERS.map(k => `<li class="k-${k}">${t('layer.' + k)}</li>`).join('')}</ol>
        ${small(t('limit.SC-01') + dot().trim(), t('model.notice'))}
      </div></div>`, dock(btn('ar-back', t('action.web'), 'primary'))];
  const turnModel = () => { const m = $('model'); if (m) m.style.transform = `rotateX(${view.x}deg) rotateZ(${view.z}deg)`; };

  // ---- 5 results: one screen per question -------------------------------------------------
  const RESULT_STEPS = ['diary', 'POST-01', 'POST-02', 'POST-03', 'EXPL-01', 'TRANS-01', 'LANG-01', 'taco', 'summary'];
  const AREA = { 'POST-01': 'science', 'POST-02': 'science', 'POST-03': 'science', 'EXPL-01': 'evidence', 'TRANS-01': 'transfer', 'LANG-01': 'english' };
  const results = () => {
    const k = RESULT_STEPS[S.step.results];
    const [body, foot] = k === 'diary' ? diary() : k === 'taco' ? tacoStep() : k === 'summary' ? summary() : question(k);
    return `<div class="stage ${AREA[k] ? 'narrow' : ''}">${bar('results')}${body}</div>${foot}`;
  };
  const post = () => (S.answers['POST-02'] || { objects: {} }).objects;
  const after = o => { const x = post()[o]; if (!x) return t('diary.no_answer'); if (x.skipped) return t('diary.skipped'); return t(ANSWER[x.first]) + (x.latest !== x.first ? `<span class="small">${t('diary.changed', { answer: t(ANSWER[x.latest]) })}</span>` : ''); };
  const diary = () => [`${title(t('title.P05'))}
      ${M.progress(S).complete ? '' : `<div class="note" id="incomplete"><span>${t('results.incomplete')}</span>${btn('to-test', t('action.lab'))}</div>`}
      <section aria-labelledby="diary-title"><h2 id="diary-title" class="kicker">${t('results.records')}</h2>${recordCards(o => [...twoRows(o), [t('col.after'), after(o)]])}</section>
      <div class="found line"><h2>${t('lab.positions')}</h2><p class="chips">${S.cells.length ? S.cells.map(x => `<b>${x}</b>`).join('') : t('result.blank')}</p>${countObjects()}${countCells()}</div>
      ${say('discovery', `<p>${t('screen.P05')}</p>`)}`, dock(next())];

  const draftText = item => S.drafts[item] !== undefined ? S.drafts[item] : (S.answers[item] || {}).latest || '';
  const stale = item => { const a = S.answers[item]; return a && a.evidence !== S.evidence ? `<p class="note">${t('check.stale')}</p>` : ''; };
  const fit = (o, value) => {
    const r = S.records[o];
    if (!r) return t('check.no_record');
    if (value === 'unsure') return t('check.differs', { result: result(r) });
    return t((value === 'yes') === r.detected ? 'check.fits' : 'check.differs', { result: result(r) });
  };
  // A question is "settled" once its answer is sent and nothing newer has been picked.
  const settled = item => S.drafts[item] === undefined && !!S.answers[item] && (item !== 'POST-02' || M.OBJECTS.some(o => (post()[o] || {}).latest));
  const question = item => {
    const a = S.answers[item], ok = settled(item), written = item === 'EXPL-01' || item === 'LANG-01', objects = item === 'POST-02';
    const q = written || objects ? null : choices('assessment.' + item.toLowerCase());
    const stem = q ? q.stem : objects ? t('assessment.post-02').match(/^.*?[?？]/)[0] : item === 'EXPL-01' ? t('assessment.expl-01') : zh() ? t('assessment.lang-01') : t('lang.complete');
    const right = q && ok && M.isRight(item, a.latest);
    const fb = !ok ? '' : written ? t('check.saved_note') : objects ? t('hint.POST-02') : right ? t(item === 'TRANS-01' ? 'check.safe' : 'check.right') : `${t('feedback.try_again')}${gap()}${t('hint.' + item)}`;
    const ready = !!S.drafts[item] || written;
    const send = written ? btn('save-' + item, t('check.save'), ok ? '' : 'primary') : btn('send-' + item, t(objects ? 'check.answers' : 'check.answer'), 'primary', `aria-disabled="${!ready}"`);
    const body = q ? `<fieldset class="tall"><legend class="sr">${stem}</legend>${radios('ans-' + item, q.options.map(([k, v]) => [k, `<b>${k}</b> ${v}`]), S.drafts[item] || (a || {}).latest)}</fieldset>`
      : objects ? `<div class="four">${M.OBJECTS.map(o => { const d = (S.drafts[item] || {})[o] || (post()[o] || {}).latest; return `<fieldset class="ask"><legend>${Art.object(o)}<span>${t('object.' + o)}</span></legend>${radios('post-' + o, three(), d)}${ok && (post()[o] || {}).latest ? `<p class="small fit">${fit(o, post()[o].latest)}</p>` : ''}</fieldset>`; }).join('')}</div>`
      : item === 'EXPL-01' ? explain() : english();
    return [`<div class="say ask-head">${face(ok ? (q && !right ? 'thinking' : 'happy') : 'thinking')}<div class="bubble"><p class="kicker">${t('results.' + AREA[item])}</p>${title(stem)}</div></div>${body}${stale(item)}`,
      dock((ok ? '' : btn('skip-' + item, t('check.skip'), 'quiet')) + (ok && !written ? '' : send) + (ok ? next() : ''),
        `<p class="feedback" id="fb-${item}">${fb}</p>`, ok ? (!q ? 'saved' : right ? 'good' : 'retry') : '')];
  };
  const explain = () => `${S.records.finger && S.records.spoon ? '' : `<p class="note">${t('check.need_records')}${gap()}${t('hint.TASK-01')}</p>`}
      <ul class="pair">${['finger', 'spoon'].map(o => `<li>${Art.object(o)}<span><strong>${t('object.' + o)}</strong><small>${mark(S.records[o])}${result(S.records[o])}</small></span></li>`).join('')}</ul>
      <p class="frame">${t('example.VOC-22')}</p>
      <label class="field-label" for="text-EXPL-01">${t('explain.label')}</label>
      <textarea id="text-EXPL-01" rows="4" maxlength="600">${esc(draftText('EXPL-01'))}</textarea>
      <p class="small">${t('hint.EXPL-01')}${gap()}${t('explain.either')}</p>`;
  const english = () => `<p class="sentence" lang="en"><label for="text-LANG-01">The screen detects my</label> <input id="text-LANG-01" type="text" maxlength="60" autocomplete="off" value="${esc(draftText('LANG-01'))}">.</p>
      <div class="words">${['VOC-01', 'VOC-03', 'VOC-10', 'VOC-08', 'VOC-09'].map(v => `<button type="button" id="word-${v}" data-word="${window.STRINGS['word.' + v][0]}"><span lang="en">${window.STRINGS['word.' + v][0]}</span><span class="small" lang="zh-Hant">${window.STRINGS['word.' + v][1]}</span></button>`).join('')}</div>
      <p class="small">${t('hint.LANG-01')}</p>`;

  const tacoStep = () => [`${title(t('taco.choose'), 'mid')}<p class="mid">${t('taco.none')}</p>
      <fieldset class="taco-row"><legend class="sr">${t('taco.choose')}</legend>${['soft', 'crunchy'].map((k, i) => `<label class="taco ${S.taco === k ? 'is-on' : ''}"><input type="radio" id="taco-${k}" name="taco" value="${k}" ${S.taco === k ? 'checked' : ''}>${Art.taco(!!i, i)}<span>${t('taco.' + k)}</span></label>`).join('')}</fieldset>`,
    dock(next(S.taco ? 'primary' : ''), `<p class="feedback" id="taco-line">${S.taco ? t('taco.picked', { taco: t('taco.' + S.taco) }) : ''}</p>`)];

  const summary = () => {
    const a = S.answers, done = ['POST-01', 'POST-02', 'POST-03'].filter(k => a[k]).length, none = t('results.unassessed');
    const area = (name, on, value, step) => `<li><button type="button" id="jump-${name}" data-step="${step}" class="${on ? 'is-done' : ''}">${on ? Art.icon('tick', 'badge') : '<span class="ring" aria-hidden="true"></span>'}<span><strong>${t('results.' + name)}</strong><small id="area-${name}">${on ? value : none}</small></span></button></li>`;
    return [`${title(t('check.title'))}
      <ul class="areas">${area('science', done, t('check.count', { n: done }), 1)}${area('evidence', a['EXPL-01'], t('check.saved'), 4)}${area('transfer', a['TRANS-01'], t('check.answered'), 5)}${area('english', a['LANG-01'], t('check.saved'), 6)}</ul>
      <div class="rest">${miko('resting')}<div><h2>${t('rest.title')}</h2><p>${t('family.rest')}</p></div></div>
      <div class="pair-tips">${family('family.p05')}${safe()}</div>
      ${adult()}`,
    dock(btn('restart', t('action.restart'), 'quiet') + btn('finish', t('action.finish'), 'primary'))];
  };
  const adult = () => {
    const r = M.report(S), a = S.answers, of = c => t('adult.of', { a: c.right, b: c.scored });
    const line = item => { const x = a[item]; const w = v => `${v} (${t(M.isRight(item, v) ? 'adult.right' : 'adult.wrong')})`; return `<tr><th scope="row">${choices('assessment.' + item.toLowerCase()).stem}</th><td data-l="${t('adult.first')}">${x ? w(x.first) : t('results.unassessed')}</td><td data-l="${t('adult.latest')}">${x ? w(x.latest) : t('results.unassessed')}</td></tr>`; };
    const row = (label, f, l) => `<tr><th scope="row">${label}</th><td data-l="${t('adult.first')}">${f}</td><td data-l="${t('adult.latest')}">${l}</td></tr>`;
    return `<details class="adult" id="adult" ${S.adult ? 'open' : ''}><summary>${t('adult.title')}</summary><p>${t('adult.note')}</p>
      <table><thead><tr><td></td><th scope="col">${t('adult.first')}</th><th scope="col">${t('adult.latest')}</th></tr></thead><tbody>
      ${line('POST-01')}${row(t('results.coverage'), r.first.answered, r.latest.answered)}${row(t('adult.fits'), of(r.first), of(r.latest))}${row(t('results.not_sure'), r.first.unsure, r.latest.unsure)}${row(t('results.skipped'), r.first.skipped, r.latest.skipped)}${line('POST-03')}${line('TRANS-01')}</tbody></table>
      <p>${t('results.matched')}${colon()}${t('adult.pairs', { n: r.paired.n, a: r.paired.before, b: r.paired.after })}</p><p>${t('adult.explain')}</p></details>`;
  };

  // ---- drawing --------------------------------------------------------------------------
  const VIEWS = { home, story, guide, lab, results };
  const route = () => { const r = location.hash.slice(1); return ROUTES.includes(r) ? r : 'home'; };
  // A tick in the menu means "you have been through this page", never a score.
  const isDone = k => ({ home: S.seen.story, story: M.OBJECTS.every(o => S.predictions[o]), guide: S.seen.lab, lab: M.progress(S).complete, results: S.seen.finish })[k];
  const chrome = () => {
    const r = route();
    document.documentElement.lang = zh() ? 'zh-Hant' : 'en';
    document.body.dataset.page = r;
    $('skip').textContent = t('skip.link');
    $('top').innerHTML = `<div class="bar"><a class="brand" href="#home">${face('happy')}<span><strong>${t('site.title')}</strong><small>${t('brand')}${zh() ? '・' : ' · '}${t('chapter')}</small></span></a>
      <nav class="tabs" aria-label="${t('nav.label')}">${ROUTES.map(k => `<a href="#${k}" id="nav-${k}" ${k === r ? 'aria-current="page"' : ''}><i>${Art.icon(k)}${isDone(k) ? Art.icon('tick', 'badge') : ''}</i><span>${t('nav.' + k)}${isDone(k) ? `<span class="sr">, ${t('nav.done')}</span>` : ''}</span></a>`).join('')}</nav>
      <div class="lang" role="group" aria-label="${t('language.label')}"><button type="button" id="lang-en" data-lang="en" lang="en" aria-pressed="${!zh()}">English</button><button type="button" id="lang-zh" data-lang="zh" lang="zh-Hant" aria-pressed="${zh()}">中文</button></div></div>`;
    $('foot').innerHTML = `<p><strong>${t('footer.concept')}${dot().trim()}</strong>${gap()}${t('footer.review')}${gap()}${t('footer.privacy')}</p>`;
  };
  // Where the keyboard goes when the button just used is replaced by the next one.
  const HEIR = { record: ['next-object', 'to-S03'], 'next-object': ['test'], 'record-cell': ['to-results'] };
  // Redraw, keeping keyboard focus on the same control. "fresh" means a new page, step or lab part.
  const draw = fresh => {
    const id = document.activeElement && document.activeElement.id;
    S.seen[route()] = true;
    chrome();
    if (live) { live.stop(); live = null; }
    page.innerHTML = VIEWS[route()]();
    syncAR();
    turnModel();
    save();
    if (fresh) { window.scrollTo(0, 0); $('title').focus({ preventScroll: true }); return; }
    const to = [id, ...(HEIR[id] || []), 'next'].find(k => k && $(k));
    if (id && to) $(to).focus({ preventScroll: true });
  };
  const announce = text => { $('live').textContent = ''; setTimeout(() => { $('live').textContent = text; }, 40); };
  // On small screens the picture can sit under the dock: bring it into view after a test.
  const reveal = el => {
    const r = el.getBoundingClientRect(), top = $('top').getBoundingClientRect().bottom + 12, end = document.querySelector('.dock').getBoundingClientRect().top - 12;
    const by = r.top < top ? r.top - top : r.bottom > end ? Math.min(r.bottom - end, r.top - top) : 0;
    if (by) window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const setScene = k => { S.scene = k; S.note = ''; draw(true); };

  // ---- moving between screens ------------------------------------------------------------
  const goTo = (r, step) => { if (step !== undefined && S.step[r] !== undefined) S.step[r] = step; save(); location.hash = '#' + r; };
  const move = d => {
    const r = route();
    if (r === 'lab') {
      if (S.scene === 'AR') return setScene(S.arReturn || 'S01');
      const i = SCENES.indexOf(S.scene) + d;
      return SCENES[i] ? setScene(SCENES[i]) : goTo(i < 0 ? 'guide' : 'results', i < 0 ? 1 : 0);
    }
    const at = S.step[r] + d;
    if (at < 0) { if (r === 'results') S.scene = 'S03'; return goTo(ROUTES[ROUTES.indexOf(r) - 1]); }
    if (at >= STEPS[r]) { if (r === 'guide') S.scene = 'S01'; return goTo(ROUTES[ROUTES.indexOf(r) + 1], 0); }
    S.step[r] = at; draw(true);
  };

  const ask = (heading, body, yes, then) => {
    const d = $('dialog');
    d.className = '';
    d.innerHTML = `<h2 id="dialog-title">${heading}</h2>${body ? `<p>${body}</p>` : ''}<div class="row end">${btn('no', t('action.cancel'))}${btn('yes', yes, 'primary')}</div>`;
    $('no').onclick = () => d.close();
    $('yes').onclick = () => { d.close(); then(); };
    d.showModal();
  };

  // ---- actions ---------------------------------------------------------------------------
  const CLICK = {
    back: () => move(-1),
    next: () => move(1),
    'skip-predict': () => { M.skipPredictions(S); goTo('guide', 0); },
    'open-ar': () => openAR(route() === 'lab' && SCENES.includes(S.scene) ? S.scene : 'S01'),
    'ar-back': () => setScene(S.arReturn || 'S01'),
    'view-side': () => { view.x = 72; turnModel(); },
    'view-top': () => { view.x = 0; view.z = 0; $('turn').value = 0; turnModel(); },
    test: () => { S.note = ''; const r = M.test(S); draw(); reveal(document.querySelector('.field')); announce(t(r === 'detected' ? 'feedback.detected' : 'feedback.none') + ' ' + t('feedback.tested')); },
    record: () => {
      const r = M.record(S);
      if (r === 'refused') return announce(t('feedback.selected'));
      S.note = t(r === 'duplicate' ? 'feedback.duplicate' : 'feedback.recorded'); draw();
      announce(`${S.note} ${t('lab.object_progress', { n: M.progress(S).objects })}`);
    },
    'next-object': () => {
      const o = M.OBJECTS.find(k => !S.records[k]);
      S.note = ''; M.select(S, o); draw(); announce(`${t('object.' + o)}. ${t('feedback.pending')}`);
    },
    'record-cell': () => {
      const r = M.recordTouch(S);
      if (r === 'refused') return announce(t('lab.pick_cell'));
      S.note = r === 'duplicate' ? `${t('feedback.duplicate')}${dot()}${t('hint.TASK-02')}` : t('feedback.recorded'); draw();
      announce(`${S.note} ${t('lab.cell_progress', { n: S.cells.length })}`);
    },
    'to-results': () => goTo('results', 0),
    reset: () => ask(t('reset.confirm'), t('reset.keep'), t('action.reset'), () => { S = M.reset(S); draw(true); announce(t('feedback.pending')); }),
    restart: () => ask(t('restart.confirm'), '', t('action.restart'), () => { S = M.restart(S); goTo('home'); }),
    compare,
    'to-test': () => { S.scene = 'S02'; goTo('lab'); },
    finish: () => {
      const p = M.progress(S), d = $('dialog');
      S.seen.finish = true; draw();
      d.className = 'party';
      d.innerHTML = `<div class="confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * .12}s;--y:${24 + (i * 29) % 90}px;--r:${i * 47}deg"></i>`).join('')}</div>${miko('discovery')}<h2 id="dialog-title">${t('finish.title')}</h2><p>${p.complete ? t('finish.done', { n: p.cells }) : t('results.incomplete')}</p>${S.taco ? `<p>${t('taco.picked', { taco: t('taco.' + S.taco) })}</p>` : ''}<p>${t('family.rest')}</p><div class="row">${btn('no', t('finish.close'), 'primary')}</div>`;
      $('no').onclick = () => { d.close(); S.step.results = 0; draw(true); };
      d.showModal();
    },
    'send-POST-02': () => {
      const d = S.drafts['POST-02'];
      if (!d) return hint('POST-02', 'check.pick');
      M.answerObjects(S, d); delete S.drafts['POST-02']; draw(); announce(t('hint.POST-02'));
    },
    'skip-POST-02': () => { delete S.drafts['POST-02']; M.skipObjects(S); move(1); announce(t('results.skipped')); },
    'save-EXPL-01': () => saveText('EXPL-01'),
    'save-LANG-01': () => saveText('LANG-01'),
    'skip-LANG-01': () => { delete S.answers['LANG-01']; delete S.drafts['LANG-01']; move(1); announce(t('results.skipped')); }
  };
  for (const item of ['POST-01', 'POST-03', 'TRANS-01']) CLICK['send-' + item] = () => {
    const v = S.drafts[item];
    if (!v) return hint(item, 'check.pick');
    M.answer(S, item, v); delete S.drafts[item]; draw(); announce($('fb-' + item).textContent);
  };
  // Skipping these leaves them unanswered; an unsent choice is dropped, a sent one is kept.
  for (const item of ['POST-01', 'POST-03', 'TRANS-01', 'EXPL-01']) CLICK['skip-' + item] = () => { delete S.drafts[item]; move(1); announce(t('results.skipped')); };
  const hint = (item, key) => { $('fb-' + item).textContent = t(key); announce(t(key)); };
  const saveText = item => {
    const v = $('text-' + item).value.trim();
    if (!v) return hint(item, 'check.type');
    M.answer(S, item, v); delete S.drafts[item]; draw(); announce(t('check.saved_note'));
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('button, a');
    if (!el || $('dialog').contains(el)) return;
    if (el.id === 'skip') { e.preventDefault(); page.focus(); return; }
    if (el.dataset.lang) { S.locale = el.dataset.lang; S.note = ''; draw(); return; }
    if (el.dataset.scene) return setScene(el.dataset.scene);
    if (el.dataset.step) { S.step[route()] = +el.dataset.step; draw(true); return; }
    if (el.dataset.layer) { S.layer = el.dataset.layer; draw(); announce(`${t('layer.' + S.layer)}. ${t(JOB[S.layer])}`); return; }
    if (el.dataset.cell) return touchCell(el.dataset.cell);
    if (el.dataset.word) { const i = $('text-LANG-01'); i.value = el.dataset.word; S.drafts['LANG-01'] = i.value; draw(); return; }
    // Menu links and "Start exploring" open a page at its first screen.
    const to = el.hash && el.hash.slice(1);
    if (to && S.step[to] !== undefined) { S.step[to] = 0; save(); if (to === route()) draw(true); }
    if (CLICK[el.id]) CLICK[el.id]();
  });
  const touchCell = cell => {
    S.note = '';
    const r = M.touch(S, cell);
    draw();
    announce(r === 'invalid' ? t('feedback.invalid') : `${t('lab.detected')}${colon()}${cell}. ${t('lab.tile', { cell })}`);
    return r;
  };
  document.addEventListener('keydown', e => {
    const cell = e.target.dataset && e.target.dataset.cell;
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!cell || !step) return;
    e.preventDefault();
    const r = M.ROWS.indexOf(cell[0]) + step[0], c = +cell[1] - 1 + step[1];
    const next = M.ROWS[r] && M.COLS[c] && $('cell-' + M.ROWS[r] + M.COLS[c]);
    if (next) { e.target.tabIndex = -1; next.tabIndex = 0; next.focus(); }
  });
  document.addEventListener('change', e => {
    const { name = '', value, id } = e.target;
    if (name.startsWith('pre-')) { M.predict(S, name.slice(4), value); draw(); announce(`${t('say.INT-P02-01')} ${t('predict.count', { n: M.OBJECTS.filter(answered).length })}`); }
    else if (name.startsWith('post-')) { (S.drafts['POST-02'] = S.drafts['POST-02'] || {})[name.slice(5)] = value; draw(); }
    else if (name.startsWith('ans-')) { S.drafts[name.slice(4)] = value; draw(); }
    else if (name === 'object') { S.note = ''; M.select(S, value); draw(); announce(`${t('object.' + value)}. ${t('feedback.pending')}`); }
    else if (name === 'taco') { S.taco = value; draw(); announce($('taco-line').textContent); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'turn') { view.z = +e.target.value; if (!view.x) view.x = 0; turnModel(); }
    else if (e.target.id.startsWith('text-')) { S.drafts[e.target.id.slice(5)] = e.target.value; save(); }
  });
  document.addEventListener('toggle', e => { if (e.target.id === 'adult') { S.adult = e.target.open; save(); } }, true);
  window.addEventListener('hashchange', () => { S.note = ''; if (route() !== 'lab' && S.scene === 'AR') S.scene = S.arReturn || 'S01'; draw(true); });

  // For testers: MikoLab.touch('Z9') shows how an invalid position is refused.
  window.MikoLab = { touch: cell => touchCell(cell), state: () => JSON.parse(JSON.stringify(S)) };
  draw();
}
