import test from 'node:test';
import assert from 'node:assert/strict';
import { toHtml, rowOf, startOf, nextIn, resumeTarget, noteBox, verdict, markLabel } from '../assets/logic.js';

const rows = [{ key: '1.1', ids: ['a', 'b'] }, { key: '1.13', ids: ['c', 'd', 'e'] }, { key: 'vocab', ids: ['f'] }];
const all = (v) => Object.fromEntries('abcdef'.split('').map((k) => [k, v]));
const q = { options: ['careful', 'carefully', 'care', 'carefulness'], answer: 1 };

test('toHtml', () => {
  assert.equal(toHtml('a < b & **c** "d"'), 'a &lt; b &amp; <strong>c</strong> &quot;d&quot;');
  assert.equal(toHtml('the ------- of'), 'the <span class="blank"></span> of');
  assert.equal(toHtml('-ly 가 붙은'), '-ly 가 붙은');
});
test('rowOf · startOf · nextIn', () => {
  assert.equal(rowOf(rows, 'd').key, '1.13');
  assert.equal(rowOf(rows, 'zzz'), undefined);
  assert.equal(startOf(rows[1], { c: 'ok' }), 'd');
  assert.equal(startOf(rows[1], { c: 'ok', d: 'no', e: 'ok' }), 'c');
  assert.equal(nextIn(rows[1], 'c'), 'd');
  assert.equal(nextIn(rows[1], 'e'), null);
});
test('resumeTarget', () => {
  assert.equal(resumeTarget(rows, {}, null), 'a');
  assert.equal(resumeTarget(rows, { c: 'ok' }, 'c'), 'd');
  assert.equal(resumeTarget(rows, { c: 'ok', d: 'no', e: 'ok' }, 'c'), 'a');
  assert.equal(resumeTarget(rows, { ...all('ok'), d: 'no' }, 'f'), 'd');
  assert.equal(resumeTarget(rows, all('ok'), 'f'), null);
  assert.equal(resumeTarget(rows, { zzz: 'ok' }, 'zzz'), 'a');
  assert.equal(resumeTarget([], {}, null), null);
});
test('noteBox', () => {
  assert.deepEqual(noteBox({ ...q, mine: 0, note: 'x' }), { title: '처음에 내가 틀린 이유 · (A) careful', body: 'x' });
  assert.deepEqual(noteBox({ ...q, mine: 0 }), { title: '처음에 내가 고른 답 · (A) careful', body: null });
  assert.deepEqual(noteBox({ ...q, note: 'x' }), { title: '내가 헷갈린 점', body: 'x' });
  assert.equal(noteBox(q), null);
});
test('verdict · markLabel', () => {
  assert.deepEqual(verdict(q, 1), { ok: true, text: '맞았어요!' });
  assert.deepEqual(verdict(q, 0), { ok: false, text: '아쉬워요. 정답은 (B) carefully' });
  assert.deepEqual(['ok', 'no', undefined].map(markLabel), ['맞힘', '또 틀림', '아직 안 풂']);
});
