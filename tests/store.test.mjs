import test from 'node:test';
import assert from 'node:assert/strict';
import { KEY, createStore } from '../assets/store.js';

const fake = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
};

test('record 는 결과와 마지막 문제를 남긴다', () => {
  const st = fake(); const s = createStore(st);
  s.record('a', true); s.record('b', false); s.record('a', false);
  assert.deepEqual(s.marks(), { a: 'no', b: 'no' });
  assert.equal(s.last(), 'a');
  assert.deepEqual(createStore(st).marks(), { a: 'no', b: 'no' });
});
test('깨졌거나 쓸 수 없는 저장소는 빈 기록으로 동작한다', () => {
  for (const bad of ['{oops', '[]', '"x"', '{"marks":[1,2],"last":5}']) {
    const s = createStore(fake({ [KEY]: bad }));
    assert.deepEqual(s.marks(), {}); assert.equal(s.last(), null);
  }
  const throwing = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); } };
  for (const st of [null, throwing]) {
    const s = createStore(st);
    assert.deepEqual(s.marks(), {});
    assert.doesNotThrow(() => s.record('a', true));
  }
});
