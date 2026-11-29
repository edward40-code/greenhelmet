# 산업재해 발생 보고·기록 세트 xlsx 생성기
# 출처: 산업안전보건법 제54조, 제57조, 제164조제1항제4호, 제175조 (법률 제22122호, 2026. 10. 27. 시행)
#       산업안전보건법 시행규칙 제3조, 제67조, 제72조, 제73조, [별지 제30호서식] 산업재해조사표 <개정 2025. 10. 1.>
#       (고용노동부령 제477호, 2026. 8. 1. 시행) 국가법령정보센터 2026-11-29 확인
# 조사표의 칸과 작성방법은 별지 제30호서식 원문을 그대로 옮긴다. 법에 없는 칸은 '현장 권장'으로 적는다.
# 실행: python scripts/make_accident_report.py → public/library/accident-report-set.xlsx (그다음 plain_colors.py)
from openpyxl import Workbook
from openpyxl.styles import Alignment

from make_checklists import OUT, HEAD, CENTER, f, setup, cell, boxrange
from make_loto import title, note, section, heads, NOTE, FOOT

S = f(8.5)
LEFT = Alignment(horizontal="left", vertical="center", wrap_text=True)
TOP = Alignment(horizontal="left", vertical="top", wrap_text=True)
RIGHT = Alignment(horizontal="right", vertical="center", wrap_text=True)


def put(ws, rng, text=None, font=S, align=LEFT, border=True):
    a = rng.split(":")[0]
    if ":" in rng:
        ws.merge_cells(rng)
    c = cell(ws, a, text, font, align=align, border=border)
    if ":" in rng and border:
        boxrange(ws, rng)
    return c


def lab(ws, rng, text):
    return put(ws, rng, text, S, CENTER)


# ── 1. 산업재해조사표 (별지 제30호서식 앞쪽) ─────────────────────────
def form30(ws):
    setup(ws)
    for col, w in zip("ABCDEFGHIJ", [9, 8, 10, 10, 10, 10, 10, 10, 10, 10]):
        ws.column_dimensions[col].width = w
    put(ws, "A1:J1", "■ 산업안전보건법 시행규칙 [별지 제30호서식] <개정 2025. 10. 1.>", S, border=False)
    put(ws, "A2:J2", "산업재해조사표", f(16, True), CENTER, border=False)
    ws.row_dimensions[2].height = 28
    for rng, t in [("A3:C3", "접수번호"), ("D3:F3", "접수일자"), ("G3:H3", "처리일자"), ("I3:J3", "처리기간   14일")]:
        put(ws, rng, t)
    ws.row_dimensions[3].height = 18
    put(ws, "A4:J4", "※ 뒤쪽의 작성방법을 읽고 작성하시기 바라며, [  ]에는 해당하는 곳에 √ 표시를 합니다.   (앞쪽)", f(8), border=False)

    # Ⅰ. 사업장 정보 5~14
    put(ws, "A5:A14", "Ⅰ.\n사업장\n정보", f(9, True), CENTER)
    lab(ws, "B5:C5", "①산재관리번호\n(사업개시번호)"); put(ws, "D5:F5"); lab(ws, "G5:H5", "사업자등록번호"); put(ws, "I5:J5")
    lab(ws, "B6:C6", "②사업장명"); put(ws, "D6:F6"); lab(ws, "G6:H6", "③근로자 수"); put(ws, "I6:J6")
    lab(ws, "B7:C7", "④업종"); put(ws, "D7:F7"); lab(ws, "G7:H7", "소재지"); put(ws, "I7:J7", "(       -       )", align=RIGHT)
    lab(ws, "B8:C9", "⑤재해자가 사내수급인\n소속인 경우\n(건설업 제외)")
    put(ws, "D8:F8", "원도급인 사업장명"); put(ws, "D9:F9", "사업장 산재관리번호(사업개시번호)")
    lab(ws, "G8:H9", "⑥재해자가\n파견근로자인 경우")
    put(ws, "I8:J8", "파견사업주 사업장명"); put(ws, "I9:J9", "사업장 산재관리번호\n(사업개시번호)")
    lab(ws, "B10:B14", "건설업만\n작성")
    lab(ws, "C10:D10", "발주자"); put(ws, "E10:J10", "[  ]민간     [  ]국가ㆍ지방자치단체     [  ]공공기관", align=CENTER)
    lab(ws, "C11:D11", "⑦원수급 사업장명"); put(ws, "E11:F11")
    lab(ws, "C12:D12", "⑧원수급 사업장\n산재관리번호(사업개시번호)"); put(ws, "E12:F12")
    lab(ws, "G11:H12", "공사현장 명"); put(ws, "I11:J12")
    lab(ws, "C13:D14", "⑨공사종류"); put(ws, "E13:F14")
    lab(ws, "G13:H13", "공정률"); put(ws, "I13:J13", "%", align=RIGHT)
    lab(ws, "G14:H14", "공사금액"); put(ws, "I14:J14", "백만원", align=RIGHT)
    for r, h in {5: 26, 6: 20, 7: 20, 8: 26, 9: 26, 10: 18, 11: 20, 12: 26, 13: 18, 14: 18}.items():
        ws.row_dimensions[r].height = h

    put(ws, "A15:J15", "※ 아래 항목은 재해자별로 각각 작성하되, 같은 재해로 재해자가 여러 명이 발생한 경우에는 별지에 추가로 적습니다.", f(8))
    # Ⅱ. 재해 정보 16~24
    put(ws, "A16:A24", "Ⅱ.\n재해\n정보", f(9, True), CENTER)
    lab(ws, "B16", "성명"); put(ws, "C16:D16"); lab(ws, "E16:F16", "주민등록번호 앞 7자리\n(외국인등록번호)")
    put(ws, "G16:J16", "              -        * * * * * *", align=CENTER)
    lab(ws, "B17", "주소"); put(ws, "C17:F17"); lab(ws, "G17:H17", "휴대전화"); put(ws, "I17:J17", "-           -", align=CENTER)
    lab(ws, "B18", "국적"); put(ws, "C18:G18", "[  ]내국인  [  ]외국인 [국적:          ⑩체류자격:          ]")
    lab(ws, "H18", "⑪직업"); put(ws, "I18:J18")
    lab(ws, "B19", "입사일"); put(ws, "C19:F19", "년         월         일", align=CENTER)
    lab(ws, "G19:H19", "⑫같은 종류업무\n근속기간"); put(ws, "I19:J19", "년        월", align=CENTER)
    lab(ws, "B20", "⑬고용형태"); put(ws, "C20:J20", "[  ]상용  [  ]임시  [  ]일용  [  ]무급가족종사자  [  ]자영업자  [  ]그 밖의 사항 [              ]")
    lab(ws, "B21", "⑭근무형태"); put(ws, "C21:J21", "[  ]정상  [  ]2교대  [  ]3교대  [  ]4교대  [  ]시간제  [  ]그 밖의 사항 [              ]")
    lab(ws, "B22:B24", "⑮상해종류\n(질병명)"); put(ws, "C22:D24"); lab(ws, "E22:E24", "⑯상해부위\n(질병부위)"); put(ws, "F22:G24")
    lab(ws, "H22:H23", "⑰휴업예상\n일수"); put(ws, "I22:J23", "휴업 [        ]일", align=CENTER)
    lab(ws, "H24", "사망 여부"); put(ws, "I24:J24", "[  ] 사망", align=CENTER)
    for r, h in {15: 18, 16: 26, 17: 20, 18: 20, 19: 26, 20: 18, 21: 18, 22: 15, 23: 15, 24: 18}.items():
        ws.row_dimensions[r].height = h

    # Ⅲ. 재해발생 개요 및 원인 25~29
    put(ws, "A25:A29", "Ⅲ.\n재해\n발생\n개요 및\n원인", f(9, True), CENTER)
    lab(ws, "B25:B28", "⑱재해\n발생\n개요")
    lab(ws, "C25:D25", "발생일시"); put(ws, "E25:J25", "[       ]년 [    ]월 [    ]일 [    ]요일 [    ]시 [    ]분")
    lab(ws, "C26:D26", "발생장소"); put(ws, "E26:J26")
    lab(ws, "C27:D27", "재해관련 작업유형"); put(ws, "E27:J27")
    lab(ws, "C28:D28", "재해발생 당시 상황"); put(ws, "E28:J28")
    lab(ws, "B29:D29", "⑲재해발생원인"); put(ws, "E29:J29")
    for r, h in {25: 20, 26: 24, 27: 40, 28: 58, 29: 72}.items():
        ws.row_dimensions[r].height = h
    put(ws, "A30", "Ⅳ.\n⑳재발\n방지\n계획", f(9, True), CENTER); put(ws, "B30:J30")
    ws.row_dimensions[30].height = 84
    put(ws, "A31:G31", "※ ⑳재발방지 계획 이행을 위한 안전보건교육 및 기술지도 등을 한국산업안전보건공단에서 무료로 제공하고 있으니 "
        "즉시 기술지원 서비스를 받으려는 경우 오른쪽에 √ 표시를 하시기 바랍니다.", f(8))
    put(ws, "H31:J31", "즉시 기술지원 서비스 요청 [  ]", f(8), CENTER)
    put(ws, "A32:G32", "※ 근로복지공단은 재해자의 개인정보를 활용하는 것에 동의하는 사람에 한정하여 해당 재해자에게 산재보험급여의 "
        "신청방법을 안내하고 있으니 관련 안내를 받으려는 재해자는 오른쪽에 √ 표시를 하시기 바랍니다.", f(8))
    put(ws, "H32:J32", "산재보험급여 신청방법 안내를 위한\n재해자의 개인정보 활용 동의 [  ]", f(8), CENTER)
    ws.row_dimensions[31].height = 34; ws.row_dimensions[32].height = 34
    put(ws, "A33:C33", "작성자 성명", border=False); put(ws, "D33:J33", border=False)
    put(ws, "A34:C34", "작성자 전화번호", border=False)
    put(ws, "D34:J34", "작성일           년        월        일", align=RIGHT, border=False)
    put(ws, "A35:J35", "사업주                                        (서명 또는 인)", align=RIGHT, border=False)
    put(ws, "A36:J36", "근로자대표(재해자)                                        (서명 또는 인)", align=RIGHT, border=False)
    put(ws, "A37:J37", "(                    )지방고용노동청장(지청장)  귀하", f(12, True), border=False)
    for r in (33, 34, 35, 36):
        ws.row_dimensions[r].height = 17
    ws.row_dimensions[37].height = 24
    put(ws, "A38:J38", "처리절차    신청서 작성(신청인)  ▶  접수(문서 접수담당부서)  ▶  확인ㆍ검토(산업안전ㆍ보건업무 담당부서)  ▶  결재(지방고용노동청(지청)장)", f(7.5), CENTER)
    ws.row_dimensions[38].height = 20
    put(ws, "A39:C40", "재해 분류자 기입란\n(사업장에서는 적지 않습니다)", f(8), CENTER)
    put(ws, "D39:G39", "발생형태   □□□", f(8)); put(ws, "H39:J39", "기인물   □□□□□", f(8))
    put(ws, "D40:G40", "작업지역ㆍ공정   □□□", f(8)); put(ws, "H40:J40", "작업내용   □□□", f(8))


# ── 2. 작성방법 (뒤쪽 원문) ──────────────────────────────────────
GUIDE = [
    ("Ⅰ. 사업장 정보", [
        ("①", "산재관리번호(사업개시번호): 근로복지공단에 산업재해보상보험 가입이 되어 있으면 그 가입번호를 적고 사업장등록번호 기입란에는 국세청의 사업자등록번호를 적습니다. 다만, 근로복지공단의 산업재해보상보험에 가입이 되어 있지 않은 경우 사업자등록번호만 적습니다.\n※ 산재보험 일괄 적용 사업장은 산재관리번호와 사업개시번호를 모두 적습니다."),
        ("②", "사업장명: 재해자가 사업주와 근로계약을 체결하여 실제로 급여를 받는 사업장명을 적습니다. 파견근로자가 재해를 입은 경우에는 실제적으로 지휘ㆍ명령을 받는 사용사업주의 사업장명을 적습니다."),
        ("③", "근로자 수: 사업장의 최근 근로자 수를 적습니다(정규직, 일용직ㆍ임시직 근로자, 훈련생 등 포함)."),
        ("④", "업종: 국가데이터처(www.kostat.go.kr)의 통계분류 항목에서 한국표준산업분류를 참조하여 세세분류(5자리)를 적습니다. 다만, 세세분류를 알 수 없는 경우 한국표준산업명과 주요 생산품을 추가로 적습니다."),
        ("⑤", "재해자가 사내 수급인 소속인 경우(건설업 제외): 원도급인 사업장명과 산재관리번호(사업개시번호)를 적습니다."),
        ("⑥", "재해자가 파견근로자인 경우: 파견사업주의 사업장명과 산재관리번호(사업개시번호)를 적습니다."),
        ("⑦", "원수급 사업장명: 재해자가 소속되거나 관리되고 있는 사업장이 하수급 사업장인 경우에만 적습니다."),
        ("⑧", "원수급 사업장 산재관리번호(사업개시번호): 원수급 사업장이 산재보험 일괄 적용 사업장인 경우에는 산재관리번호와 사업개시번호를 모두 적습니다."),
        ("⑨", "공사 종류, 공정률, 공사금액: 수급 받은 단위공사에 대한 현황이 아닌 원수급 사업장의 공사 현황을 적습니다. 공정률은 재해 당시 건설 현장의 전체 공정률을 적습니다(단위공정률이 아님).")]),
    ("Ⅱ. 재해자 정보", [
        ("⑩", "체류자격: 「출입국관리법 시행령」 별표 1에 따른 체류자격(기호)을 적습니다. (예: E-1, E-7, E-9 등)"),
        ("⑪", "직업: 한국표준직업분류를 참조하여 세세분류(5자리)를 적습니다. 다만, 알 수 없는 경우 알고 있는 직업명을 적고, 재해자가 평소 수행하는 주요 업무내용 및 직위를 추가로 적습니다."),
        ("⑫", "같은 종류 업무 근속기간: 과거 다른 회사의 경력부터 현직 경력(동일ㆍ유사 업무 근무경력)까지 합하여 적습니다. (질병의 경우 관련 작업근무기간)"),
        ("⑬", "고용형태  가. 상용: 고용계약기간을 정하지 않았거나 1년 이상인 사람  나. 임시: 1개월 이상 1년 미만인 사람  다. 일용: 1개월 미만인 사람 또는 매일 고용되어 일급 또는 일당제 급여를 받고 일하는 사람  라. 자영업자: 혼자 또는 그 동업자로서 근로자를 고용하지 않은 사람  마. 무급가족종사자: 사업주의 가족으로 임금을 받지 않는 사람  바. 그 밖의 사항: 교육ㆍ훈련생 등"),
        ("⑭", "근무형태  정상: 사업장의 정규 업무 개시시각과 종료시각 사이에 업무수행하는 것  2교대, 3교대, 4교대: 격일제근무, 같은 작업에 2개조, 3개조, 4개조로 순환하면서 업무수행하는 것  시간제: '정상' 근무형태의 주당 근무시간보다 짧은 근로시간 동안 업무수행하는 것  그 밖의 사항: 고정적인 심야(야간)근무 등"),
        ("⑮", "상해종류(질병명): 재해로 발생된 신체적 특성 또는 상해 형태를 적습니다. [예: 골절, 절단, 타박상, 찰과상, 중독ㆍ질식, 화상, 감전, 뇌진탕 등]"),
        ("⑯", "상해부위(질병부위): 재해로 피해가 발생된 신체 부위를 적습니다. [예: 머리, 눈, 목, 어깨, 팔, 손, 손가락, 등, 척추, 몸통, 다리, 발, 발가락, 전신 등]  ※ 상해종류 및 상해부위가 둘 이상이면 상해 정도가 심한 것부터 적습니다."),
        ("⑰", "휴업예상일수: 재해발생일을 제외한 3일 이상의 결근 등으로 회사에 출근하지 못한 일수를 적습니다. (추정 시 의사의 진단 소견을 참조)")]),
    ("Ⅲ. 재해발생정보", [
        ("⑱", "재해발생 개요: 재해원인의 상세한 분석이 가능하도록 발생일시[년, 월, 일, 요일, 시(24시 기준), 분], 발생 장소(공정 포함), 재해관련 작업유형(누가 어떤 기계ㆍ설비를 다루면서 무슨 작업을 하고 있었는지), 재해발생 당시 상황[재해 발생 당시 기계ㆍ설비ㆍ구조물이나 작업환경 등의 불안전한 상태와 재해자나 동료 근로자가 어떠한 불안전한 행동을 했는지]을 상세히 적습니다."),
        ("⑲", "재해발생 원인: 인적 요인(무의식 행동, 착오, 피로, 연령, 커뮤니케이션 등), 설비적 요인(기계ㆍ설비의 설계상 결함, 방호장치의 불량, 작업표준화의 부족, 점검ㆍ정비의 부족 등), 작업ㆍ환경적 요인(작업정보의 부적절, 작업자세ㆍ동작의 결함, 작업방법의 부적절, 작업환경 조건의 불량 등), 관리적 요인(관리조직의 결함, 규정ㆍ매뉴얼의 불비ㆍ불철저, 안전교육의 부족, 지도감독의 부족 등)을 적습니다.")]),
    ("Ⅳ. 재발방지 계획", [
        ("⑳", "\"19. 재해발생 원인\"을 토대로 재발방지 계획을 적습니다.")]),
]


def form30_guide(ws):
    setup(ws)
    ws.column_dimensions["A"].width = 6
    ws.column_dimensions["B"].width = 92
    title(ws, "B", "산업재해조사표 작성방법", "시행규칙 [별지 제30호서식] 뒤쪽. 되풀이되는 설명은 줄여 옮겼습니다.")
    ws.row_dimensions[2].height = 20
    r = 4
    for head, rows in GUIDE:
        section(ws, r, "B", head); r += 1
        for no, text in rows:
            cell(ws, f"A{r}", no, align=CENTER)
            cell(ws, f"B{r}", text, f(9))
            n = sum(max(1, -(-len(p) // 64)) for p in text.split("\n"))
            ws.row_dimensions[r].height = 13.5 * n + 6; r += 1
    section(ws, r, "B", "작성예시 (별지 제30호서식 ⑱)"); r += 1
    for a, b in [("일시", "발생일시: 2013년 5월 30일 금요일 14시 30분"), ("장소", "발생장소: 사출성형부 플라스틱 용기 생산 1팀 사출공정에서"),
                 ("작업", "재해관련 작업유형: 재해자 000가 사출성형기 2호기에서 플라스틱 용기를 꺼낸 후 금형을 점검하던 중"),
                 ("상황", "재해발생 당시 상황: 재해자가 점검중임을 모르던 동료 근로자 000가 사출성형기 조작 스위치를 가동하여 금형 사이에 재해자가 끼어 사망하였음")]:
        cell(ws, f"A{r}", a, f(9), align=CENTER); cell(ws, f"B{r}", b, f(9))
        ws.row_dimensions[r].height = 32 if len(b) > 64 else 19; r += 1


# ── 3. 보고 확인표 ───────────────────────────────────────────────
def check_sheet(ws):
    setup(ws)
    for col, w in zip("ABCDE", [13, 34, 22, 14, 16]):
        ws.column_dimensions[col].width = w
    title(ws, "E", "산업재해 발생 보고 확인표", "산업안전보건법 제54조·제57조, 시행규칙 제3조·제67조·제72조·제73조")
    r = 4
    section(ws, r, "E", "1. 재해 개요와 기한"); r += 1
    rows = [("재해 발생일", None, "발생 장소", None), ("재해를 안 날", None, "재해자 수", None)]
    for a, b, c, d in rows:
        lab(ws, f"A{r}", a); cell(ws, f"B{r}", b, align=CENTER); lab(ws, f"C{r}", c); put(ws, f"D{r}:E{r}", d)
        if a == "재해 발생일":
            ws[f"B{r}"].number_format = "yyyy-mm-dd"; day = f"B{r}"
        else:
            ws[f"B{r}"].number_format = "yyyy-mm-dd"
        ws.row_dimensions[r].height = 24; r += 1
    lab(ws, f"A{r}", "조사표\n제출 기한"); c = cell(ws, f"B{r}", f'=IF({day}="","",EDATE({day},1))', f(11, True), align=CENTER)
    c.number_format = "yyyy-mm-dd"
    put(ws, f"C{r}:E{r}", "재해 발생일을 적으면 1개월 되는 날이 나옵니다 (규칙 제73조제1항).", f(9))
    ws.row_dimensions[r].height = 28; r += 2

    section(ws, r, "E", "2. 어디까지 해야 하나"); r += 1
    heads(ws, r, "ABCDE", ["구분", "해당하는 재해", "해야 할 일", "기한", "해당·완료"]); r += 1
    for a, b, c, d in [
        ("중대재해", "사망자 1명 이상, 3개월 이상 요양이 필요한 부상자 동시 2명 이상, 부상자 또는 직업성 질병자 동시 10명 이상 (규칙 제3조)",
         "즉시 작업 중지·대피 (법 제54조①)\n관할 지방고용노동관서에 전화·팩스 등으로 보고 (규칙 제67조)", "지체 없이"),
        ("조사표 제출", "사망자, 3일 이상의 휴업이 필요한 부상을 입거나 질병에 걸린 사람이 발생한 재해 (규칙 제73조①)",
         "산업재해조사표를 작성해 관할 지방고용노동관서에 제출 (전자문서 가능)", "발생한 날부터\n1개월 이내"),
        ("기록·보존", "산업재해 (규칙 제72조)", "4가지 사항을 기록해 보존\n(조사표 사본 보존 등으로 대신할 수 있음)", "3년 보존\n(법 제164조①4)")]:
        lab(ws, f"A{r}", a); cell(ws, f"B{r}", b, f(9)); cell(ws, f"C{r}", c, f(9)); cell(ws, f"D{r}", d, f(9), align=CENTER)
        cell(ws, f"E{r}", "[  ] 해당\n[  ] 완료", f(9), align=CENTER)
        ws.row_dimensions[r].height = 66; r += 1
    r += 1
    section(ws, r, "E", "3. 보고 내용 (중대재해, 규칙 제67조)"); r += 1
    for t in ["1. 발생 개요 및 피해 상황", "2. 조치 및 전망", "3. 그 밖의 중요한 사항"]:
        put(ws, f"A{r}:B{r}", t, f(9)); put(ws, f"C{r}:E{r}"); ws.row_dimensions[r].height = 40; r += 1
    lab(ws, f"A{r}", "보고 일시"); cell(ws, f"B{r}", None); lab(ws, f"C{r}", "보고 방법·받은 사람"); put(ws, f"D{r}:E{r}")
    ws.row_dimensions[r].height = 24; r += 2

    section(ws, r, "E", "4. 조사표 제출 전 확인"); r += 1
    heads(ws, r, "ABCDE", ["근거", "확인 내용", "", "확인", "비고"]); ws.merge_cells(f"B{r}:C{r}"); r += 1
    for a, b in [
        ("제73조③", "근로자대표의 확인을 받았다"),
        ("제73조③", "근로자대표의 이견이 있으면 그 내용을 첨부했다"),
        ("제73조③ 단서", "근로자대표가 없으면 재해자 본인의 확인을 받았다"),
        ("별지 30호", "재해자가 여러 명이면 별지에 재해자별로 추가로 적었다"),
        ("제72조", "조사표 사본을 보존했다"),
        ("현장 권장", "제출한 날짜와 접수 확인(접수증·접수번호)을 남겼다"),
        ("현장 권장", "주민등록번호가 적힌 조사표는 잠금장치가 있는 곳이나 권한을 제한한 폴더에 보관했다")]:
        cell(ws, f"A{r}", a, f(9), align=CENTER); put(ws, f"B{r}:C{r}", b, f(9))
        cell(ws, f"D{r}", "[  ]", align=CENTER); cell(ws, f"E{r}", None); ws.row_dimensions[r].height = 32 if len(b) > 40 else 22; r += 1
    r += 1
    note(ws, r, "E", FOOT, NOTE, 18)


# ── 4. 원인조사·재발방지 대책서 ─────────────────────────────────
def cause_sheet(ws):
    setup(ws)
    for col, w in zip("ABCDEF", [13, 20, 22, 13, 13, 13]):
        ws.column_dimensions[col].width = w
    title(ws, "F", "재해 원인조사·재발방지 대책서", "시행규칙 제72조제3호·제4호, [별지 제30호서식] ⑱~⑳ 작성방법의 원인 구분")
    r = 4
    section(ws, r, "F", "1. 재해 개요"); r += 1
    for a, d in [("발생 일시", "발생 장소"), ("작업 내용", "기계·설비")]:
        lab(ws, f"A{r}", a); put(ws, f"B{r}:C{r}"); lab(ws, f"D{r}", d); put(ws, f"E{r}:F{r}"); ws.row_dimensions[r].height = 24; r += 1
    lab(ws, f"A{r}", "발생 과정\n(시간 순서)"); put(ws, f"B{r}:F{r}", align=TOP); ws.row_dimensions[r].height = 92; r += 1
    lab(ws, f"A{r}", "사진·약도"); put(ws, f"B{r}:F{r}"); ws.row_dimensions[r].height = 92; r += 2
    section(ws, r, "F", "2. 재해 발생 원인"); r += 1
    heads(ws, r, "ABCDEF", ["구분", "예시 (별지 제30호서식)", "조사 결과", "", "", ""]); ws.merge_cells(f"C{r}:F{r}"); r += 1
    for a, b in [("인적 요인", "무의식 행동, 착오, 피로, 연령, 커뮤니케이션 등"),
                 ("설비적 요인", "기계ㆍ설비의 설계상 결함, 방호장치의 불량, 작업표준화의 부족, 점검ㆍ정비의 부족 등"),
                 ("작업ㆍ환경적\n요인", "작업정보의 부적절, 작업자세ㆍ동작의 결함, 작업방법의 부적절, 작업환경 조건의 불량 등"),
                 ("관리적 요인", "관리조직의 결함, 규정ㆍ매뉴얼의 불비ㆍ불철저, 안전교육의 부족, 지도감독의 부족 등")]:
        lab(ws, f"A{r}", a); cell(ws, f"B{r}", b, f(8.5)); put(ws, f"C{r}:F{r}"); ws.row_dimensions[r].height = 56; r += 1
    r += 1
    section(ws, r, "F", "3. 재발방지 대책"); r += 1
    heads(ws, r, "ABCDEF", ["원인 구분", "대책", "", "담당", "완료 예정일", "완료 확인"]); ws.merge_cells(f"B{r}:C{r}"); r += 1
    for _ in range(6):
        cell(ws, f"A{r}", None); put(ws, f"B{r}:C{r}")
        for col in "DEF":
            cell(ws, f"{col}{r}", None)
        ws.row_dimensions[r].height = 28; r += 1
    r += 1
    section(ws, r, "F", "4. 확인 (현장 권장)"); r += 1
    for t in ["같은 설비·같은 작업에 대책을 넓혀 적용했다", "위험성평가에 반영했다", "작업자에게 알리고 교육했다"]:
        put(ws, f"A{r}:D{r}", t, f(9)); put(ws, f"E{r}:F{r}", "[  ] 예   [  ] 해당없음", f(9), CENTER); ws.row_dimensions[r].height = 20; r += 1
    r += 1
    for col, role in zip("ACE", ["조사자", "관리감독자", "안전보건\n관리책임자"]):
        lab(ws, f"{col}{r}", role); cell(ws, f"{chr(ord(col) + 1)}{r}", "(서명)", f(9), align=RIGHT)
    ws.row_dimensions[r].height = 30; r += 1
    note(ws, r, "F", FOOT, NOTE, 18)


# ── 5. 산업재해 기록 대장 ───────────────────────────────────────
def ledger(ws):
    setup(ws, landscape=True)
    widths = [5, 13, 16, 14, 11, 11, 30, 30, 9, 13, 13]
    cols = "ABCDEFGHIJK"
    for col, w in zip(cols, widths):
        ws.column_dimensions[col].width = w
    title(ws, "K", "산업재해 기록 대장", "산업안전보건법 제57조제2항, 시행규칙 제72조 (기록·보존 사항), 법 제164조제1항제4호 (3년 보존)")
    ws.row_dimensions[2].height = 20
    lab(ws, "A3:B3", "사업장 개요"); put(ws, "C3:K3", "사업장명:                                   업종:                                   근로자 수:            명", f(9))
    ws.row_dimensions[3].height = 24
    heads(ws, 4, cols, ["번호", "발생 일시", "발생 장소", "재해자\n성명·소속", "상해종류\n·부위", "휴업일수\n(사망)", "재해 발생의 원인 및 과정",
                        "재해 재발방지 계획", "조사표\n대상", "조사표\n제출일", "보존 기한\n(3년)"])
    ws.row_dimensions[4].height = 34
    for i in range(1, 11):
        r = 4 + i
        cell(ws, f"A{r}", i, align=CENTER)
        for col in "BCDEFGHIJ":
            cell(ws, f"{col}{r}", "[  ]" if col == "I" else None, f(9), align=CENTER)
        ws[f"B{r}"].number_format = "yyyy-mm-dd"; ws[f"J{r}"].number_format = "yyyy-mm-dd"
        c = cell(ws, f"K{r}", f'=IF(B{r}="","",EDATE(B{r},36))', f(9), align=CENTER); c.number_format = "yyyy-mm-dd"
        ws.row_dimensions[r].height = 54
    note(ws, 16, "K", "보존 기한은 발생일부터 3년으로 계산한 날짜입니다. 재해자의 인적사항은 이 대장에 최소한만 적고, 주민등록번호는 적지 않습니다 (현장 권장). · " + FOOT, NOTE, 20)


def main():
    wb = Workbook()
    wb.remove(wb.active)
    check_sheet(wb.create_sheet("1 보고 확인표"))
    form30(wb.create_sheet("2 산업재해조사표"))
    form30_guide(wb.create_sheet("3 작성방법"))
    cause_sheet(wb.create_sheet("4 원인조사·재발방지"))
    ledger(wb.create_sheet("5 산업재해 기록 대장"))
    for ws in wb.worksheets:
        ws.page_setup.fitToHeight = 1
    wb.properties.creator = "그린헬멧기사"
    wb.save(OUT / "accident-report-set.xlsx")
    print("ok accident-report-set.xlsx")


if __name__ == "__main__":
    main()
