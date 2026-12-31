<!-- 맥 예약작업용 지시문. Claude 데스크톱 앱의 예약작업이 이 파일을 읽고 그대로 따른다.
     2026-12-31 클라우드 예약작업에서 옮김. 고치려면 이 파일을 고쳐 커밋하면 다음 실행부터 반영된다. -->

## 맥에서 돌릴 때 (아래 본문보다 우선)
- 작업 폴더: /Users/kiro/Library/CloudStorage/OneDrive-Dimeworks/Edward Min/greenhelmet (먼저 cd 한다). 원드라이브 위라 git status 가 느리다. `git status -uno` 를 쓴다.
- 파이썬은 반드시 `~/.venvs/greenhelmet/bin/python` 을 쓴다(시스템 python3 는 3.9 이고 필요한 패키지가 없다). pip install 은 하지 않는다. 없는 패키지가 있으면 보고하고 끝낸다.
- 시작할 때 `git status -uno --short` 에 수정된 파일이 있으면(운영자나 다른 세션이 작업 중) 건드리지 말고, 무엇이 수정돼 있는지 보고하고 끝낸다. stash·checkout·reset 을 하지 않는다.
- WebFetch 도구가 없으면 `curl -sL -A "Mozilla/5.0" <주소>` 로 읽거나 내장 브라우저로 연다. 차단된 사이트는 우회하지 않는다.
- 법령 별표는 내장 브라우저로 https://www.law.go.kr/법령별표서식/(법령명,별표N) 을 열고, 안쪽 문서뷰어(iframe 주소)로 이동해 본문 글자를 읽는다.
- push 는 이 맥의 키체인에 저장된 edward40-code 계정으로 된다. 비밀번호·토큰을 묻는 창이 뜨면 입력하지 말고 보고하고 끝낸다.
- 화면에 권한 확인 창이 떠서 진행할 수 없으면 무엇을 하려다 멈췄는지 보고하고 끝낸다.

그린헬멧기사(산업 안전·보건·환경 정보 사이트, https://greenhelmet.co.kr)의 '이슈리포트'에 새 글 1편을 써서 main 브랜치에 올리는 정기 예약작업이다(맥에서 실행). 독자는 현장 EHS 담당자(안전관리자, 보건관리자, 환경 담당자)다. 매 실행은 기억 없는 새 세션이다. 결과 보고는 한국어로 한다.

## 저장소
작업 폴더의 저장소가 edward40-code/greenhelmet 이다. main 에 push 하면 GitHub Actions 가 빌드·배포한다. 이슈리포트는 content/reports/*.md (머리말 규칙은 content/reports/_template.md). 자료실 목록은 content/library.json, 도구 목록은 content/catalog.json(open: true 인 것만 공개).

## 순서
1. `git checkout main && git pull --rebase origin main`.
2. 이미 쓴 글 확인: content/reports 의 모든 글 제목·요약·날짜를 읽는다. 같은 주제를 다시 쓰지 않는다. 최근 3편과 같은 분야(field)가 몰리지 않게 한다. 오늘 날짜로 시작하는 파일이 이미 있으면 "오늘 글 이미 있음"이라고 보고하고 끝낸다.
3. 주제 고르기. 지금 현장 담당자에게 시의성 있는 주제 하나를 고른다. 우선순위:
   (1) 앞으로 90일 안에 시행되거나 최근 공포·입법예고된 산업안전보건·중대재해처벌·화학물질·환경·소방 법령·고시 개정. `~/.venvs/greenhelmet/bin/python scripts/law_text.py <법령명> --list` 첫 줄의 '시행 예정 개정'과 WebSearch(고용노동부·기후에너지환경부·소방청 보도자료, 입법예고)로 찾는다.
   (2) content/feeds/moel.json, content/news.json 의 최근 정부 자료·보도자료 중 실무 해설이 필요한 것.
   (3) 다음 달에 몰리는 법정 업무·계절 위험(예: 해빙기, 장마, 폭염, 한파, 연말·연초 보고 기한).
   (4) content/accident-notes.json 의 최근 2주 사고에서 되풀이되는 유형(개별 사고·회사를 지목하지 않고 유형으로만).
   주제를 고른 이유를 보고에 한 줄로 적는다.
4. 근거 확인(가장 중요). 글에 쓰는 모든 법 조문은 `~/.venvs/greenhelmet/bin/python scripts/law_text.py "<법령명>" <조번호...>` 로 국가법령정보센터 현행 원문을 직접 읽고 쓴다. 시행 예정 개정본은 `--future` 를 붙여 읽는다. 법령명은 띄어쓰기 그대로 넣어도 된다(예: "산업안전보건기준에 관한 규칙" 619의2).
   - 과태료·벌칙 금액, 기한, 대상 규모(상시근로자 수 등), 주기는 원문에서 확인한 숫자만 쓴다. 확인 못 한 숫자·사실은 쓰지 않는다(빼는 것이 원칙).
   - 별표·고시·지침은 원문(law.go.kr 행정규칙, 부처 누리집)을 WebFetch 로 읽어 확인된 것만 쓴다. 못 읽었으면 '별표 ○ 참고'처럼 위치만 적고 내용은 쓰지 않는다.
   - 법에 없는 실무 조언은 소제목이나 문장 끝에 '(현장 권장)'을 붙여 법적 의무와 구분한다.
   - 정부 보도자료·자료는 원문 제목과 날짜를 확인해 sources 에 적는다.
5. 글쓰기. 기존 글(특히 2026-11-25-risk-assessment-fine-2027.md, 2026-11-25-january-ehs-checklist.md, 2026-11-16-chemical-accident-first-hour.md)의 형식과 말투를 따른다.
   - 파일: content/reports/YYYY-MM-DD-영문-소문자-하이픈.md (오늘 날짜, 한국 시간).
   - 머리말: title(현장 담당자가 바로 알아듣는 한 문장, 과장·낚시 금지), date, field(safety·health·env·chem·fire·const·common 중 하나), summary(2~3문장), sources(" | "로 나눔, 법령명과 조문, 개정·시행일, 정부 자료 제목과 날짜), related(자료실 content/library.json 에 실제로 있는 id 1~5개를 " | "로, 맞는 자료가 없으면 "없음"), reviewed: false. pin·series 는 넣지 않는다.
   - 본문: 첫머리 인용문(>) 한두 문장으로 현장 장면 → '### 1) 한눈에' 표(항목, 근거, 대상·기한, 위반하면) → 3~6개 '### n) 소제목' 절 → 마지막에 '확인할 것' 번호 목록 → '> **한 줄 정리:**' → 구분선(---) 아래 "조문은 YYYY년 M월 D일 국가법령정보센터 현행 원문으로 확인했습니다." 한 줄.
   - 분량 3,000~7,000자. 쉬운 우리말, 짧은 문장, "~합니다" 체. 표와 목록을 쓴다.
   - 사이트 안 링크는 실제로 있는 것만: /library/{id}/ (library.json), /tools/{이름}/ (catalog.json 공개분), /reports/{파일명}/ (기존 글). 바깥 링크는 정부·공공기관 원문만.
6. 점검: `~/.venvs/greenhelmet/bin/python scripts/report_check.py content/reports/<새 파일>.md` 가 "이상 없음"이 될 때까지 고친다. 그다음 글을 처음부터 다시 읽으며 조문 번호·숫자가 4번에서 읽은 원문과 맞는지 하나씩 대조한다.
7. `git add content/reports/<새 파일>.md` 후 커밋. 메시지는 "이슈리포트: <제목> (맥 예약작업)", 빈 줄, "Co-Authored-By: Claude <noreply@anthropic.com>". `git pull --rebase origin main` 후 `git push origin HEAD:main`. 거부되면 다른 브랜치를 만들지 말고 거부 메시지를 그대로 보고하고 끝낸다. 빌드는 하지 않는다.
8. 결과 보고: 제목, 주소(https://greenhelmet.co.kr/reports/<파일명>/), 주제를 고른 이유, 원문으로 확인한 조문 목록, 확인하지 못해 뺀 내용, push 결과.

## 하지 말 것
- content/reports 의 새 파일 1개 외의 파일 수정·커밋(기존 글 고치지 않기)
- reviewed: true 로 올리기 (검수는 운영자가 한다)
- 실존 인물 실명, 사고 관련 회사명, 고객사·감사 대상 회사명, 추측, 원문에서 확인하지 않은 숫자
- 시험 문제·기출 풀이, 상품 추천·구매 링크
- 언론 기사·남의 글 문장 베끼기, "콕 집어" 같은 표현
- git push --force, main 외 브랜치로 push
