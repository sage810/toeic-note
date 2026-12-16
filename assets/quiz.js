import data from './questions.js';
import { LETTERS, toHtml, rowOf, nextIn, noteBox, verdict } from './logic.js';
import { browserStore } from './store.js';

const LIST = '../#rc5';
const store = browserStore();
const id = new URLSearchParams(location.search).get('id');
const q = data.questions[id];
const row = q && rowOf(data.rows, id);

const win = document.createElement('main');
win.className = 'win quiz';
document.body.prepend(win);

if (!row) {
  win.innerHTML = `<div class="titlebar"><span class="where">RC › Part 5</span><a href="${LIST}">목록</a></div>
    <div class="body"><p class="q">문제를 찾을 수 없어요.</p><div class="nav"><a class="btn main" href="${LIST}">목록으로</a></div></div>`;
} else {
  win.dataset.qid = id;
  draw(null);
}

function position() {
  const n = row.ids.length;
  const at = row.ids.indexOf(id) + 1;
  const dots = n <= 6 ? row.ids.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('') : '';
  return `<div class="dots">${dots}<span>${at} / ${n}</span></div>`;
}

function result(picked) {
  const v = verdict(q, picked);
  const note = noteBox(q);
  const next = nextIn(row, id);
  return `<div class="res">
    <div class="verdict ${v.ok ? 'ok' : 'no'}" id="verdict" tabindex="-1">${toHtml(v.text)}</div>
    <div class="box"><h3>정답 찾는 과정</h3><ol>${q.steps.map((s) => `<li>${toHtml(s)}</li>`).join('')}</ol></div>
    ${note ? `<div class="box mine"><h3>${toHtml(note.title)}</h3>${note.body ? `<p>${toHtml(note.body)}</p>` : ''}</div>` : ''}
    <div class="box tip"><h3>Tip</h3><p>${toHtml(q.tip)}</p></div>
    <div class="nav"><button class="btn" id="retry" type="button">다시 풀기</button>${
      next ? `<a class="btn main" href="?id=${next}">다음 문제 →</a>` : `<a class="btn main" href="${LIST}">목록으로</a>`}</div>
  </div>`;
}

function draw(picked) {
  const tag = row.no ? `${row.no} ${row.name}` : row.name === '어휘 문제' ? '어휘' : row.name;
  const opts = q.options.map((text, k) => {
    let cls = 'opt', mark = '';
    if (picked !== null) {
      if (k === q.answer) { cls += ' ok'; mark = '정답 ✓'; }
      else if (k === picked) { cls += ' no'; mark = '내가 고른 답 ✗'; }
      else cls += ' dim';
    }
    return `<button class="${cls}" type="button" data-k="${k}"${picked !== null ? ' disabled' : ''}><span class="l">${LETTERS[k]}</span><span>${toHtml(text)}</span><span class="m">${mark}</span></button>`;
  }).join('');
  win.innerHTML = `<div class="titlebar"><span class="where">RC › Part 5 › ${toHtml(row.unit)}</span><a href="${LIST}">목록</a></div>
    <div class="body">
      <div class="meta"><span class="tag">${toHtml(tag)}</span>${position()}</div>
      <p class="q">${toHtml(q.q)}</p>
      <div class="opts">${opts}</div>
      ${picked !== null ? result(picked) : ''}
    </div>`;
  document.title = `${tag} · toeic 오답노트`;
  if (picked === null) {
    win.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      store.record(id, k === q.answer);
      draw(k);
      document.getElementById('verdict').focus();
    }));
  } else {
    document.getElementById('retry').addEventListener('click', () => draw(null));
  }
}
