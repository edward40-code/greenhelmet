# 위험성평가표 양식 xlsx 생성기 (양식 + 작성 예시 + 판단 기준)
# 출처 (국가법령정보센터 2026-12-04 확인):
#   산업안전보건법 시행규칙 제37조, 제37조의2~4 (2026. 5. 29. 전문개정·신설)
#   사업장 위험성평가에 관한 지침 (고용노동부고시 제2026-73호) 제6조, 제9조, 제11조~제17조, 제21조
# 법 조문에 없는 예시(척도, 3단계 구분, 작성 예시)는 '현장 권장'으로 따로 적는다.
# 실행: python scripts/make_risk_form.py → public/library/risk-assessment-form.xlsx (그다음 plain_colors.py)
from make_checklists import OUT, HEAD, CENTER, WRAP, f, setup, cell, boxrange
from make_loto import title, note, section, NOTE, FOOT

NAMES = ["번호", "공정·작업", "세부 작업", "유해·위험 요인", "재해 형태", "현재 안전·보건조치",
         "가능성", "중대성", "위험성", "개선대책", "대책 구분",
         "담당자", "완료 예정일", "완료일", "개선 후\n위험성", "근로자\n확인"]
COLS = [chr(ord("A") + i) for i in range(len(NAMES))]
LAST = COLS[-1]
WIDE = "BCDFJ"  # 글이 긴 칸

EXAMPLES = [
    ("프레스", "금형 교체", "금형 교체 중 슬라이드가 내려와 손이 끼임", "끼임", "운전 정지 후 작업",
     2, 3, "금형 사이에 안전블록 설치, 전원 차단 후 잠금장치·표지 부착", "공학적·관리적", "생산반장", "2027-01-15", "2027-01-12", 3, "○"),
    ("자재 운반", "지게차 이동", "통로에서 후진하는 지게차와 보행자가 부딪힘", "부딪힘", "후진 경보음",
     2, 3, "보행 통로 구획선 표시, 교차로 유도자 배치, 제한속도 표지", "공학적·관리적", "물류팀장", "2027-01-31", "", 3, ""),
    ("세척", "부품 탈지 (유기용제)", "세척조 증기를 들이마심", "화학물질 노출", "방독마스크 지급",
     2, 2, "세척조에 국소배기장치 설치, 저독성 세척제로 대체 검토", "대체·공학적", "보건관리자", "2027-02-28", "", 2, ""),
    ("자재 보관", "선반 위 물품 꺼내기", "사다리에서 균형을 잃고 떨어짐", "떨어짐", "사다리 사용",
     2, 2, "무거운 물품 상단 보관 금지, 작업발판 달린 이동식 계단 사용", "제거·공학적", "창고 담당", "2027-01-20", "2027-01-18", 2, "○"),
    ("포장", "완제품 상자 인력 운반", "반복해서 들어 올리며 허리에 부담", "근골격계 질환", "2인 1조 운반",
     2, 2, "대차와 리프트 테이블 사용", "공학적", "포장반장", "2027-02-15", "", 2, ""),
    ("설비 정비", "분전반 점검", "충전부에 닿아 감전", "감전", "전기 담당자만 점검",
     1, 3, "차단 후 검전하고 작업, 절연장갑 착용", "관리적·보호구", "설비팀장", "2027-01-10", "2027-01-10", 2, "○"),
    ("공장 통로", "이동", "바닥에 흘린 기름에 미끄러짐", "넘어짐", "작업 후 청소",
     2, 1, "현재 조치 유지 (허용 가능)", "", "각 반장", "", "", 2, "○"),
]


def widths(ws, cols, ws_):
    for col, w in zip(cols, ws_):
        ws.column_dimensions[col].width = w


def risk(r):
    return f'=IF(AND(ISNUMBER(G{r}),ISNUMBER(H{r})),G{r}*H{r},"")'


def table(ws, head, sub, rows=None, n=15):
    setup(ws, landscape=True)
    widths(ws, COLS, [4.5, 11, 13, 24, 9, 16, 6, 6, 6, 26, 10, 8, 9, 9, 7, 6])
    title(ws, LAST, head, sub)
    r = 4
    for ref, text, rng in (("A", "공정", "B:D"), ("E", "평가일", "F:F"), ("G", "평가자", "H:J"), ("K", "구분", "L:P")):
        cell(ws, f"{ref}{r}", text, f(9, True), HEAD, CENTER)
        a, b = rng.split(":")
        if a != b:
            ws.merge_cells(f"{a}{r}:{b}{r}")
        cell(ws, f"{a}{r}", "[ ] 최초  [ ] 정기  [ ] 수시  [ ] 상시" if ref == "K" else None, f(9))
        boxrange(ws, f"{a}{r}:{b}{r}")
    ws.row_dimensions[r].height = 24
    r += 1
    cell(ws, f"A{r}", "참여 근로자", f(8, True), HEAD, CENTER)
    ws.merge_cells(f"B{r}:J{r}"); cell(ws, f"B{r}", None); boxrange(ws, f"B{r}:J{r}")
    cell(ws, f"K{r}", "참여 방법", f(9, True), HEAD, CENTER)
    ws.merge_cells(f"L{r}:P{r}"); cell(ws, f"L{r}", "[ ] 순회 점검  [ ] 설문  [ ] 면담", f(9)); boxrange(ws, f"L{r}:P{r}")
    ws.row_dimensions[r].height = 24
    r += 2
    for col, h in zip(COLS, NAMES):
        cell(ws, f"{col}{r}", h, f(8, True), HEAD, CENTER)
    ws.row_dimensions[r].height = 30
    r += 1
    data = rows or [None] * n
    for i, row in enumerate(data, 1):
        vals = [i, *row[:7], None, *row[7:]] if row else [i] + [None] * 15
        for col, v in zip(COLS, vals):
            cell(ws, f"{col}{r}", v, f(9), align=WRAP if col in WIDE else CENTER)
        ws[f"I{r}"].value = risk(r)
        ws.row_dimensions[r].height = 40 if row else 34
        r += 1
    return r


def sheet_form(ws):
    r = table(ws, "위험성평가표",
              "유해·위험 요인 파악 → 위험성 결정 → 개선대책 수립·이행 순서로 적습니다 (산업안전보건법 시행규칙 제37조제1항). "
              "위험성은 사업장이 정한 판단 기준으로 결정합니다 (사업장 위험성평가에 관한 지침 제11조).")
    note(ws, r, LAST,
         "위험성 칸은 가능성×중대성이 자동으로 계산됩니다. 다른 방법(체크리스트법, 3단계 판단법 등)을 쓰면 칸을 지우고 직접 적습니다. "
         "척도와 허용 기준 예시는 '판단 기준' 시트, 채운 모습은 '작성 예시' 시트에 있습니다.", NOTE, 30)
    r += 1
    note(ws, r, LAST,
         "'근로자 확인'은 개선 후 위험성이 허용 가능한 수준이 되었는지 근로자가 함께 확인한 표시입니다 (지침 제6조제1항). "
         "결과는 개선대책 수립을 마친 다음 날부터 3년간 보존합니다 (시행규칙 제37조의4제2항, 지침 제21조제1항). · " + FOOT, NOTE, 30)


def sheet_example(ws):
    r = table(ws, "위험성평가표 작성 예시",
              "금속 가공 사업장을 가정한 예시입니다 (현장 권장). 척도는 '판단 기준' 시트의 3×3 예시를 썼습니다. 유해·위험 요인은 근로자와 현장을 돌며 직접 찾습니다.",
              rows=EXAMPLES)
    note(ws, r, LAST,
         "적는 요령 (현장 권장): 유해·위험 요인은 '무엇이 어떻게 해서 어떤 사고가 나는지' 한 문장으로 씁니다. "
         "현재 안전·보건조치는 지금 실제로 하고 있는 것만 적고, 개선대책에는 담당자와 날짜를 함께 정합니다. "
         "아차사고가 있었던 요인은 반드시 평가 대상에 넣습니다 (지침 제10조제3항). · " + FOOT, NOTE, 34)


def grid(ws, r, rows, widths_=None, h=24, bold_first=True):
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            col = chr(ord("A") + j)
            head = (i == 0) or (bold_first and j == 0)
            cell(ws, f"{col}{r}", v, f(9, head), HEAD if head else None, CENTER if (head or len(str(v)) < 8) else WRAP)
        ws.row_dimensions[r].height = h
        r += 1
    return r


def wide_rows(ws, r, rows, split="B", last="F", h=30):
    """첫 칸 제목 | 나머지 칸 합친 설명"""
    for i, (a, b) in enumerate(rows):
        head = i == 0
        cell(ws, f"A{r}", a, f(9, True), HEAD, CENTER)
        ws.merge_cells(f"{split}{r}:{last}{r}")
        cell(ws, f"{split}{r}", b, f(9, head), HEAD if head else None, CENTER if head else WRAP)
        boxrange(ws, f"{split}{r}:{last}{r}")
        ws.row_dimensions[r].height = 22 if head else h
        r += 1
    return r


def sheet_basis(ws):
    setup(ws)
    widths(ws, "ABCDEF", [16, 16, 16, 16, 16, 16])
    title(ws, "F", "위험성 판단 기준과 실시 시기",
          "판단 기준과 허용 가능한 위험성 수준은 사업장이 스스로 정하되, 법령에서 정한 기준 이상이어야 합니다 (지침 제11조제1항).")
    r = 4
    section(ws, r, "F", "1. 빈도·강도법 3×3 예시 (현장 권장)"); r += 1
    r = grid(ws, r, [
        ["가능성 / 중대성", "1 경미", "2 중간", "3 중대", "", ""],
        ["3 높음", "3 개선", "6 즉시 개선", "9 즉시 개선", "", ""],
        ["2 보통", "2 허용", "4 개선", "6 즉시 개선", "", ""],
        ["1 낮음", "1 허용", "2 허용", "3 개선", "", ""],
    ], h=30)
    for rr in range(r - 4, r):
        ws.merge_cells(f"E{rr}:F{rr}")
        ws[f"E{rr}"].value = None
    ws[f"E{r - 4}"].value = "위험성 = 가능성 × 중대성"
    ws[f"E{r - 4}"].font = f(9, True)
    ws[f"E{r - 3}"].value = "1~2 허용 (현재 조치 유지)"
    ws[f"E{r - 2}"].value = "3~4 개선 (계획을 세워 개선)"
    ws[f"E{r - 1}"].value = "6~9 즉시 개선 (작업 전 개선, 필요하면 작업 중지)"
    for rr in range(r - 4, r):
        ws[f"E{rr}"].alignment = WRAP
        boxrange(ws, f"E{rr}:F{rr}")
    r += 1
    r = wide_rows(ws, r, [
        ("구분", "예시 기준 (현장 권장)"),
        ("가능성 3 높음", "작업할 때마다 또는 자주 일어날 수 있음, 아차사고가 여러 번 있었음"),
        ("가능성 2 보통", "가끔 일어날 수 있음, 아차사고가 있었음"),
        ("가능성 1 낮음", "일어날 가능성이 거의 없음, 안전장치가 이중으로 있음"),
        ("중대성 3 중대", "사망 또는 영구 장해"),
        ("중대성 2 중간", "휴업이 필요한 부상·질병"),
        ("중대성 1 경미", "치료가 필요 없거나 응급처치로 끝나는 정도"),
    ], h=26)
    r += 1
    section(ws, r, "F", "2. 위험성 수준 3단계 판단법 예시 (현장 권장)"); r += 1
    r = wide_rows(ws, r, [
        ("수준", "판단 (예시)"),
        ("상", "중대한 사고로 이어질 수 있어 작업 전에 개선해야 함"),
        ("중", "사고로 이어질 수 있어 계획을 세워 개선해야 함"),
        ("하", "현재 조치로 관리 가능, 유지하며 지켜봄"),
    ], h=24)
    note(ws, r, "F", "지침 제9조는 빈도·강도법, 체크리스트법, 위험성 수준 3단계 판단법, 핵심 요인 기술(One Point Sheet)법 등 가운데 사업장 규모와 특성에 맞는 방법을 쓰도록 합니다. 각 단계의 기준은 사업장이 정합니다.", NOTE, 30)
    r += 2
    section(ws, r, "F", "3. 개선대책은 이 순서로 검토합니다 (지침 제12조제1항)"); r += 1
    r = wide_rows(ws, r, [
        ("순서", "조치"),
        ("① 제거·대체", "위험한 작업의 폐지·변경, 유해·위험물질 대체, 설계·계획 단계에서 위험성 제거·저감"),
        ("② 공학적 대책", "연동장치, 환기장치 설치 등"),
        ("③ 관리적 대책", "작업절차서 정비 등"),
        ("④ 보호구", "개인용 보호구 사용"),
    ], h=26)
    note(ws, r, "F", "개선 후에도 허용 가능한 수준이 아니면 추가 대책을 세웁니다 (제12조제3항). 중대재해 우려가 있는데 대책에 시간이 오래 걸리면 잠정 조치를 함께 세웁니다 (제12조제4항).", NOTE, 30)
    r += 2
    section(ws, r, "F", "4. 언제 실시하나요"); r += 1
    r = wide_rows(ws, r, [
        ("구분", "시기와 근거"),
        ("최초평가", "해당 사업장에서 최초로 작업을 시작하기 전까지 (시행규칙 제37조제2항제1호, 지침 제13조)"),
        ("정기평가", "최초평가를 한 연도의 다음 연도부터 매년 1회 이상 (시행규칙 제37조제2항제2호, 지침 제14조)"),
        ("수시평가", "설비·원재료·작업방법의 신규 도입·변경, 건설물 설치·이전·변경·해체 등으로 추가 유해·위험 요인이 생길 우려가 있거나 중대산업사고·산업재해가 난 경우, 관련 작업 시작 전까지 (시행규칙 제37조제2항제3호, 지침 제15조)"),
        ("상시평가", "매월 1회 이상 근로자 참여 평가, 매주 관리자 논의·점검, 매 작업일 작업 전 공유를 하면 정기평가를 한 것으로 봅니다 (지침 제16조)"),
    ], h=34)
    r += 1
    section(ws, r, "F", "5. 기록과 보존 (시행규칙 제37조의4)"); r += 1
    r = wide_rows(ws, r, [
        ("항목", "내용"),
        ("기록할 것", "실시 시기와 담당자, 참여한 근로자와 근로자대표, 파악한 유해·위험 요인, 위험성 결정 결과, 개선대책 수립 내용과 이행 결과"),
        ("보존 기간", "3년. 실시 시기별 개선대책 수립을 마친 다음 날부터 셉니다 (지침 제21조제1항). 전자문서로 보존할 수 있습니다 (제21조제2항)"),
        ("근로자 공유", "실시 전 일정, 실시 후 결과를 알립니다 (시행규칙 제37조의3). 교육, 설명회, 게시, 문서, 작업 전 회의 등 (지침 제17조)"),
    ], h=34)
    note(ws, r, "F", "'현장 권장'은 법령에 정해진 값이 아니라 많이 쓰는 예시입니다. 사업장 위험성평가 실시규정에 맞게 고쳐 씁니다. · " + FOOT, NOTE, 30)


def main():
    from openpyxl import Workbook
    wb = Workbook()
    wb.remove(wb.active)
    sheet_form(wb.create_sheet("위험성평가표"))
    sheet_example(wb.create_sheet("작성 예시"))
    sheet_basis(wb.create_sheet("판단 기준"))
    for ws in wb.worksheets:
        ws.page_setup.fitToHeight = 1
    wb.properties.creator = "그린헬멧기사"
    p = OUT / "risk-assessment-form.xlsx"
    wb.save(p)
    print("ok", p.name)


if __name__ == "__main__":
    main()
