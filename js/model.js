// Learning state and the one science rule table. No page code in here, so it can
// be tested on its own (see tools/test_model.js).
(function (root) {
  const OBJECTS = ['finger', 'glove', 'spoon', 'stylus'];
  const ANSWERS = ['yes', 'no', 'unsure'];
  const ROWS = ['A', 'B', 'C', 'D', 'E'];
  const COLS = [1, 2, 3, 4, 5];
  const CELLS = ROWS.flatMap(r => COLS.map(c => r + c));
  const TEST_CELL = 'C3';

  // SC-03: assumed outcomes for this simplified model. Proposed in the storyboard,
  // not yet checked by a science reviewer. true = detected.
  const DETECTED = { finger: true, glove: false, spoon: false, stylus: true };

  const KEY = { 'POST-01': 'B', 'POST-03': 'A', 'TRANS-01': 'A' };

  const blank = locale => ({
    locale: locale === 'zh' ? 'zh' : 'en',
    predictions: {},            // object -> { first, latest } or { skipped: true }
    scene: 'S01',               // which part of the lab is open
    layer: 'sensing',
    object: 'finger',
    pending: null,              // { object, cell, detected, recorded }
    records: {},                // object -> { detected }
    touch: null,                // { cell, recorded } in Find the Touch
    cells: [],                  // distinct recorded cells
    evidence: 0,                // goes up whenever the evidence itself changes
    answers: {},                // item -> { first, latest, evidence }
    drafts: {},                 // unsent answers
    taco: null,
    step: { story: 0, guide: 0, results: 0 }, // which screen of a page is open
    seen: {},                   // pages opened, for the ticks in the menu
    arReturn: null
  });

  const isObject = o => OBJECTS.includes(o);
  const isCell = c => CELLS.includes(c);

  // The first real choice never changes. Later choices only move "latest".
  function predict(s, object, answer) {
    if (!isObject(object) || !ANSWERS.includes(answer)) return false;
    const p = s.predictions[object];
    s.predictions[object] = { first: p && p.first ? p.first : answer, latest: answer };
    return true;
  }
  // Skipping leaves the data missing. It is not the same as "Not sure yet".
  function skipPredictions(s) {
    for (const o of OBJECTS) if (!s.predictions[o]) s.predictions[o] = { skipped: true };
  }

  function select(s, object) {
    s.pending = null;
    if (!isObject(object)) return 'invalid';
    s.object = object;
    return 'selected';
  }
  function test(s, cell = TEST_CELL) {
    s.pending = null;
    if (!isObject(s.object) || cell !== TEST_CELL) return 'invalid';
    s.pending = { object: s.object, cell, detected: DETECTED[s.object], recorded: false };
    return s.pending.detected ? 'detected' : 'none';
  }
  const canRecord = s => !!s.pending && !s.pending.recorded && s.pending.object === s.object;
  function record(s) {
    if (!canRecord(s)) return 'refused';
    const had = s.records[s.object];
    if (!had || had.detected !== s.pending.detected) s.evidence++;
    s.records[s.object] = { detected: s.pending.detected };
    s.pending.recorded = true;
    return had ? 'duplicate' : 'recorded';
  }

  function touch(s, cell) {
    s.touch = null;
    if (!isCell(cell)) return 'invalid';
    s.touch = { cell, recorded: false };
    return 'detected';
  }
  const canRecordTouch = s => !!s.touch && !s.touch.recorded;
  function recordTouch(s) {
    if (!canRecordTouch(s)) return 'refused';
    s.touch.recorded = true;
    if (s.cells.includes(s.touch.cell)) return 'duplicate';
    s.cells.push(s.touch.cell);
    s.evidence++;
    return 'recorded';
  }

  const progress = s => {
    const objects = OBJECTS.filter(o => s.records[o]).length;
    return { objects, cells: s.cells.length, complete: objects === 4 && s.cells.length >= 2 };
  };

  function answer(s, item, value) {
    const a = s.answers[item];
    s.answers[item] = { first: a && a.first !== undefined ? a.first : value, latest: value, evidence: s.evidence };
  }
  // POST-02 has one answer per object; only answered objects are stored.
  function answerObjects(s, picks) {
    const a = s.answers['POST-02'] || { objects: {} };
    for (const o of OBJECTS) {
      if (!ANSWERS.includes(picks[o])) continue;
      const was = a.objects[o];
      a.objects[o] = { first: was && was.first ? was.first : picks[o], latest: picks[o] };
    }
    a.evidence = s.evidence;
    s.answers['POST-02'] = a;
  }
  function skipObjects(s) {
    const a = s.answers['POST-02'] || { objects: {} };
    for (const o of OBJECTS) if (!a.objects[o]) a.objects[o] = { skipped: true };
    a.evidence = s.evidence;
    s.answers['POST-02'] = a;
  }
  const isRight = (item, value) => KEY[item] === value;
  const matches = (object, value) => (value === 'yes') === DETECTED[object];

  // Descriptive counts only. Not sure and skipped are never scored.
  function report(s) {
    const post = (s.answers['POST-02'] || { objects: {} }).objects;
    const count = which => {
      const r = { answered: 0, scored: 0, right: 0, unsure: 0, skipped: 0 };
      for (const o of OBJECTS) {
        const p = post[o];
        if (!p) continue;
        if (p.skipped) { r.skipped++; continue; }
        r.answered++;
        if (p[which] === 'unsure') r.unsure++;
        else { r.scored++; if (matches(o, p[which])) r.right++; }
      }
      return r;
    };
    const paired = OBJECTS.filter(o =>
      ['yes', 'no'].includes((s.predictions[o] || {}).first) && ['yes', 'no'].includes((post[o] || {}).first));
    return {
      first: count('first'),
      latest: count('latest'),
      paired: {
        n: paired.length,
        before: paired.filter(o => matches(o, s.predictions[o].first)).length,
        after: paired.filter(o => matches(o, post[o].first)).length
      }
    };
  }

  // Reset keeps language and predictions (and the taco, which is not evidence).
  function reset(s) {
    const n = blank(s.locale);
    n.predictions = s.predictions;
    n.taco = s.taco;
    n.step.story = s.step.story;
    n.seen = { story: s.seen.story, lab: s.seen.lab };
    n.scene = 'S02';
    return n;
  }
  // Restart keeps only the language.
  const restart = s => blank(s.locale);

  root.Model = {
    OBJECTS, ANSWERS, ROWS, COLS, CELLS, TEST_CELL, DETECTED,
    blank, predict, skipPredictions, select, test, canRecord, record, touch, canRecordTouch, recordTouch,
    progress, answer, answerObjects, skipObjects, isRight, report, reset, restart
  };
  if (typeof module !== 'undefined') module.exports = root.Model;
})(typeof window !== 'undefined' ? window : globalThis);
