// Full learner journey in a real browser.
//   npm i playwright axe-core   then   node tools/test_site.js http://localhost:8123 [desktop|phone|small|pane]
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert');
const [, , base, which = 'desktop'] = process.argv;
const SIZE = { desktop: [1440, 810], pane: [720, 900], phone: [390, 844], small: [360, 640] }[which];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: SIZE[0], height: SIZE[1] }, hasTouch: SIZE[0] < 700 });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000);
  const problems = [], outside = [];
  p.on('pageerror', e => problems.push('error: ' + e.message));
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) outside.push(r.url()); });
  await ctx.addInitScript(() => { navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = () => { window.cameraAsked = true; return Promise.reject(); }); });
  const text = s => p.locator(s).innerText();
  const has = async (s, want) => {
    let got = '';
    for (let i = 0; i < 40; i++) { got = await text(s); if (got.includes(want)) return; await p.waitForTimeout(50); }
    assert.fail(`${s}: wanted "${want}", got "${got.slice(0, 200)}"`);
  };
  const state = () => p.evaluate(() => MikoLab.state());
  const look = async name => {
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (wide > 0) problems.push(`${name}: page scrolls sideways by ${wide}px`);
    const small = await p.evaluate(() => [...document.querySelectorAll('button, a.btn, .tabs a, .pill, .object, .taco, input[type=text], textarea, summary')]
      .filter(e => e.offsetParent && !e.closest('.grid')).map(e => [e.id || e.className, e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 40).map(([n, r]) => `${n} ${r.width | 0}x${r.height | 0}`));
    if (small.length) problems.push(`${name}: small targets ${small.join(', ')}`);
    const order = await p.evaluate(() => {
      const art = document.querySelector('.stack-art svg'); if (!art) return true;
      const box = art.getBoundingClientRect(), mid = [...document.querySelectorAll('.stack-art li')].map(e => e.getBoundingClientRect());
      return mid.every((r, i) => r.top >= box.top - 4 && r.bottom <= box.bottom + 4 && (!i || r.top >= mid[i - 1].bottom - 1));
    });
    if (!order) problems.push(`${name}: layer labels are out of order or off the drawing`);
    const clipped = await p.evaluate(() => [...document.querySelectorAll('.btn, .tabs a, .pill span, .parts button, .object strong, .bubble, .tip, h1, h2, .tile em, .menu b, .stack-art li')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.id || e.textContent.trim().slice(0, 24)));
    if (clipped.length) problems.push(`${name}: clipped ${clipped.join(' | ')}`);
    if (process.env.AXE) {
      if (!await p.evaluate(() => !!window.axe)) await p.addScriptTag({ path: process.env.AXE });
      const v = await p.evaluate(async () => { await Promise.all(document.getAnimations().map(a => a.finished.catch(() => 0))); return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(x => `${x.id}: ${x.nodes.slice(0, 3).map(n => n.target + ' ' + (n.any[0] ? n.any[0].message : '')).join(' ; ')}`); });
      v.forEach(x => problems.push(`${name}: axe ${x}`));
    }
  };
  const at = r => p.waitForFunction(h => location.hash === '#' + h && document.querySelector('#nav-' + h + '[aria-current]'), r);

  const nextStep = async want => { await p.click('#next'); if (want) await p.waitForSelector(want); };
  const tone = c => p.waitForSelector('.dock.' + c);

  // Home, the comic, then one prediction per screen
  await p.goto(base + '/#home'); await look('home');
  await p.click('.hero .btn'); await at('story'); await has('h1', 'Touchscreen Mystery'); await look('comic');
  await nextStep('#pre-finger-yes'); assert.equal(await p.locator('main input:checked').count(), 0, 'predictions start empty');
  await p.check('#pre-finger-yes'); await p.check('#pre-finger-no'); await has('main', 'My first prediction: Will work'); await look('predict');
  await nextStep('#pre-glove-yes'); await p.check('#pre-glove-yes'); await nextStep('#pre-spoon-unsure'); await p.check('#pre-spoon-unsure');
  assert.deepEqual((await state()).predictions.finger, { first: 'yes', latest: 'no' });
  await has('#predict-count', '3/4'); await p.click('#lang-zh'); await has('h1', '哪些物品'); await look('predict zh');
  assert.equal(await p.isChecked('#pre-spoon-unsure'), true, 'language change keeps answers and place');
  await p.click('#lang-en'); await p.click('#back'); assert.equal(await p.isChecked('#pre-glove-yes'), true); await p.click('#thumb-finger'); assert.equal(await p.isChecked('#pre-finger-no'), true);
  await p.click('#skip-predict'); await at('guide');
  assert.deepEqual((await state()).predictions.stylus, { skipped: true });
  assert.equal((await text('#nav-story')).includes('done'), true, 'menu marks the finished page');

  // Guide, AR request, web model, return to the first lab part
  await look('guide'); await p.click('#lang-zh'); await look('guide zh'); await p.click('#lang-en'); await nextStep('.steps'); await look('steps'); await p.click('#open-ar'); await at('lab'); await has('main', 'camera stays off'); await look('web model');
  await p.click('#view-top'); await p.click('#view-side'); await p.click('#ar-back'); await has('[aria-current=step]', 'Sensor Explorer');
  await p.click('#layer-glass'); await has('#layer-job', 'protective cover'); await look('layers');

  // Fair test: nothing before Test, Record refuses, four outcomes, no stale result
  await p.click('#to-S02'); await has('#status', 'Not tested yet'); assert.equal(await p.locator('.cell.hit').count(), 0); await look('test before');
  await p.click('#record', { force: true }); await has('#count-objects', '0/4');
  const want = { finger: 'Detected in this model', glove: 'Not detected in this model', spoon: 'Not detected in this model', stylus: 'Detected in this model' };
  for (const o in want) {
    if (o === 'finger' || o === 'spoon') await p.check('#obj-' + o, { force: true }); else await p.click('#next-object');
    assert.equal((await state()).object, o); await has('#status', 'Not tested yet'); assert.equal(await p.locator('.cell.hit').count(), 0, 'no stale marker');
    await p.click('#test'); await has('#status', want[o]); await tone(o === 'finger' || o === 'stylus' ? 'detected' : 'none');
    if (o === 'glove') await look('test not detected');
    await p.click('#record');
    if (o === 'finger') { await look('test detected'); await p.click('#open-ar'); await p.click('#ar-back'); await has('#count-objects', '1/4'); await p.click('#test'); await p.click('#record'); await has('#status', 'Updated existing record'); await has('#count-objects', '1/4'); }
  }
  await has('#count-objects', '4/4'); await p.click('#compare'); await has('#compare-panel', 'Some records are missing'); await look('compare'); await p.click('#compare-close');

  // Find the touch: matching tile, repeats, invalid Z9
  await p.click('#to-S03'); await p.click('#cell-A1'); assert.equal(await text('.tile.hit em'), 'A1'); await p.click('#record-cell');
  await p.click('#cell-A1'); await p.click('#record-cell'); await has('#count-cells', '1/2');
  assert.equal(await p.evaluate(() => MikoLab.touch('Z9')), 'invalid'); assert.equal(await p.locator('.hit').count(), 0);
  await p.click('#nav-results'); await at('results'); await has('#incomplete', 'Inquiry incomplete'); await look('diary incomplete'); await p.click('#to-test'); await at('lab'); await p.click('#part-S03');
  await p.click('#cell-E5'); await p.click('#record-cell'); await has('#count-cells', '2/2'); await look('find');
  await p.click('#lang-zh'); await look('find zh'); await p.click('#lang-en');

  // My Discovery: one question per screen
  await p.click('#to-results'); await at('results'); assert.equal(await p.locator('#incomplete').count(), 0); await look('diary');
  await nextStep('#ans-POST-01-A'); await p.click('#send-POST-01', { force: true }); await has('#fb-POST-01', 'Choose an answer');
  await p.check('#ans-POST-01-A'); await p.click('#send-POST-01'); await has('#fb-POST-01', 'try again'); await tone('retry'); await look('question, try again');
  await p.check('#ans-POST-01-B'); await p.click('#send-POST-01'); await has('#fb-POST-01', 'fits this model'); await tone('good'); await look('question, right');
  await nextStep('#post-finger-yes');
  for (const [o, v] of [['finger', 'yes'], ['glove', 'no'], ['spoon', 'no']]) await p.check(`#post-${o}-${v}`);
  await p.click('#send-POST-02'); await has('main', 'Same as your record'); await look('objects question');
  await nextStep('#ans-POST-03-A'); await p.check('#ans-POST-03-A'); await p.click('#send-POST-03'); await tone('good');
  await nextStep('#text-EXPL-01'); await p.click('#save-EXPL-01'); await has('#fb-EXPL-01', 'Write something');
  await p.fill('#text-EXPL-01', 'The finger changed the sensing field <b>more</b>.'); await p.click('#save-EXPL-01'); await has('#fb-EXPL-01', 'Saved'); await look('explain');
  await p.reload(); assert.equal(await p.inputValue('#text-EXPL-01'), 'The finger changed the sensing field <b>more</b>.', 'a refresh keeps the place and the words');
  await nextStep('#ans-TRANS-01-A'); await p.check('#ans-TRANS-01-A'); await p.click('#send-TRANS-01'); await has('#fb-TRANS-01', 'safe choice');
  await nextStep('#text-LANG-01'); await p.click('#word-VOC-03'); assert.equal(await p.inputValue('#text-LANG-01'), 'finger'); await look('sentence'); await p.click('#skip-LANG-01');
  await p.check('#taco-soft', { force: true }); await has('#taco-line', 'Soft shell'); await look('taco');
  await nextStep('#adult'); await has('#area-science', '3/3'); await has('#area-evidence', 'not scored'); await has('#area-transfer', 'Answered'); await has('#area-english', 'Not assessed');
  await p.click('#adult summary'); await has('#adult', '3 of 3'); await has('#adult', '2 matched'); await look('summary');
  await p.click('#jump-science'); await nextStep('#post-finger-yes'); await p.click('#lang-zh'); await look('objects question zh'); await p.click('#lang-en');
  for (const s of ['#next', '#next', '#next', '#next', '#skip-LANG-01', '#next']) await p.click(s);
  await p.click('#lang-zh'); await look('summary zh'); await p.click('#lang-en');
  await p.click('#finish'); await has('#dialog', 'Inquiry complete'); await look('finish'); await p.click('#no');
  await p.goBack(); await at('lab'); await p.goForward(); await at('results');

  // Reset keeps predictions; restart keeps only the language
  await p.click('#back'); await at('lab'); await p.click('#part-S02'); await p.click('#reset'); await p.click('#no'); await has('#count-objects', '4/4');
  await p.click('#reset'); await p.click('#yes'); await has('#count-objects', '0/4');
  let s = await state(); assert.deepEqual([s.predictions.finger.first, s.answers, s.cells], ['yes', {}, []]);
  await p.click('#lang-zh'); await p.click('#nav-results'); await p.click('#next');
  for (const k of ['POST-01', 'POST-02', 'POST-03', 'EXPL-01', 'TRANS-01', 'LANG-01']) await p.click('#skip-' + k);
  await p.click('#next'); assert.deepEqual(Object.keys((await state()).answers), ['POST-02'], 'skipping stores no answers');
  await p.click('#restart'); await p.click('#yes'); await at('home');
  s = await state(); assert.deepEqual([s.locale, s.predictions], ['zh', {}]); await look('home zh');

  // Keyboard only: predict, test, record, and move around the grid
  const press = async (...k) => { for (const x of k) await p.keyboard.press(x); };
  const tabTo = async id => {
    for (let i = 0; i < 80; i++) {
      if (await p.evaluate(() => document.activeElement.id) === id) {
        const hidden = await p.evaluate(() => { const e = document.activeElement, d = document.querySelector('.dock'), r = e.getBoundingClientRect(); return !!d && !d.contains(e) && !e.closest('#top') && getComputedStyle(d).position === 'sticky' && r.top > d.getBoundingClientRect().top; });
        if (hidden) problems.push(`keyboard: ${id} is focused behind the dock`);
        return;
      }
      await press('Tab');
    }
    throw new Error('Tab never reached ' + id);
  };
  await p.click('#lang-en'); await p.goto(base + '/#story'); await tabTo('next'); await press('Enter'); await tabTo('pre-finger-yes'); await press('Space'); await press('ArrowDown');
  assert.deepEqual((await state()).predictions.finger, { first: 'yes', latest: 'no' });
  await tabTo('skip-predict'); await press('Enter'); await at('guide'); await tabTo('next'); await press('Enter'); await has('h1', 'Three steps'); await tabTo('next'); await press('Enter'); await at('lab');
  await tabTo('to-S02'); await press('Enter'); await tabTo('obj-finger'); await press('ArrowDown'); await tabTo('test'); await press('Enter'); await has('#status', 'Not detected');
  await tabTo('record'); await press('Enter'); await has('#rec-glove', 'Not detected'); assert.equal(await p.evaluate(() => document.activeElement.id), 'next-object', 'focus moves to what comes next');
  await p.evaluate(() => document.querySelector('#title').focus()); await tabTo('part-S03'); await press('Enter');
  await tabTo('cell-C3'); await press('ArrowUp', 'ArrowLeft', 'Enter'); assert.equal((await state()).touch.cell, 'B2');
  await tabTo('record-cell'); await press('Enter'); await has('#cells', 'B2');

  // A stand-in AR module: it gets a box, keeps the records, stops on language change and exit
  await p.evaluate(() => { window.arLog = []; window.MikoAR = { start: o => { o.element.textContent = 'AR ' + o.origin + o.locale; window.arExit = o.exit; arLog.push('start'); return { stop: () => arLog.push('stop') }; } }; });
  await p.click('#open-ar'); await has('#ar-slot', 'AR S03en'); await p.click('#lang-zh'); await has('#ar-slot', 'AR S03zh'); await p.click('#lang-en');
  await p.evaluate(() => arExit('denied')); await has('main', 'Camera unavailable'); await p.click('#ar-back'); await has('#cells', 'B2');
  await p.click('#open-ar'); await p.evaluate(() => arExit('back')); await has('#cells', 'B2');
  assert.deepEqual(await p.evaluate(() => arLog), ['start', 'stop', 'start', 'stop', 'start', 'stop', 'start', 'stop']);

  assert.equal(await p.evaluate(() => !!window.cameraAsked), false, 'camera never requested');
  if (outside.length) problems.push('outside requests: ' + outside.join(', '));
  console.log(`${which}: ${problems.length ? '\n  ' + [...new Set(problems)].join('\n  ') : 'journey complete, no problems'}`);
  await browser.close(); process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(which + ' FAILED', e.message.split('\n').slice(0, 4).join('\n'), (e.stack.match(/test_site.js:\d+/g) || []).join(' ')); process.exit(1); });
