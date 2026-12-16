# toeic 오답노트

다시 보고 싶은 토익 Part 5 문제를 올려 두고, 목록에서 골라 다시 푸는 정적 사이트.

주소: https://sage810.github.io/toeic-note/

## 쓰는 법

1. **올리기** — Claude 에게 "문제 올려줘"라고 하며 문제 사진이나 글, 정답, 내가 고른 답, 왜 그렇게 골랐는지 한마디를 준다. Claude 가 같은 포인트의 새 문장으로 바꿔 쓰고 분류를 제안하면, 확인한 뒤 파일이 만들어진다.
2. **풀기** — 첫 화면에서 `이어서 풀기`를 누르거나, 목록에서 주제 줄·네모를 골라 문제 화면으로 들어간다. 보기를 누르면 정오와 해설이 나오고, `다음 문제 →` 로 같은 줄의 다음 문제로 넘어간다. 푼 결과는 그 브라우저에만 저장된다.

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run serve` | 내 컴퓨터에서 미리보기 서버를 켠다(http://127.0.0.1:8092/) |
| `npm run memo` | 미리보기 서버를 켜고 수정 요청 메모(피드백 모드)가 켜진 채로 연다. `npm run memo -- q0012` 는 그 문제, `npm run memo -- rc5` 는 그 Part 탭 |
| `npm run index` | `questions/*.json` 을 검사하고 `assets/questions.js` 를 다시 만든다 |
| `npm test` | Python 검사와 Node 시험을 모두 돌린다 |

Python 3 와 Node 20 이상이 필요하다. 외부 패키지는 쓰지 않는다. `main` 에 push 하면 GitHub Pages 에 자동으로 올라간다(`.github/workflows/pages.yml`).
