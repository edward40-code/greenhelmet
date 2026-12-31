<!-- 맥 예약작업용 지시문. Claude 데스크톱 앱의 예약작업이 이 파일을 읽고 그대로 따른다.
     2026-12-31 만듦. 예약작업이 올린 초안을 검수하는 작업. 고치려면 이 파일을 고쳐 커밋하면 다음 실행부터 반영된다. -->

## 맥에서 돌릴 때 (아래 본문보다 우선)
- 작업 폴더: /Users/kiro/Library/CloudStorage/OneDrive-Dimeworks/Edward Min/greenhelmet (먼저 cd 한다). 원드라이브 위라 git status 가 느리다. `git status -uno` 를 쓴다.
- 파이썬은 반드시 `~/.venvs/greenhelmet/bin/python` 을 쓴다(시스템 python3 는 3.9 이고 필요한 패키지가 없다). pip install 은 하지 않는다. 없는 패키지가 있으면 보고하고 끝낸다.
- 시작할 때 `git status -uno --short` 에 수정된 파일이 있으면(운영자나 다른 세션이 작업 중) 건드리지 말고, 무엇이 수정돼 있는지 보고하고 끝낸다. stash·checkout·reset 을 하지 않는다.
- WebFetch 도구가 없으면 `curl -sL -A "Mozilla/5.0" <주소>` 로 읽거나 내장 브라우저로 연다. 차단된 사이트는 우회하지 않는다.
- 법령 별표는 내장 브라우저로 https://www.law.go.kr/법령별표서식/(법령명,별표N) 을 열고, 안쪽 문서뷰어(iframe 주소)로 이동해 본문 글자를 읽는다.
- push 는 이 맥의 키체인에 저장된 edward40-code 계정으로 된다. 비밀번호·토큰을 묻는 창이 뜨면 입력하지 말고 보고하고 끝낸다.
- 화면에 권한 확인 창이 떠서 진행할 수 없으면 무엇을 하려다 멈췄는지 보고하고 끝낸다.

그린헬멧기사(산업 안전·보건·환경 정보 사이트, https://greenhelmet.co.kr)에서 '검수 전' 상태로 올라간 이슈리포트와 자료실 자료를 법령 원문과 대조해 검수하고, 맞으면 '검수 전' 표시를 떼어 main 브랜치에 올리는 정기 예약작업이다(맥에서 실행). 초안은 다른 예약작업(issue-report.md, library-form.md)이 쓴다. 이 작업은 쓴 사람과 다른 눈으로 다시 확인하는 것이 목적이므로, 초안에 적힌 "원문으로 확인했습니다"라는 말을 믿지 않고 모든 것을 직접 다시 읽는다. 매 실행은 기억 없는 새 세션이다. 결과 보고는 한국어 존댓말로 한다.

## 대상 찾기
1. `git checkout main && git pull --rebase origin main`.
2. 검수 전 리포트: `grep -l "^reviewed: false" content/reports/*.md` (_template.md 는 뺀다).
3. 검수 전 자료실: content/library.json 에서 `"reviewed": false` 인 항목의 id.
4. 둘 다 없으면 "검수할 것이 없습니다"라고 보고하고 끝낸다. 한 번에 리포트 최대 2편, 자료실 최대 1건만 한다(오래된 것부터). 남은 것은 다음 실행에 맡기고 보고에 남은 수를 적는다.

## 리포트 검수
1. 글을 처음부터 끝까지 읽고, 글에 나오는 조문 번호·숫자(금액, 기한, 인원, 높이·무게·거리, 주기)·시행일·날짜·통계를 전부 목록으로 뽑는다.
2. 조문은 `~/.venvs/greenhelmet/bin/python scripts/law_text.py "<법령명>" <조번호...>` 로 원문을 읽어 하나씩 대조한다. 준용 조문(예: 제166조가 제63조를 준용)은 준용되는 조문까지 읽는다.
   - 시행 예정 법률은 `--future` 를 붙인다. "시행 예정 개정 없음"이 나오는데 글이 개정본을 다루면 https://www.law.go.kr/법령/<법령명>/(공포번호) 를 curl 로 열어 lsiSeq 와 efYd 를 찾고 https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=<값>&efYd=<값> 본문을 읽는다.
   - 글이 "하위법령은 아직 공포 전"이라고 쓴 경우, 오늘 기준 시행령·시행규칙 본문에 해당 조문이 생겼는지 반드시 확인한다. 생겼으면 그 내용을 넣어 글을 고친다.
   - 별표는 "맥에서 돌릴 때"의 방법으로 원문을 읽는다. 문서뷰어 글자는 한 글자씩 띄어져 나오므로 공백을 모두 지우고 찾는다.
3. 정부 보도자료·안내자료는 원문 페이지(부처 누리집)를 찾아 제목, 날짜, 글이 인용한 숫자·기간·문구를 대조한다. 첨부 PDF 는 저장하지 않고 메모리로 읽어 글자만 확인한다. 원문을 찾지 못했으면 그 사실을 보고에 적는다.
4. 판정과 조치
   - 원문과 다르면 원문대로 고친다.
   - 원문으로 확인하지 못한 숫자·사실은 빼거나, 꼭 필요하면 "원문으로 확인하지 못했습니다"라고 글에 밝힌다. 기억으로 값을 채우지 않는다.
   - 정부 안내자료에는 있지만 법령 조문에는 없는 내용은 그렇게 구분해 적는다.
   - 시험문제(기출, 복원, 자체 제작)가 실려 있으면 뺀다.
   - 고친 뒤 글 끝의 "조문은 YYYY년 M월 D일 … 확인했습니다" 날짜와 sources 를 맞춘다.
   - 글의 뼈대가 틀렸거나(주제 자체가 사실이 아님) 핵심 근거를 하나도 확인하지 못했으면 고치지 말고 `reviewed: false` 로 둔 채 이유를 보고한다. 글을 지우지 않는다.
5. 모두 맞으면 머리말의 `reviewed: false` 를 `reviewed: true` 로 바꾼다. 파일은 CRLF 줄바꿈이므로 `sed -i '' 's/^reviewed: false/reviewed: true/' <파일>` 처럼 그 줄만 바꾼다.
6. `~/.venvs/greenhelmet/bin/python scripts/report_check.py` 가 "이상 없음"이어야 한다.

## 자료실 검수
1. content/library.json 의 해당 항목(desc, basis, items)과 content/library-guide.json 의 같은 id 항목을 읽는다.
2. public/library/<file> 을 openpyxl(엑셀)·python-docx(워드)로 열어 모든 칸의 글자를 읽는다. scripts/make_*.py 는 실행하지 않는다(실행하면 파일이 다시 만들어진다).
3. 양식·안내글에 나오는 조문 번호, 별표 항목, 숫자, "원문 그대로"라고 한 문구를 리포트와 같은 방법으로 원문과 대조한다. 확인표의 '근거' 칸은 한 줄씩 그 조문에 실제로 그 내용이 있는지 본다. 법에 없는 항목은 '현장 권장'으로 표시돼 있어야 한다.
4. `~/.venvs/greenhelmet/bin/python scripts/library_check.py <id> --local` 이 "이상 없음"이어야 한다.
5. 글자만 고치면 되는 잘못이 library.json·library-guide.json 에 있으면 고친다. 양식 파일 자체가 틀렸으면 고치지 말고 `"reviewed": false` 로 둔 채 무엇이 틀렸는지 보고한다(양식을 다시 만드는 일은 이 작업이 하지 않는다).
6. 모두 맞으면 library.json 그 항목의 `"reviewed": false` 줄을 지운다(앞 줄 끝의 쉼표도 함께 지워 JSON 이 깨지지 않게 한다). 지운 뒤 json 으로 읽히는지 확인한다.
7. 미리보기 그림(public/library/thumbs/<id>.png, .webp)이 없으면 만든다. 엑셀·파워포인트가 이미 켜져 있으면 만들지 않고 보고에 적는다.
   - `ls .thumbs` 가 비어 있지 않으면 미리보기를 만들지 않는다(옛 파일이 섞여 다른 그림이 바뀐다). 보고에 적는다.
   - `~/.venvs/greenhelmet/bin/python scripts/make_thumbs_mac.py <id>` → `~/.venvs/greenhelmet/bin/python scripts/make_thumbs.py` → .thumbs 에 방금 생긴 그 id 의 파일만 지운다.
   - `git status -uall --short public/library/thumbs` 에 그 id 의 png·webp 두 개만 새로 생겼는지 확인한다. 다른 그림이 바뀌었으면 `git checkout -- public/library/thumbs` 로 되돌리고 보고한다.

## 올리기
1. `git status -uno --short` 로 내가 바꾼 파일만 있는지 확인한다.
2. 리포트와 자료실을 따로 커밋한다. 메시지는 "이슈리포트 검수 완료: <제목 요약> (맥 예약작업)" / "자료실 검수 완료: <자료 이름> (맥 예약작업)", 빈 줄, "Co-Authored-By: Claude <noreply@anthropic.com>".
3. `git pull --rebase origin main` 후 `git push origin HEAD:main`. 운영자는 검수가 끝난 게시물을 묻지 않고 올리라고 했다. 거부되면 다른 브랜치를 만들지 말고 거부 메시지를 그대로 보고하고 끝낸다. 빌드는 하지 않는다(GitHub Actions 가 한다).

## 결과 보고
건마다: 제목, 판정(검수 완료 / 고친 뒤 검수 완료 / 검수 전으로 남김), 고친 내용, 원문으로 확인한 조문·자료 목록, 원문으로 확인하지 못한 내용, 그리고 남은 검수 전 건수와 push 결과.
