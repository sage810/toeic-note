import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class TopicsFile(unittest.TestCase):
    def setUp(self):
        self.groups = json.loads((ROOT / 'scripts' / 'topics.json').read_text(encoding='utf-8'))

    def test_vocab_is_last_and_empty(self):
        v = self.groups[-1]
        self.assertEqual((v['id'], v['name'], v['accent'], v['tint'], v['units']),
                         ('vocab', '어휘', '#fbd3b6', '#fdeee2', []))

    def test_grammar_groups_shape(self):
        nos = []
        for g in self.groups[:-1]:
            self.assertRegex(g['accent'], r'^#[0-9a-f]{6}$')
            self.assertRegex(g['tint'], r'^#[0-9a-f]{6}$')
            self.assertTrue(g['units'])
            for u in g['units']:
                nos.append(u['no'])
                self.assertTrue(u['name'] and u['topics'])
                self.assertTrue(all(isinstance(t, str) and t for t in u['topics']))
        self.assertEqual(nos, sorted(set(nos)))   # 단원 번호가 겹치지 않고 순서대로


if __name__ == '__main__':
    unittest.main()
