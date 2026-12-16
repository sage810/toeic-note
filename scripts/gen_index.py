"""questions/*.json 을 검사하고 assets/questions.js 를 만든다."""
import datetime
import json
import pathlib
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')

DATE = re.compile(r'\d{4}-\d{2}-\d{2}')


def topic_index(topics):
    """주제 번호(와 "vocab") -> 줄 정보(ids 뺀 rows 항목). 넣는 순서가 목록 순서."""
    index = {}
    for g in topics:
        base = {'groupId': g['id'], 'group': g['name'], 'tint': g['tint'], 'accent': g['accent']}
        if g['id'] == 'vocab':
            index['vocab'] = {'key': 'vocab', **base, 'unit': '어휘', 'no': '', 'name': '어휘 문제'}
        for u in g['units']:
            for i, name in enumerate(u['topics'], 1):
                no = f"{u['no']}.{i}"
                index[no] = {'key': no, **base, 'unit': f"{u['no']} {u['name']}", 'no': no, 'name': name}
    return index


def _is_int(x):
    return type(x) is int


def _text(x):
    return isinstance(x, str) and x.strip() != ''


def check(q, stem, topic_ids):
    errs = []
    if q.get('id') != stem:
        errs.append('id 가 파일 이름과 달라요')
    if q.get('part') != 5 or not _is_int(q.get('part')):
        errs.append('part 는 5 여야 해요')
    if not isinstance(q.get('topic'), str) or q['topic'] not in topic_ids:
        errs.append(f'topic "{q.get("topic")}" 가 목차에 없어요')
    for k in ('q', 'tip'):
        if not _text(q.get(k)):
            errs.append(f'{k} 칸이 없거나 비어 있어요')
    opts = q.get('options')
    if not (isinstance(opts, list) and len(opts) == 4 and all(_text(o) for o in opts)):
        errs.append('options 는 보기 4개여야 해요')
    answer = q.get('answer')
    if not (_is_int(answer) and 0 <= answer <= 3):
        errs.append('answer 는 0~3 이어야 해요')
    if 'mine' in q:
        mine = q['mine']
        if not (_is_int(mine) and 0 <= mine <= 3 and mine != answer):
            errs.append('mine 은 0~3 이고 answer 와 달라야 해요')
    steps = q.get('steps')
    if not (isinstance(steps, list) and steps and all(_text(s) for s in steps)):
        errs.append('steps 는 문장이 하나 이상 있어야 해요')
    added = q.get('added')
    try:
        if not (isinstance(added, str) and DATE.fullmatch(added)):
            raise ValueError
        datetime.date.fromisoformat(added)
    except ValueError:
        errs.append('added 는 2026-12-16 같은 날짜여야 해요')
    if 'note' in q and not _text(q['note']):
        errs.append('note 는 글이어야 해요')
    return errs


def build(topics, questions):
    index = topic_index(topics)
    ids = {}
    for q in sorted(questions, key=lambda q: (q['added'], q['id'])):
        ids.setdefault(q['topic'], []).append(q['id'])
    rows = [{**info, 'ids': ids[key]} for key, info in index.items() if key in ids]
    out = {}
    for q in questions:
        item = {k: q[k] for k in ('topic', 'q', 'options', 'answer')}
        if 'mine' in q:
            item['mine'] = q['mine']
        item['steps'] = q['steps']
        if 'note' in q:
            item['note'] = q['note']
        item['tip'] = q['tip']
        out[q['id']] = item
    return {'rows': rows, 'questions': out}


def run(root):
    topics = json.loads((root / 'scripts' / 'topics.json').read_text(encoding='utf-8'))
    topic_ids = topic_index(topics).keys()
    problems, questions = [], []
    folder = root / 'questions'
    for path in sorted(folder.glob('*.json')) if folder.is_dir() else []:
        name = f'questions/{path.name}'
        try:
            q = json.loads(path.read_text(encoding='utf-8'))
        except (ValueError, OSError):
            problems.append(f'✖ {name}: JSON 으로 읽을 수 없어요')
            continue
        if not isinstance(q, dict):
            problems.append(f'✖ {name}: JSON 으로 읽을 수 없어요 (객체가 아니에요)')
            continue
        errs = check(q, path.stem, topic_ids)
        problems += [f'✖ {name}: {e}' for e in errs]
        if not errs:
            questions.append(q)
    if problems:
        print('\n'.join(problems), file=sys.stderr)
        return 1
    data = build(topics, questions)
    target = root / 'assets' / 'questions.js'
    target.parent.mkdir(exist_ok=True)
    body = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    target.write_text(f'// 생성물입니다. 고치지 마세요. npm run index 로 다시 만들어요.\nexport default {body};\n',
                      encoding='utf-8', newline='\n')
    print(f'✔ 문제 {len(questions)}개 · 줄 {len(data["rows"])}개')
    return 0


if __name__ == '__main__':
    sys.exit(run(pathlib.Path(__file__).resolve().parent.parent))
