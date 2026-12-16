<!-- 출처: https://github.com/multica-ai/andrej-karpathy-skills (CLAUDE.md) -->

# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## 프로젝트 규칙

토익 Part 5 오답노트 사이트다(주소: https://sage810.github.io/toeic/). 다시 보고 싶은 문제를 올려 두고, 목록에서 골라 다시 푼다. 빌드 없이 파일을 그대로 올리는 정적 사이트이고, 색·글꼴·테두리는 english-grammar 사이트와 같다(`.design/style-lock.md`).
용어: **LC / RC** › **Part**(지금은 Part 5 만) › **묶음**(문법 5개 + 어휘) › **단원**(1~16) › **주제**(`단원.순번`, 예: 1.13). 어휘는 묶음 하나뿐이고 단원·주제가 없다. 문제 번호는 `q0001` 처럼 올린 순서다.

### 화면 규칙 (바꾸려면 사용자에게 먼저 묻는다)

- 날짜, 연속 기록, 밀린 개수, 전체 진행률 숫자를 화면 어디에도 넣지 않는다. `added` 는 같은 주제 안의 순서를 정하는 데만 쓰고 `assets/questions.js` 에도 내보내지 않는다.
- 문제가 있는 주제·단원·묶음만 목록에 보인다. 문제가 없는 곳은 나오지 않는다.
- 문제 화면에는 문제가 하나만 보인다.
- 문제를 올릴 때 분류(주제 번호 또는 어휘)는 Claude 가 제안한다. 사용자에게 고르게 하지 않는다.

### 문제 올리기 ("문제 올려줘")

사용자가 사진이나 글로 문제를 주고, 정답과 자기가 고른 답, 왜 그렇게 골랐는지 한마디를 말한다. 여러 문제를 한꺼번에 줘도 된다. 순서는 이렇다.

1. 문제를 읽는다. 사진은 읽기만 하고 저장소에 저장하지 않는다.
2. **같은 포인트, 같은 함정을 가진 새 문장으로 다시 쓴다.** 보기도 새로 만든다. 원문은 파일에 남기지 않는다.
3. 정답 찾는 과정(2~4단계)과 tip 을 쓴다. `note` 는 사용자의 한마디를 바탕으로 쓰고, 사용자가 말하지 않은 이유를 지어내지 않는다. 한마디가 없으면 비운다. 사용자가 맞힌 문제면 `mine` 을 비운다.
4. 분류를 정한다(주제 번호 또는 어휘).
5. **바꿔 쓴 문제와 분류를 한 번에 보여 주고 확인을 받는다.** 사용자가 정답을 말하지 않았고 정답에 확신이 없으면 이때 묻는다. 확인을 받기 전에는 파일을 만들지 않는다.
6. 확인을 받으면 `questions/qNNNN.json` 을 만들고, `npm run index` 로 `assets/questions.js` 를 다시 만들고, 미리보기로 확인하고 커밋한다. 새 번호는 `questions/` 의 가장 큰 번호 + 1 이다.
7. push 는 사용자가 요청할 때만 한다.

파일 칸(JSON):

| 칸 | 뜻 | 꼭 있어야 하나 |
|---|---|---|
| `id` | 파일 이름과 같은 번호 | 예 |
| `part` | 지금은 `5` 만 | 예 |
| `topic` | 문법이면 주제 번호(`"1.13"`), 어휘면 `"vocab"` | 예 |
| `added` | 올린 날(`YYYY-MM-DD`). 같은 주제 안의 순서에만 쓰고 화면에는 보이지 않는다 | 예 |
| `q` | 문제 글. 빈칸은 `-------` | 예 |
| `options` | 보기 4개 | 예 |
| `answer` | 정답 보기의 순번(0부터) | 예 |
| `mine` | 처음에 사용자가 고른 보기의 순번(0부터) | 아니오 |
| `steps` | 정답 찾는 과정. 짧은 문장 2~4개 | 예 |
| `note` | 사용자의 한마디를 바탕으로 쓴 글(왜 틀렸는지, 무엇이 헷갈렸는지) | 아니오 |
| `tip` | 한두 줄 | 예 |

- 글 안에서는 `**굵게**` 만 쓴다. 다른 서식은 넣지 않는다.
- 사용자는 "틀린 문제"가 아니라 "다시 보고 싶은 문제"를 올린다. 맞혔지만 헷갈린 문제도 올릴 수 있으므로 `mine` 과 `note` 는 없어도 된다.
- Part 5 가 아닌 문제(LC, Part 6 · 7)를 받으면: 아직 만들지 않았다고 알리고, 지금 그 Part 를 설계해 붙일지 묻는다.

### 문제 고치기

- "q0012 tip 고쳐줘"처럼 말하면 `questions/<id>.json` 을 고치고 `npm run index` 를 돌린다. `assets/questions.js` 는 생성물이라 손으로 고치지 않는다.

### 목차 맞추기 ("목차 맞춰줘")

- GitHub 의 english-grammar 저장소에서 최신 `scripts/index-data.json` 을 읽어 `scripts/topics.json` 을 다시 만든다(어휘 묶음은 유지).
- 옮기는 규칙: 묶음은 `id`·`name`·`accent`·`tint` 만 그대로 두고 `areas` 를 `units` 로 바꾼다. 단원은 `no`·`name` 만 두고 `items` 를 `topics` 로 바꾸되 각 주제는 `items[].t` 글자만 넣는다(`sub`·`desc`·`star`·`lc`·`d` 는 버린다). 어휘 묶음(`id: "vocab"`, `name: "어휘"`, `accent: "#fbd3b6"`, `tint: "#fdeee2"`, `units: []`)은 마지막에 그대로 둔다.
- 번호가 바뀐 주제에 달린 문제는 `topic` 을 새 번호로 옮긴다. 어느 주제가 어디로 갔는지 확실하지 않으면 사용자에게 묻는다.
- 끝나면 `npm run index` 와 `npm test`.

### 이력관리 (git)

- 커밋 메시지는 **한글**로 작성한다.
- 형식: 첫 줄에 `요약: 핵심 내용`을 쓰고, 필요하면 한 줄 띄운 뒤 상세 설명을 쓴다.
  - 예: `CLAUDE.md 추가: Karpathy 코딩 가이드라인 적용`
- push 하면 GitHub Pages(https://sage810.github.io/toeic/)에 자동으로 올라간다. push 는 요청할 때만.

### 피드백 모드 (수정 요청 메모)

- **"피드백 모드"** 또는 **"메모 켜줘"** → `npm run memo` 를 실행해 켠다. 문제 번호를 말하면 `npm run memo -- q0012`(그 문제 화면), Part 탭을 말하면 `npm run memo -- rc5`(`lc1`~`rc7`).
  끝나면 열린 주소 한 줄과 쓰는 법(글 드래그 또는 🎯 요소 고르기 → 📝 메모 → 요청 적기 → 📤 보내기 → "피드백 처리해줘")을 알린다.
- **"피드백 처리해줘"** → `.claude/feedback.md` 의 `[ ]` 항목을 `docs/feedback-mode.md` 4절 순서대로 처리한다(최소 diff, 끝나면 `[x]` + 한 줄).
- **세션 시작 때 `.claude/feedback.md` 에 `[ ]` 항목이 있으면 먼저 알린다.**
- 붙여넣은 `[수정 요청]` 글(GitHub Pages 에서 복사한 것)도 같은 순서로 처리한다.
- "메모 꺼줘" → 주소 끝을 `?memo=0` 으로 열게 안내한다(서버는 끌 필요 없다).
- 설명서: `docs/feedback-mode.md`

### 확인

- 고친 뒤 `npm test`(Python 검사 + Node 시험). 화면은 `npm run serve` 로 켠 미리보기(http://127.0.0.1:8092/)에서 본다.
