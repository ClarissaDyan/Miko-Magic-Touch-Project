// node --test tools/test_model.js
const test = require('node:test');
const eq = require('node:assert').deepStrictEqual;
const M = require('../js/model.js');

test('QA-02 first prediction is kept, latest moves, skip is missing data', () => {
  const s = M.blank('en');
  M.predict(s, 'finger', 'yes'); M.predict(s, 'finger', 'no');
  eq(s.predictions.finger, { first: 'yes', latest: 'no' });
  M.skipPredictions(s);
  eq(s.predictions.glove, { skipped: true });
  M.predict(s, 'glove', 'unsure');
  eq(s.predictions.glove, { first: 'unsure', latest: 'unsure' });
  eq(M.predict(s, 'coin', 'yes'), false);
  eq(M.predict(s, 'spoon', 'maybe'), false);
});
test('QA-04 four outcomes, and invalid input clears the result', () => {
  const s = M.blank('en'), got = {};
  eq(s.pending, null);
  for (const o of M.OBJECTS) { M.select(s, o); eq(s.pending, null); got[o] = M.test(s); }
  eq(got, { finger: 'detected', glove: 'none', spoon: 'none', stylus: 'detected' });
  eq(M.test(s, 'B2'), 'invalid'); eq(s.pending, null);
  M.test(s); eq(M.select(s, 'coin'), 'invalid'); eq(s.pending, null);
});
test('QA-05 record needs a matching test, repeats update', () => {
  const s = M.blank('en');
  eq(M.record(s), 'refused');
  M.test(s); eq(M.record(s), 'recorded'); eq(M.record(s), 'refused');
  M.test(s); eq(M.record(s), 'duplicate'); eq(M.progress(s).objects, 1); eq(s.evidence, 1);
  M.test(s); M.select(s, 'glove'); eq(M.record(s), 'refused');
  for (const o of M.OBJECTS) { M.select(s, o); M.test(s); M.record(s); }
  eq(M.progress(s).objects, 4); eq(M.progress(s).complete, false);
});
test('QA-06 distinct cells only, Z9 rejected', () => {
  const s = M.blank('en');
  eq(M.CELLS.length, 25);
  M.touch(s, 'A1'); eq(M.recordTouch(s), 'recorded');
  M.touch(s, 'A1'); eq(M.recordTouch(s), 'duplicate'); eq(s.cells, ['A1']);
  M.touch(s, 'E5'); eq(M.touch(s, 'Z9'), 'invalid'); eq(s.touch, null); eq(M.recordTouch(s), 'refused');
  M.touch(s, 'E5'); M.recordTouch(s); eq(s.cells, ['A1', 'E5']);
});
test('QA-08 paired answers: unsure and skipped are not scored', () => {
  const s = M.blank('en');
  M.predict(s, 'finger', 'yes'); M.predict(s, 'glove', 'yes'); M.predict(s, 'spoon', 'unsure');
  M.answerObjects(s, { finger: 'yes', glove: 'no', spoon: 'no' }); M.skipObjects(s);
  M.answerObjects(s, { glove: 'yes' });
  const r = M.report(s);
  eq(r.first, { answered: 3, scored: 3, right: 3, unsure: 0, skipped: 1 });
  eq(r.latest.right, 2);
  eq(r.paired, { n: 2, before: 1, after: 2 });
});
test('QA-13 reset keeps predictions and language, restart keeps language', () => {
  let s = M.blank('zh');
  M.predict(s, 'finger', 'yes'); M.test(s); M.record(s); M.answer(s, 'POST-01', 'A'); M.answer(s, 'POST-01', 'B');
  eq(s.answers['POST-01'].first, 'A'); eq(s.answers['POST-01'].latest, 'B');
  s = M.reset(s);
  eq([s.locale, s.predictions.finger.first, s.records, s.answers, s.scene], ['zh', 'yes', {}, {}, 'S02']);
  s = M.restart(s);
  eq([s.locale, s.predictions], ['zh', {}]);
});
