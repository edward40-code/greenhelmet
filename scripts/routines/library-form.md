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

그린헬멧기사(산업 안전·보건·환경 정보 사이트, https://greenhelmet.co.kr)의 '자료실'에 새 엑셀 양식 1건을 만들어 main 브랜치에 올리는 정기 예약작업이다(맥에서 실행). 쓰는 사람은 현장 EHS 담당자(안전관리자, 보건관리자, 환경 담당자, 관리감독자)다. 매 실행은 기억 없는 새 세션이다. 결과 보고는 한국어로 한다.

## 저장소
작업 폴더의 저장소가 edward40-code/greenhelmet 이다. main 에 push 하면 GitHub Actions 가 빌드·배포한다.
- 자료 목록: content/library.json (맨 앞이 가장 새 자료)
- 자료 설명(언제 쓰나·작성 방법·작성 근거·활용·자주 틀리는 점): content/library-guide.json
- 파일: public/library/<id>.xlsx
- 양식을 만드는 스크립트: scripts/make_*.py. 공통 도구는 scripts/formkit.py (쓰는 법은 그 파일 맨 위 주석)
- 본보기 한 벌: scripts/make_work_plan_construction_machine.py, library.json 의 id "work-plan-construction-machine" 항목, library-guide.json 의 같은 id. 새 자료는 이 본보기의 짜임·분량·말투를 따른다.

## 순서
1. `git checkout main && git pull --rebase origin main`.
2. 이미 있는 자료 확인. content/library.json 의 모든 id·title·desc 를 읽는다. 같은 주제를 다시 만들지 않는다.
   - 맨 앞 자료의 updated 가 오늘(한국 시간)이면 "오늘 자료 이미 있음"이라고 보고하고 끝낸다.
   - "reviewed": false 인 자료가 4건 이상이면 새로 만들지 않고 "검수 대기 N건"이라고 보고하고 끝낸다.
3. 주제 한 건 고르기. `TZ=Asia/Seoul date +%u` 로 요일을 본다(3=수요일, 6=토요일).
   - 수요일: 작업계획서. scripts/make_work_plan.py 의 WORKS 에 산업안전보건기준에 관한 규칙 [별표 4] 가 작업별로 원문 그대로 들어 있다(제38조제1항 각 호). 이미 단독 자료가 있는 작업은 제2호(work-plan-forklift), 제3호(work-plan-construction-machine), 제11호(work-plan-heavy)다. 아직 단독 자료가 없는 작업 하나를 고른다. 권하는 순서: 제6호 굴착 → 제10호 해체 → 제5호 전기작업 → 제1호 타워크레인 → 제4호 화학설비 → 제8호 교량 → 제7호 터널굴착 → 제9호 채석 → 제12·13호 궤도·입환. library.json 에 그 작업의 단독 자료가 이미 있으면 다음 것으로 넘어간다. 모두 있으면 토요일 규칙을 따른다.
   - 토요일(그 밖의 요일 포함): 다음 중 위에서부터. (1) 다음 달에 몰리는 법정 업무나 계절 위험에 쓰는 양식·점검표. (2) content/reports 의 최근 이슈리포트 중 본문 주제에 맞는 양식이 자료실에 없는 것. (3) content/accident-notes.json 과 content/feeds/accidents.json 의 최근 2주 사고에서 되풀이되는 유형의 작업 전 점검표(개별 사고·회사를 지목하지 않는다).
   - 조문으로 근거를 댈 수 있는 주제만 고른다. 교육자료(PPT), 문서(DOCX), 바깥 링크 자료는 만들지 않는다.
   - 주제를 고른 이유를 보고에 한 줄로 적는다.
4. 근거 확인(가장 중요). 양식과 설명에 쓰는 모든 조문은 `~/.venvs/greenhelmet/bin/python scripts/law_text.py "<법령명>" <조번호...>` 로 국가법령정보센터 현행 원문을 직접 읽고 쓴다(예: `~/.venvs/greenhelmet/bin/python scripts/law_text.py "산업안전보건기준에 관한 규칙" 338 339 340`).
   - law_text.py 는 조문만 읽고 별표는 읽지 못한다. 별표·고시 내용은 저장소에 이미 원문 그대로 옮겨져 있는 것(scripts/make_*.py, scripts/checklists.json)을 그대로 쓰거나, WebFetch 로 원문을 실제로 읽은 것만 쓴다. 읽지 못했으면 '별표 ○ 참고'처럼 위치만 적고 내용은 쓰지 않는다.
   - 금액, 기한, 높이·무게 같은 숫자, 대상 범위, 예외(단서)는 원문에서 확인한 대로만 쓴다. 확인하지 못한 것은 뺀다.
   - 조문이 요구하지 않는 실무 항목은 '현장 권장'이라고 적어 법적 의무와 구분한다.
5. 양식 파일 만들기. scripts/make_<id 의 하이픈을 밑줄로 바꾼 이름>.py 를 새로 쓴다(예: id work-plan-excavation → scripts/make_work_plan_excavation.py).
   - id 는 영문 소문자와 하이픈. 작업계획서는 work-plan-…, 점검표는 checklist-… 로 시작한다.
   - `from formkit import *` 만으로 만든다. 저장소의 다른 스크립트에 있는 검증된 자료와 함수는 불러 써도 된다(예: `from make_work_plan import WORKS, plan_sheet`). 그 스크립트를 직접 실행하지는 않는다(기존 파일이 다시 만들어진다).
   - 시트는 2장 이상: 양식, 작성 예시(가상의 예로 채운 것, 제목에 '(가상)'), 작업 전 확인표(확인 내용 | 근거 조문 | 예 | 아니오 | 해당없음 | 조치 내용). 스크립트 맨 위 주석에 출처 조문과 확인한 날짜를 적는다.
   - 색은 넣지 않는다(바탕색 없음, 글자·테두리 검정). 용지는 A4, `save(wb, "<id>.xlsx", one_page=True)` 로 저장한다. 안내 글 끝에 FOOT 을 한 번 넣는다.
   - 작성 예시에는 실제 회사·사람·제품 이름을 쓰지 않는다.
   - `cd scripts && ~/.venvs/greenhelmet/bin/python make_<...>.py` 로 실행해 public/library/<id>.xlsx 를 만든다.
6. 목록과 설명 올리기. /tmp/lib_item.json 에 {"item": {...}, "guide": {...}} 를 쓰고 `~/.venvs/greenhelmet/bin/python scripts/library_add.py /tmp/lib_item.json` 을 실행한다(칸 설명은 그 스크립트 맨 위 주석). 파일 이름·형식·출처·날짜·"reviewed": false 는 스크립트가 넣는다.
   - item: id, title("○○ 양식 (… 포함)" 꼴, 12~60자), seoTitle("○○ 양식 (엑셀) · … 무료 다운로드" 꼴), category("서식·양식" 또는 "법정 점검표"), field(safety·health·env·chem·fire·const·common 중 하나), desc(150자 이상: 무엇이 들어 있고 어떤 작업에 쓰는지, 근거가 무엇인지), basis(법령명과 조문 나열), itemsTitle("시트 구성"), items(시트마다 한 줄), related(자료실에 실제로 있는 id 1~5개), report(주제가 같은 이슈리포트가 있을 때만 파일명에서 .md 를 뺀 것).
   - guide: when(언제 쓰나 2~3줄), write([칸 이름, 쓰는 법] 4~6쌍), sample({"title": "… 예 (가상)", "rows": [[칸, 값] 3~5줄]}), law([조문, 요구하는 내용] 3~7쌍), use(활용 2~3줄), miss(자주 틀리는 점 2~3줄).
   - 말투: "~합니다" 체, 쉬운 우리말, 짧은 문장. 과장하지 않는다. 화면에 읽는 사람을 가르치는 듯한 군말을 넣지 않는다.
7. 점검. `~/.venvs/greenhelmet/bin/python scripts/library_check.py <id>` 가 "이상 없음"이 될 때까지 고친다(고칠 때 목록·설명은 content 의 두 JSON 파일에서 새 항목만 직접 고친다). 그다음 양식의 칸, 확인표의 근거 칸, guide.law 의 조문 번호와 숫자가 4번에서 읽은 원문과 맞는지 하나씩 다시 대조한다.
8. 올리기. `git add content/library.json content/library-guide.json public/library/<id>.xlsx scripts/make_<...>.py` 후 커밋. 메시지는 "자료실: <제목> (맥 예약작업)", 빈 줄, "Co-Authored-By: Claude <noreply@anthropic.com>". `git pull --rebase origin main` 후 `git push origin HEAD:main`. 거부되면 다른 브랜치를 만들지 말고 거부 메시지를 그대로 보고하고 끝낸다. 빌드는 하지 않는다.
9. 결과 보고: 제목, 주소(https://greenhelmet.co.kr/library/<id>/), 주제를 고른 이유, 원문으로 확인한 조문 목록, 확인하지 못해 뺀 내용, push 결과.

## 하지 말 것
- 위 네 파일 외의 파일 수정·커밋. 기존 자료와 기존 설명 고치기, 기존 xlsx 다시 만들기
- "reviewed" 를 지우거나 true 로 바꾸기(검수는 운영자가 한다). pin 넣기. 미리보기 그림(public/library/thumbs) 만들기
- 실존 인물 실명, 회사명, 고객사·감사 대상 회사명, 상품 추천·구매 링크, 원문에서 확인하지 않은 숫자
- 법령의 별지 서식을 흉내 내어 '법정 서식'이라고 부르기, 다른 기관·업체의 양식을 그대로 옮기기
- "콕 집어" 같은 표현
- git push --force, main 외 브랜치로 push
