export const KEY = 'toeic-note:v1';

export function createStore(storage) {
  function read() {
    try {
      const data = JSON.parse(storage.getItem(KEY));
      if (!data || typeof data !== 'object' || Array.isArray(data)) return { marks: {}, last: null };
      const m = data.marks;
      const marks = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
      return { marks, last: typeof data.last === 'string' ? data.last : null };
    } catch {
      return { marks: {}, last: null };
    }
  }
  return {
    marks: () => read().marks,
    last: () => read().last,
    record(id, ok) {
      const { marks } = read();
      try {
        storage.setItem(KEY, JSON.stringify({ marks: { ...marks, [id]: ok ? 'ok' : 'no' }, last: id }));
      } catch { /* 저장이 막혀도 풀이는 계속된다 */ }
    },
  };
}

export function browserStore() {
  let storage = null;
  try { storage = window.localStorage; } catch { /* 막힘 */ }
  return createStore(storage);
}
