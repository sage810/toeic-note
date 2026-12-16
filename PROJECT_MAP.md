# PROJECT_MAP

이 저장소에 어떤 파일이 있는지 적는 지도입니다. english-grammar 저장소와 같은 모양(레트로 창 · 파스텔 · 글꼴)을 쓰지만 구성은 훨씬 작습니다. 화면은 두 장이고, 문제 하나가 파일 하나입니다.

## 파일 목록

| 파일 | 설명 |
|---|---|
| index.html | 첫 화면(GitHub Pages). 빈 틀이고 `assets/home.js` 가 목록을 그린다. 제목줄 + `LC \| RC` 알약 + 이어서 풀기 버튼 + Part 알약 + 그 Part 의 목록(문제가 있는 주제만) |
| q/index.html | 문제 화면(`q/?id=q0001`). 빈 틀이고 `assets/quiz.js` 가 문제 하나를 그린다 |
| assets/site.css | 두 화면이 같이 쓰는 모양. 목록 창 760px, 문제 창 640px |
| assets/home.js | 첫 화면 그리기: LC/RC·Part 탭(주소 `#rc5`), 묶음 › 단원 › 주제 줄과 풀이 네모, 이어서 풀기 |
| assets/quiz.js | 문제 화면 그리기: 보기 선택, 정오 표시, 정답 찾는 과정, 분홍 상자, Tip, 다시 풀기·다음 문제 |
| assets/logic.js | 화면 로직(굵게·빈칸 변환, 이어서 풀기 순서, 다음 문제, 분홍 상자, 네모 글). DOM 을 쓰지 않아 Node 로 시험한다 |
| assets/store.js | 풀이 기록을 브라우저 `localStorage`(키 `toeic-note:v1`)에 저장·읽기 |
| assets/questions.js | 생성물. 문제 데이터를 ES 모듈로 내보낸다(`added` 는 내보내지 않음). `npm run index` 로 만들고 손으로 고치지 않는다 |
| questions/q0001.json ~ q0004.json | 문제 파일. 문제 하나가 파일 하나이고 분류(`topic`)는 파일 안에 있다. 지금은 예시 문제 4개 |
| scripts/gen_index.py | `questions/*.json` 검사(`topics.json` 에 없는 주제, 빠진 칸 등)와 `assets/questions.js` 만들기(`npm run index`) |
| scripts/topics.json | 목차 데이터: 문법 5묶음 › 16단원 › 101주제(english-grammar 에서 옮김) + 어휘 묶음 |
| scripts/serve.mjs | 미리보기 서버(8092) + `/__feedback`(메모를 `.claude/feedback.md` 에 쌓음) |
| scripts/memo.mjs | `npm run memo` — 서버 켜고 `?memo=1` 로 열기 |
| tools/memo.js | 피드백 모드 화면 쪽(`?memo=1`). 위치를 문제 화면이면 '경로 › 주제 › 문제 번호', 첫 화면이면 'LC/RC › Part' 로 적음 |
| docs/feedback-mode.md | 피드백 모드 켜기·쓰는 법·기록 형식·처리 순서 |
| .github/workflows/pages.yml | main 에 push 하면 index.html·q·assets·fonts·tools/memo.js 만 Pages 에 배포(빌드 없이 복사) |
| .design/style-lock.md | 색·글꼴·창 폭·모양 값과 english-grammar 와 다른 점 |
| fonts/ | 쿠키런 400·700·900, 메이플스토리 300·700(woff2) |
| tests/test_gen_index.py | `gen_index.py` 의 검사와 출력 시험 |
| tests/test_topics.py | `topics.json` 구조 시험(어휘 묶음이 맨 뒤·단원 없음 등) |
| tests/logic.test.mjs | `assets/logic.js` 시험 |
| tests/store.test.mjs | `assets/store.js` 시험 |
| package.json | `npm run serve`·`memo`·`index`·`test` |
| CLAUDE.md | 코딩 가이드라인 + 이 프로젝트 규칙(용어, 화면 규칙, 문제 올리기, 목차 맞추기, 피드백 모드) |
| README.md | 사이트 소개, 쓰는 법, 명령 표 |
| .gitignore | 비밀 파일, 브라우저 임시 파일, 피드백 기록, 설계·계획 문서 제외 |

## english-grammar 와 다른 점

- 첫 화면에 왼쪽 고정 목차가 없다. 화면은 목록과 문제 두 장뿐이다.
- 노트·Word 원고·단원 페이지가 없고, 문제가 파일 하나씩이다.
- 미리보기 포트는 8092(english-grammar 는 8091).
