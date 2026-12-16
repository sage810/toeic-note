export const LETTERS = ['A', 'B', 'C', 'D'];

export function toHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/-{3,}/g, '<span class="blank"></span>');
}

export const rowOf = (rows, id) => rows.find((r) => r.ids.includes(id));

export function startOf(row, marks) {
  return row.ids.find((id) => !marks[id]) ?? row.ids[0];
}

export function nextIn(row, id) {
  return row.ids[row.ids.indexOf(id) + 1] ?? null;
}

export function resumeTarget(rows, marks, lastId) {
  const row = lastId ? rowOf(rows, lastId) : undefined;
  if (row) {
    const here = row.ids.find((id) => !marks[id]);
    if (here) return here;
  }
  const ids = rows.flatMap((r) => r.ids);
  return ids.find((id) => !marks[id]) ?? ids.find((id) => marks[id] === 'no') ?? null;
}

export function noteBox(q) {
  const hasMine = q.mine !== undefined;
  const hasNote = Boolean(q.note);
  if (hasMine) {
    const pick = `(${LETTERS[q.mine]}) ${q.options[q.mine]}`;
    return hasNote
      ? { title: `처음에 내가 틀린 이유 · ${pick}`, body: q.note }
      : { title: `처음에 내가 고른 답 · ${pick}`, body: null };
  }
  return hasNote ? { title: '내가 헷갈린 점', body: q.note } : null;
}

export function verdict(q, picked) {
  return picked === q.answer
    ? { ok: true, text: '맞았어요!' }
    : { ok: false, text: `아쉬워요. 정답은 (${LETTERS[q.answer]}) ${q.options[q.answer]}` };
}

export const markLabel = (mark) => (mark === 'ok' ? '맞힘' : mark === 'no' ? '또 틀림' : '아직 안 풂');
