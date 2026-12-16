import contextlib
import io
import json
import pathlib
import shutil
import sys
import tempfile
import unittest

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'scripts'))
from gen_index import run  # noqa: E402


def good(**over):
    q = {
        'id': 'q0001',
        'part': 5,
        'topic': '1.13',
        'added': '2026-12-16',
        'q': 'The marketing team reviewed the proposal ------- before sending it to the client.',
        'options': ['careful', 'carefully', 'care', 'carefulness'],
        'answer': 1,
        'mine': 0,
        'steps': [
            '문장 뼈대를 찾아요: The marketing team(주어) reviewed(동사) the proposal(목적어). 이미 완성된 문장이에요.',
            '완성된 문장에 덧붙는 말은 **부사** 자리예요.',
            '보기에서 부사는 **carefully** 하나예요.',
        ],
        'note': '빈칸 앞에 명사 proposal 이 있어서 형용사 careful 을 골랐어요. 그런데 형용사는 명사 앞에서 꾸며요.',
        'tip': '빈칸을 가리고 읽어도 문장이 완성되면 부사.',
    }
    q.update(over)
    return q


def out(root):
    text = (root / 'assets' / 'questions.js').read_text(encoding='utf-8')
    body = text.split('export default ', 1)[1]
    return json.loads(body[:body.rindex(';')])


class GenIndexTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        quiet = contextlib.redirect_stdout(io.StringIO())
        quiet.__enter__()
        self.addCleanup(quiet.__exit__, None, None, None)
        self.root = pathlib.Path(self.tmp.name)
        (self.root / 'scripts').mkdir()
        shutil.copy(HERE.parent / 'scripts' / 'topics.json', self.root / 'scripts' / 'topics.json')

    def put(self, *questions):
        folder = self.root / 'questions'
        folder.mkdir(exist_ok=True)
        for q in questions:
            (folder / f"{q['id']}.json").write_text(json.dumps(q, ensure_ascii=False), encoding='utf-8')

    def run_expecting_failure(self, question=None, name=None):
        if question is not None:
            shutil.rmtree(self.root / 'questions', ignore_errors=True)
            folder = self.root / 'questions'
            folder.mkdir()
            (folder / name).write_text(json.dumps(question, ensure_ascii=False), encoding='utf-8')
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            self.assertEqual(run(self.root), 1)
        return err.getvalue()

    def test_rows_follow_list_order(self):
        self.put(good(id='q0001', topic='1.13', added='2026-12-17'),
                 good(id='q0002', topic='vocab'),
                 good(id='q0003', topic='1.1'),
                 good(id='q0004', topic='1.13', added='2026-12-16'))
        self.assertEqual(run(self.root), 0)
        rows = out(self.root)['rows']
        self.assertEqual([r['key'] for r in rows], ['1.1', '1.13', 'vocab'])
        self.assertEqual(rows[1]['ids'], ['q0004', 'q0001'])            # 올린 날 순서
        self.assertEqual(rows[1], {'key': '1.13', 'groupId': 'basic', 'group': '품사와 문장', 'tint': '#e3f3f6',
                                   'accent': '#a9dce4', 'unit': '1 품사', 'no': '1.13', 'name': '부사 자리',
                                   'ids': ['q0004', 'q0001']})
        self.assertEqual(rows[2], {'key': 'vocab', 'groupId': 'vocab', 'group': '어휘', 'tint': '#fdeee2',
                                   'accent': '#fbd3b6', 'unit': '어휘', 'no': '', 'name': '어휘 문제', 'ids': ['q0002']})

    def test_same_day_orders_by_id(self):
        self.put(good(id='q0009'), good(id='q0002'))
        run(self.root)
        self.assertEqual(out(self.root)['rows'][0]['ids'], ['q0002', 'q0009'])

    def test_question_fields(self):
        q = good(); del q['mine']; del q['note']
        self.put(q); run(self.root)
        self.assertEqual(set(out(self.root)['questions']['q0001']), {'topic', 'q', 'options', 'answer', 'steps', 'tip'})
        self.put(good()); run(self.root)
        self.assertEqual(set(out(self.root)['questions']['q0001']),
                         {'topic', 'q', 'options', 'answer', 'steps', 'tip', 'mine', 'note'})

    def test_empty_or_missing_folder_is_fine(self):
        self.assertEqual(run(self.root), 0)                               # questions/ 폴더가 없음
        self.assertEqual(out(self.root), {'rows': [], 'questions': {}})

    def test_rejects(self):
        cases = [
            (dict(id='q0002'), 'id 가 파일 이름과 달라요'),
            (dict(part=6), 'part 는 5 여야 해요'),
            (dict(topic='99.1'), 'topic "99.1" 가 목차에 없어요'),
            (dict(topic=['1.13']), "topic \"['1.13']\" 가 목차에 없어요"),
            (dict(q=''), 'q 칸이 없거나 비어 있어요'),
            (dict(options=['a', 'b', 'c']), 'options 는 보기 4개여야 해요'),
            (dict(answer=4), 'answer 는 0~3 이어야 해요'),
            (dict(answer='1'), 'answer 는 0~3 이어야 해요'),
            (dict(mine=1), 'mine 은 0~3 이고 answer 와 달라야 해요'),
            (dict(steps=[]), 'steps 는 문장이 하나 이상 있어야 해요'),
            (dict(tip=None), 'tip 칸이 없거나 비어 있어요'),
            (dict(added='12/16'), 'added 는 2026-12-16 같은 날짜여야 해요'),
            (dict(note=3), 'note 는 글이어야 해요'),
        ]
        for over, msg in cases:
            with self.subTest(msg=msg):
                err = self.run_expecting_failure(good(**over), name='q0001.json')   # run() == 1, stderr 를 돌려줌
                self.assertIn('questions/q0001.json', err)
                self.assertIn(msg, err)

    def test_bad_json_names_the_file_and_keeps_old_output(self):
        self.put(good()); run(self.root)
        before = (self.root / 'assets' / 'questions.js').read_text(encoding='utf-8')
        (self.root / 'questions' / 'q0002.json').write_text('{"id": "q0002",', encoding='utf-8')
        err = self.run_expecting_failure()
        self.assertIn('questions/q0002.json', err)
        self.assertIn('JSON 으로 읽을 수 없어요', err)
        self.assertEqual((self.root / 'assets' / 'questions.js').read_text(encoding='utf-8'), before)

    def test_committed_questions_js_is_up_to_date(self):
        # 문제나 목차를 고치고 npm run index 를 잊으면 사이트가 예전 내용을 보여 주므로, 저장소의 실제 파일로 다시 만들어 견준다.
        shutil.copytree(HERE.parent / 'questions', self.root / 'questions')
        self.assertEqual(run(self.root), 0)
        fresh = (self.root / 'assets' / 'questions.js').read_text(encoding='utf-8')
        committed = (HERE.parent / 'assets' / 'questions.js').read_text(encoding='utf-8')
        self.assertEqual(fresh, committed, 'assets/questions.js 가 오래됐어요. npm run index 를 돌리세요.')


if __name__ == '__main__':
    unittest.main()
