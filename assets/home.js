import data from './questions.js';
import { toHtml, startOf, resumeTarget, rowOf, markLabel } from './logic.js';
import { browserStore } from './store.js';

const store = browserStore();
const PARTS = { lc: [1, 2, 3, 4], rc: [5, 6, 7] };
const TABS = ['lc1', 'lc2', 'lc3', 'lc4', 'rc5', 'rc6', 'rc7'];

const win = document.createElement('main');
win.className = 'win';
document.body.prepend(win);

function pill(href, label, on) {
  return `<a href="${href}"${on ? ' aria-selected="true" class="on"' : ''}>${label}</a>`;
}

function resume(marks) {
  const id = resumeTarget(data.rows, marks, store.last());
  if (!id) return '';
  const row = rowOf(data.rows, id);
  return `<a class="go" href="q/?id=${id}"><span class="ic">▶</span><span><b>이어서 풀기</b><small>RC › Part 5 › ${toHtml(row.unit)}</small></span></a>`;
}

function rowHtml(row, marks) {
  const squares = row.ids.map((id, i) => {
    const label = markLabel(marks[id]);
    return `<a class="${marks[id] ?? ''}" href="q/?id=${id}" title="${label}" aria-label="${toHtml(row.name.replace(/ 문제$/, ''))} 문제 ${i + 1} · ${label}"></a>`;
  }).join('');
  return `<div class="row"><a class="row-link" href="q/?id=${startOf(row, marks)}"><span class="no">${toHtml(row.no)}</span><span class="name">${toHtml(row.name)}</span></a><span class="sq">${squares}</span></div>`;
}

function list(marks) {
  let html = '', group = null, unit = null;
  for (const row of data.rows) {
    if (row.groupId !== group) {
      if (unit !== null) html += '</div>';
      unit = null;
      group = row.groupId;
      html += `<div class="bundle">${toHtml(row.group)}</div>`;
    }
    if (row.unit !== unit) {
      if (unit !== null) html += '</div>';
      unit = row.unit;
      html += `<div class="unit"><div class="unit-head" style="background:${row.tint}">${toHtml(row.unit)}</div>`;
    }
    html += rowHtml(row, marks);
  }
  return html + (unit !== null ? '</div>' : '');
}

function draw() {
  const hash = location.hash.slice(1);
  const tab = TABS.includes(hash) ? hash : 'rc5';
  const side = tab.slice(0, 2);
  const marks = store.marks();
  const parts = PARTS[side].map((n) => pill(`#${side === 'lc' ? 'lc' : 'rc'}${n}`, `Part ${n}`, `${side}${n}` === tab)).join('');
  const body = tab === 'rc5' && data.rows.length ? list(marks) : '<p class="empty">아직 올린 문제가 없어요.</p>';
  win.innerHTML = `<div class="titlebar"><span>toeic 오답노트</span><span class="seg">${pill('#lc1', 'LC', side === 'lc')}${pill('#rc5', 'RC', side === 'rc')}</span></div>
    <div class="body">${resume(marks)}<nav class="seg tabs">${parts}</nav>${body}</div>`;
}

addEventListener('hashchange', draw);
addEventListener('pageshow', draw);
draw();
