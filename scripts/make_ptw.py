# 안전작업허가서(PTW) 양식 xlsx 생성기 (일반 허가서 + 세부 허가서 5종 + 관리대장 + 절차 안내 + 작성 예시)
# 출처 (국가법령정보센터 2026-12-04 확인):
#   산업안전보건기준에 관한 규칙 (2026.3.2. 시행본) 제38조, 제42조, 제44조, 제92조, 제93조, 제236조, 제239조~제241조의2,
#     제319조, 제320조, 제338조, 제340조, 제618조~제625조
#   산업안전보건법 시행규칙 제50조제1항제3호다목 (공정안전보고서 안전운전계획: 안전작업허가)
#   공정안전보고서의 제출·심사·확인 및 이행상태평가 등에 관한 규정 (고용노동부고시 제2025-30호) 제33조, 제46조
# 법 조문에 없는 항목은 '현장 권장'으로 따로 적는다.
# 실행: python scripts/make_ptw.py → public/library/ptw-form.xlsx (그다음 plain_colors.py)
from openpyxl.styles import Alignment

from make_checklists import OUT, HEAD, CENTER, WRAP, f, setup, cell, boxrange
from make_loto import title, note, section, heads, NOTE, FOOT

COLS = "ABCDEFG"
LAST = "G"
W = [11, 26, 13, 22, 6, 6, 10]
RULE = "기준규칙"  # 산업안전보건기준에 관한 규칙
PSM = "PSM 고시"   # 공정안전보고서의 제출·심사·확인 및 이행상태평가 등에 관한 규정
RIGHT = Alignment(horizontal="right", vertical="bottom")


def base(ws, head, sub):
    setup(ws)
    for col, w in zip(COLS, W):
        ws.column_dimensions[col].width = w
    title(ws, LAST, head, sub)
    return 4


def pair(ws, r, a, b, va=None, vb=None, h=24):
    """A 라벨 | B 값 | C 라벨 | D:G 값"""
    cell(ws, f"A{r}", a, f(9, True), HEAD, CENTER)
    cell(ws, f"B{r}", va, f(9))
    cell(ws, f"C{r}", b, f(9, True), HEAD, CENTER)
    ws.merge_cells(f"D{r}:G{r}")
    cell(ws, f"D{r}", vb, f(9)); boxrange(ws, f"D{r}:G{r}")
    ws.row_dimensions[r].height = h
    return r + 1


def wide(ws, r, a, v=None, h=24, size=9):
    """A 라벨 | B:G 값"""
    cell(ws, f"A{r}", a, f(9, True), HEAD, CENTER)
    ws.merge_cells(f"B{r}:G{r}")
    cell(ws, f"B{r}", v, f(size)); boxrange(ws, f"B{r}:G{r}")
    ws.row_dimensions[r].height = h
    return r + 1


def checks(ws, r, items, marks=None, n0=1):
    """번호 | 점검 내용(B:C) | 근거 | 예 | 아니오 | 해당없음"""
    heads(ws, r, COLS, ["번호", "확인 내용", "", "근거", "예", "아니오", "해당 없음"])
    ws.merge_cells(f"B{r}:C{r}")
    r += 1
    for i, (text, basis) in enumerate(items):
        n = n0 + i
        cell(ws, f"A{r}", n, f(9), align=CENTER)
        ws.merge_cells(f"B{r}:C{r}")
        cell(ws, f"B{r}", text, f(9)); boxrange(ws, f"B{r}:C{r}")
        cell(ws, f"D{r}", basis, f(8), align=CENTER)
        m = (marks or {}).get(n)
        for col, key in zip("EFG", ("y", "n", "x")):
            cell(ws, f"{col}{r}", "○" if m == key else None, f(9), align=CENTER)
        ws.row_dimensions[r].height = 30 if len(text) > 24 else 22
        r += 1
    return r


def signs(ws, r, rows, vals=None):
    """구분 | 역할 설명 | 성명 | 서명·일시"""
    heads(ws, r, COLS, ["구분", "하는 일", "", "성명", "서명·일시", "", ""])
    ws.merge_cells(f"B{r}:C{r}"); ws.merge_cells(f"E{r}:G{r}")
    r += 1
    for i, (a, b) in enumerate(rows):
        cell(ws, f"A{r}", a, f(9, True), HEAD, CENTER)
        ws.merge_cells(f"B{r}:C{r}"); cell(ws, f"B{r}", b, f(8)); boxrange(ws, f"B{r}:C{r}")
        cell(ws, f"D{r}", (vals or [None] * len(rows))[i], f(9), align=CENTER)
        ws.merge_cells(f"E{r}:G{r}"); cell(ws, f"E{r}", "(서명)", f(8), align=RIGHT); boxrange(ws, f"E{r}:G{r}")
        ws.row_dimensions[r].height = 30
        r += 1
    return r


def table(ws, r, spec, n, h=22, first=None, head_h=24):
    """이름 줄 + 빈 줄 n개. spec = [(이름, 시작 열, 끝 열)]"""
    def put(row, items, font):
        for j, (v, a, b) in enumerate(items):
            cell(ws, f"{a}{row}", v, font, HEAD if font.b else None, CENTER)
            if a != b:
                ws.merge_cells(f"{a}{row}:{b}{row}")
                boxrange(ws, f"{a}{row}:{b}{row}")
    put(r, spec, f(8, True))
    ws.row_dimensions[r].height = head_h
    r += 1
    for k in range(n):
        v0 = first[k] if first and k < len(first) else None
        put(r, [(v0 if j == 0 else None, a, b) for j, (_, a, b) in enumerate(spec)], f(9))
        ws.row_dimensions[r].height = h
        r += 1
    return r


# ── 1. 안전작업허가서 (일반) ──────────────────────────────────────────────

COMMON = [
    ("작업 대상 설비의 운전을 정지했다", f"{RULE} 제92조①"),
    ("기동장치에 잠금장치를 하고 열쇠를 별도 관리하거나 표지판을 달았다", f"{RULE} 제92조②"),
    ("설비 안에 압축된 기체·액체를 미리 방출했다", f"{RULE} 제92조④"),
    ("배관은 밸브 잠금이나 맹판으로 차단하고, 설비 안을 비우고 세척·퍼지했다", "현장 권장"),
    ("작업 전 위험성평가로 위험 요인과 대책을 정했다", "현장 권장"),
    ("작업계획서 대상 작업이면 작성하고 근로자에게 알렸다", f"{RULE} 제38조"),
    ("작업 구역을 표시하고 관계자 외 출입을 막았다", "현장 권장"),
    ("작업에 맞는 보호구를 지급하고 착용을 확인했다", "현장 권장"),
    ("인접 지역 운전원·정비원·도급업체에 작업 내용을 알렸다", f"{PSM} 제46조"),
    ("작업 전 회의(TBM)로 작업 내용·위험·대책·비상 연락처와 대피 경로를 알렸다", "현장 권장"),
]

DONE = [
    ("작업자가 모두 철수하고 공구·자재를 치웠다", "현장 권장"),
    ("잠금장치·꼬리표는 설치한 사람이 직접 철거했다", f"{RULE} 제319조③"),
    ("해체한 방호장치를 정상 기능으로 되돌렸다", f"{RULE} 제93조"),
    ("화기작업 뒤 불씨가 남지 않았는지 확인했다", "현장 권장"),
    ("설비를 운전 부서에 넘기고 운전해도 되는지 함께 확인했다", "현장 권장"),
]

KINDS = "[ ] 화기작업 (2)   [ ] 밀폐공간 출입 (3)   [ ] 정전작업 (4)   [ ] 고소작업 (5)   [ ] 굴착작업 (6)   [ ] 그 밖의 위험작업"
ATTACH = "[ ] 위험성평가   [ ] 작업계획서   [ ] LOTO 점검표   [ ] 가스 측정 기록   [ ] 도면·배관도   [ ] 그 밖에 (          )"
SIGN = [
    ("신청", "작업 책임자: 허가서를 쓰고 작업자에게 내용을 알림"),
    ("안전조치", "관리책임자 (설비 운전·관리 부서): 정지·차단·잠금·퍼지·측정 등 안전조치"),
    ("확인·발급", "허가책임자: 현장에서 안전조치를 확인한 뒤 허가"),
    ("검토", "안전관리자 (필요할 때)"),
]


def sheet_ptw(ws, ex=None):
    ex = ex or {}
    r = base(ws, "안전작업허가서 (PTW)" + (" 작성 예시" if ex else ""),
             "위험 작업마다 한 장씩 발급하고, 해당하는 세부 허가서(2~6번 시트)를 뒤에 붙입니다. "
             "허가 없이 작업을 시작하지 않고, 허가서는 작업이 끝날 때까지 작업 장소에 게시합니다.")
    g = ex.get
    section(ws, r, LAST, "1. 작업 정보"); r += 1
    r = pair(ws, r, "허가번호", "신청일시", g("no"), g("req"))
    r = pair(ws, r, "작업 장소", "대상 설비", g("place"), g("equip"))
    r = wide(ws, r, "작업 내용", g("job"), h=30)
    r = pair(ws, r, "신청 부서·업체", "작업 책임자 (연락처)", g("dept"), g("lead"))
    r = pair(ws, r, "작업 인원", "작업 주체", g("crew"), g("who") or "[ ] 자체   [ ] 도급 (업체명:                )")
    r = wide(ws, r, "허가 기간", g("period") or "      년    월    일    시    분  부터        일    시    분  까지")
    r += 1
    section(ws, r, LAST, "2. 작업 구분과 첨부 서류"); r += 1
    r = wide(ws, r, "작업 구분", g("kinds") or KINDS, h=30)
    r = wide(ws, r, "첨부", g("attach") or ATTACH, h=30)
    r += 1
    section(ws, r, LAST, "3. 작업 전 공통 안전조치 (관리책임자 확인)"); r += 1
    r = checks(ws, r, COMMON, g("marks"))
    r = wide(ws, r, "추가 조치", g("extra"), h=30)
    r += 1
    section(ws, r, LAST, "4. 허가"); r += 1
    r = signs(ws, r, SIGN, g("signs"))
    r += 1
    section(ws, r, LAST, "5. 작업자 확인 (작업 내용·위험·대책을 들었습니다)"); r += 1
    for k in range(2):
        r = wide(ws, r, "성명 (서명)", None, h=30)
    r += 1
    section(ws, r, LAST, "6. 연장·중지"); r += 1
    heads(ws, r, COLS, ["구분", "일시", "사유·재확인 내용 (가스 재측정 등)", "", "허가책임자", "", ""])
    ws.merge_cells(f"C{r}:D{r}"); ws.merge_cells(f"E{r}:G{r}")
    r += 1
    for a in ("[ ] 연장 [ ] 중지", "[ ] 연장 [ ] 중지"):
        cell(ws, f"A{r}", a, f(8), align=CENTER)
        cell(ws, f"B{r}", None)
        ws.merge_cells(f"C{r}:D{r}"); cell(ws, f"C{r}", None); boxrange(ws, f"C{r}:D{r}")
        ws.merge_cells(f"E{r}:G{r}"); cell(ws, f"E{r}", "(서명)", f(8), align=RIGHT); boxrange(ws, f"E{r}:G{r}")
        ws.row_dimensions[r].height = 24
        r += 1
    r += 1
    section(ws, r, LAST, "7. 작업 완료 확인"); r += 1
    r = checks(ws, r, DONE, g("done"))
    r = pair(ws, r, "작업 책임자", "허가책임자 (운전 부서 인수)", g("done_lead"), g("done_ok"), h=28)
    note(ws, r, LAST,
         "공정안전보고서(PSM) 대상 사업장은 허가일시와 작업일시를 명확히 적고, 작업을 마친 뒤 1년간 보관합니다 "
         "(PSM 고시 제46조제5호·제6호). 기준규칙 = 산업안전보건기준에 관한 규칙, PSM 고시 = 공정안전보고서의 제출·심사·확인 및 "
         "이행상태평가 등에 관한 규정(고용노동부고시). · " + FOOT, NOTE, 40)


# ── 2~6. 세부 허가서 ─────────────────────────────────────────────────────

HOT = [
    ("가연물은 화재 위험이 없는 곳에 따로 두고, 작업장에는 필요한 양만 두었다", f"{RULE} 제236조②"),
    ("위험물이 있어 폭발·화재 우려가 있는 장소나 그 위에서 하는 작업이 아니다", f"{RULE} 제239조"),
    ("배관·탱크·드럼 안의 위험물·인화성 유류·인화성 고체를 미리 제거했다", f"{RULE} 제240조"),
    ("작업 준비와 작업 절차를 세웠다", f"{RULE} 제241조②1"),
    ("작업장 안 위험물의 사용·보관 현황을 파악했다", f"{RULE} 제241조②2"),
    ("주변 가연성물질을 방호하고 소화기구를 두었다", f"{RULE} 제241조②3"),
    ("불티 비산방지덮개나 성능인증 받은 용접방화포를 썼다", f"{RULE} 제241조②4"),
    ("인화성 액체 증기·인화성 가스가 남지 않게 환기했다", f"{RULE} 제241조②5"),
    ("작업자에게 화재예방·피난교육 등 비상조치를 했다", f"{RULE} 제241조②6"),
    ("통풍·환기에 산소를 쓰지 않는다", f"{RULE} 제241조①"),
    ("반경 11미터 안에 가연물이 있는 등 해당 장소면 화재감시자를 배치했다", f"{RULE} 제241조의2①"),
    ("화재감시자에게 확성기·휴대용 조명기구·화재 대피용 마스크를 지급했다", f"{RULE} 제241조의2③"),
    ("작업내용·일시·안전점검·조치 사항을 작업 장소에 서면으로 게시했다", f"{RULE} 제241조④"),
    ("작업 전에 가연성 가스 농도를 측정했다 (판정 기준은 사업장 규정)", "현장 권장"),
]

CONFINED = [
    ("작업 일시·기간·장소·내용 (1번 허가서와 같음)", f"{RULE} 제619조②1"),
    ("관리감독자·근로자·감시인 등 작업자 정보", f"{RULE} 제619조②2"),
    ("산소·유해가스 농도 측정 결과와 후속조치 (아래 측정표)", f"{RULE} 제619조②3"),
    ("불활성가스·유해가스의 누출·유입·발생 가능성 검토와 후속조치", f"{RULE} 제619조②4"),
    ("착용할 보호구의 종류", f"{RULE} 제619조②5"),
    ("비상연락체계", f"{RULE} 제619조②6"),
    ("작업 전과 작업 중 적정공기가 유지되게 환기한다", f"{RULE} 제620조"),
    ("관계자 외 출입을 막고 출입금지 표지를 게시했다", f"{RULE} 제622조"),
    ("외부에 감시인을 배치하고 항상 연락할 수 있는 설비를 두었다", f"{RULE} 제623조"),
    ("공기호흡기·송기마스크·사다리·섬유로프 등 대피용 기구를 갖췄다", f"{RULE} 제625조"),
    ("위 확인 내용을 작업이 끝날 때까지 출입구에 게시한다", f"{RULE} 제619조③"),
]

ELEC = [
    ("공급되는 모든 전원을 도면·배선도 등으로 확인했다", f"{RULE} 제319조②1"),
    ("전원을 차단한 뒤 단로기 등을 개방하고 확인했다", f"{RULE} 제319조②2"),
    ("차단장치·단로기 등에 잠금장치와 꼬리표를 붙였다", f"{RULE} 제319조②3"),
    ("잔류전하를 완전히 방전시켰다", f"{RULE} 제319조②4"),
    ("검전기로 작업 대상 기기의 충전 여부를 확인했다", f"{RULE} 제319조②5"),
    ("역송전·유도 등으로 전압이 생길 우려가 있으면 단락 접지기구로 접지했다", f"{RULE} 제319조②6"),
    ("정전전로 인근 작업자도 잠금장치·꼬리표 조치를 확인했다", f"{RULE} 제320조"),
]
ELEC_BACK = [
    ("작업기구·단락 접지기구를 제거하고 안전하게 통전되는지 확인했다", f"{RULE} 제319조③1"),
    ("모든 작업자가 설비에서 떨어져 있는지 확인했다", f"{RULE} 제319조③2"),
    ("잠금장치와 꼬리표는 설치한 근로자가 직접 철거했다", f"{RULE} 제319조③3"),
    ("모든 이상 유무를 확인한 뒤 전원을 넣었다", f"{RULE} 제319조③4"),
]

HIGH = [
    ("작업발판을 설치했다", f"{RULE} 제42조①"),
    ("작업발판이 곤란하면 추락방호망을 설치했다 (작업면에서 망까지 수직거리 10미터 이하)", f"{RULE} 제42조②"),
    ("방호망도 곤란하면 안전대를 착용하게 하는 등 추락 방지 조치를 했다", f"{RULE} 제42조②"),
    ("높이 2미터 이상에서 안전대를 쓰면 안전대 부착설비를 설치했다", f"{RULE} 제44조①"),
    ("작업 시작 전에 안전대와 부속설비를 점검했다", f"{RULE} 제44조②"),
    ("이동식 사다리는 높이 3.5미터 이하, 최상부 발판과 그 아래 디딤대에 서지 않음", f"{RULE} 제42조④"),
    ("이동식 사다리는 고정·아웃트리거·다른 근로자 지지 중 하나 이상으로 넘어짐을 막았다", f"{RULE} 제42조④"),
    ("작업 아래쪽 출입을 막고 공구에 낙하 방지끈을 달았다", "현장 권장"),
    ("강풍·비 등 날씨를 확인했다 (중지 기준은 사업장 규정)", "현장 권장"),
]

DIG = [
    ("굴착면 높이 2미터 이상이면 사전조사를 하고 작업계획서를 작성했다", f"{RULE} 제38조①6"),
    ("작업계획서 내용을 근로자에게 알렸다", f"{RULE} 제38조②"),
    ("작업장소와 주변의 부석·균열 유무를 점검했다", f"{RULE} 제338조1"),
    ("함수·용수·동결의 유무나 상태 변화를 점검했다", f"{RULE} 제338조2"),
    ("붕괴·낙하 우려가 있으면 흙막이 지보공·방호망·출입 금지 등 조치를 했다", f"{RULE} 제340조"),
    ("가스관·전선·통신선·상하수도 등 매설물을 도면으로 확인하고 관리 기관과 협의했다", "현장 권장"),
    ("굴착 장비 작업 반경에 사람이 들어가지 않게 했다", "현장 권장"),
]


def sub_sheet(ws, head, sub, fields, items, after=None, n_sign=None):
    r = base(ws, head, sub)
    r = pair(ws, r, "허가번호", "작업 장소", None, None)
    for a, b in fields:
        r = pair(ws, r, a, b) if b else wide(ws, r, a)
    r += 1
    section(ws, r, LAST, "확인 사항"); r += 1
    r = checks(ws, r, items)
    r += 1
    if after:
        r = after(ws, r)
    section(ws, r, LAST, "서명"); r += 1
    r = signs(ws, r, n_sign or [("작업 책임자", "확인 내용대로 작업"), ("허가책임자", "현장 확인 후 허가")])
    return r


def gas_hot(ws, r):
    section(ws, r, LAST, "가스 측정 기록"); r += 1
    r = table(ws, r, [("구분", "A", "A"), ("측정 시각", "B", "B"), ("가연성 가스 (%LEL)", "C", "C"),
                      ("산소 (%)", "D", "D"), ("측정자", "E", "G")], 4,
              first=["작업 전", "작업 중", "작업 중", "재개 전"])
    r += 1
    section(ws, r, LAST, "작업 뒤 불씨 확인 (현장 권장)"); r += 1
    r = wide(ws, r, "확인자·시각", None)
    return r + 1


def gas_confined(ws, r):
    section(ws, r, LAST, "산소·유해가스 측정 (적정공기, 기준규칙 제618조)"); r += 1
    r = table(ws, r, [("구분", "A", "A"), ("측정 시각·측정자", "B", "B"), ("산소 (%)\n18 이상 23.5 미만", "C", "C"),
                      ("이산화탄소 (%)\n1.5 미만", "D", "D"), ("일산화탄소 (ppm)\n30 미만", "E", "F"),
                      ("황화수소\n(ppm)\n10 미만", "G", "G")], 5,
              first=["작업 전", "작업 중", "작업 중", "재개 전", "재개 후"], head_h=44)
    note(ws, r, LAST, "작업을 시작하기 전(잠시 멈췄다가 다시 시작할 때 포함)에 측정합니다 (제619조의2①). "
                      "적정공기가 아니면 환기하거나 공기호흡기·송기마스크를 착용시킵니다 (제619조의2③). 측정자 성명, 일시·장소, 결과를 기록합니다 (제619조의2④).", NOTE, 30)
    r += 2
    section(ws, r, LAST, "입·퇴장 인원 점검 (기준규칙 제621조)"); r += 1
    r = table(ws, r, [("성명", "A", "A"), ("소속", "B", "B"), ("입장 시각", "C", "C"),
                      ("퇴장 시각", "D", "D"), ("감시인 확인", "E", "G")], 5)
    return r + 1


def elec_after(ws, r):
    section(ws, r, LAST, "차단 정보"); r += 1
    r = pair(ws, r, "차단 장치 번호", "전압", None, None)
    r = pair(ws, r, "잠금장치 번호", "검전 결과·접지", None, None)
    r += 1
    section(ws, r, LAST, "작업을 마치고 전원을 넣을 때"); r += 1
    r = checks(ws, r, ELEC_BACK, n0=len(ELEC) + 1)
    return r + 1


def sheet_hot(ws):
    sub_sheet(ws, "화기작업 허가서", "용접·용단, 금속 가열, 연삭숫돌 건식연마 등 불꽃이 생길 수 있는 화재위험작업에 붙입니다 (기준규칙 제236조②).",
              [("작업 종류", None)], HOT, gas_hot,
              [("화재감시자", "가연물 확인, 가스 검지·경보장치 작동 확인, 화재 때 대피 유도 (제241조의2②)"),
               ("작업 책임자", "확인 내용대로 작업"), ("허가책임자", "현장 확인 후 허가")])
    ws["B5"].value = "[ ] 용접  [ ] 용단  [ ] 가열  [ ] 연삭(그라인더)  [ ] 그 밖에 (        )"


def sheet_confined(ws):
    sub_sheet(ws, "밀폐공간 출입작업 허가서", "탱크·맨홀·피트 등 밀폐공간에 들어가기 전에 확인하고, 작업이 끝날 때까지 출입구에 게시합니다 (기준규칙 제619조②③).",
              [("밀폐공간 명칭", "감시인"), ("측정자", "보호구")], CONFINED, gas_confined,
              [("감시인", "외부에서 작업 상황 감시, 이상 시 소방관서 신고 후 사업주·관리감독자에게 알림 (제623조)"),
               ("작업 책임자", "확인 내용대로 작업"), ("허가책임자", "현장 확인 후 허가")])


def sheet_elec(ws):
    sub_sheet(ws, "정전작업 허가서", "노출된 충전부나 그 부근에서 감전 우려가 있는 작업은 작업 전에 전로를 차단합니다 (기준규칙 제319조①).",
              [("대상 전로·설비", None)], ELEC, elec_after)


def sheet_high(ws):
    sub_sheet(ws, "고소작업 허가서", "떨어질 위험이 있는 높은 곳에서 하는 작업에 붙입니다. 작업발판 → 추락방호망 → 안전대 순서로 검토합니다 (기준규칙 제42조).",
              [("작업 높이", "사용 장비"), ("부착설비", None)], HIGH)
    ws["D5"].value = "[ ] 비계  [ ] 고소작업대  [ ] 이동식 사다리  [ ] 그 밖에"


def sheet_dig(ws):
    sub_sheet(ws, "굴착작업 허가서", "땅을 파는 작업에 붙입니다. 굴착면 높이 2미터 이상이면 사전조사와 작업계획서가 필요합니다 (기준규칙 제38조).",
              [("굴착 깊이·범위", "사용 장비"), ("매설물 확인", None)], DIG)


# ── 7. 관리대장 ──────────────────────────────────────────────────────────

def sheet_ledger(ws):
    setup(ws, landscape=True)
    names = ["허가번호", "작업일", "작업 장소", "작업 내용", "화기", "밀폐", "정전", "고소", "굴착",
             "작업 책임자", "허가책임자", "완료 확인일", "보관 기한", "비고"]
    widths = [10, 10, 14, 24, 5, 5, 5, 5, 5, 11, 11, 11, 11, 12]
    last = "N"
    title(ws, last, "안전작업허가 관리대장",
          "발급한 허가서를 번호순으로 적습니다. 보관 기한은 완료 확인일에서 1년 뒤로 자동 계산됩니다 (PSM 고시 제46조제6호).")
    for i, (h, w) in enumerate(zip(names, widths)):
        col = chr(ord("A") + i)
        ws.column_dimensions[col].width = w
        cell(ws, f"{col}4", h, f(9, True), HEAD, CENTER)
    ws.row_dimensions[4].height = 26
    for r in range(5, 25):
        for i, h in enumerate(names):
            col = chr(ord("A") + i)
            c = cell(ws, f"{col}{r}", None, f(9), align=CENTER)
            if h in ("작업일", "완료 확인일", "보관 기한"):
                c.number_format = "yyyy-mm-dd"
        ws[f"M{r}"].value = f'=IF(ISNUMBER(L{r}),EDATE(L{r},12),"")'
        ws.row_dimensions[r].height = 22
    note(ws, 26, last, "화기·밀폐·정전·고소·굴착 칸에는 붙인 세부 허가서에 ○ 표시합니다. PSM 대상이 아닌 사업장은 보관 기간을 사업장 규정으로 정합니다. · " + FOOT, NOTE, 24)


# ── 8. 절차 안내 ─────────────────────────────────────────────────────────

STEPS = [
    ("신청", "작업 책임자가 허가서 1번 시트를 쓰고, 해당하는 세부 허가서를 고릅니다.", "현장 권장"),
    ("위험 확인", "작업 전 위험성평가를 하고, 작업계획서 대상 작업이면 작업계획서를 씁니다.", "기준규칙 제38조"),
    ("안전조치", "관리책임자가 설비 정지, 에너지 차단·잠금, 비우기·퍼지, 가스 측정 등 안전조치를 합니다.", "PSM 고시 제46조제3호"),
    ("확인·발급", "허가책임자가 현장에서 안전조치를 확인한 뒤 허가일시와 작업일시를 적고 서명합니다.", "PSM 고시 제46조제3호·제5호"),
    ("알림·게시", "인접 지역 운전원·정비원·도급업체에 알리고, 허가서를 작업 장소에 게시합니다.", "PSM 고시 제46조제7호, 기준규칙 제241조④, 제619조③"),
    ("작업 전 회의", "작업자에게 작업 내용·위험·대책을 알리고 작업자 확인 서명을 받습니다.", "현장 권장"),
    ("작업 중", "화재감시자·감시인을 두고 가스를 다시 잽니다. 조건이 바뀌면 작업을 멈추고 다시 허가받습니다.", "기준규칙 제241조의2, 제619조의2, 제623조"),
    ("연장", "허가 기간을 넘기면 안전조치를 다시 확인하고 연장 서명을 받습니다.", "현장 권장"),
    ("완료", "정리, 잠금 해제(건 사람이 직접), 방호장치 복구 뒤 운전 부서가 인수 서명합니다.", "기준규칙 제93조, 제319조③"),
    ("보관", "PSM 대상 사업장은 작업 완료 후 1년간 보관합니다. 밀폐공간 측정 기록은 3년 보존합니다.", "PSM 고시 제46조제6호, 기준규칙 제619조의2"),
]

ROLES = [
    ("작업 책임자", "허가서 신청, 작업자 교육, 작업 중 허가 조건 준수 관리"),
    ("관리책임자", "작업 대상 설비를 운전·관리하는 부서 책임자. 정지·차단·잠금·퍼지·측정 등 안전조치"),
    ("허가책임자", "안전조치를 현장에서 확인하고 허가서 발급, 연장·중지 결정, 완료 확인"),
    ("화재감시자", "화기작업 때 가연물 확인, 가스 검지·경보장치 작동 확인, 화재 때 대피 유도 (기준규칙 제241조의2②)"),
    ("감시인", "밀폐공간 밖에서 작업 상황 감시, 이상 시 소방관서 신고 (기준규칙 제623조)"),
]


def sheet_guide(ws):
    r = base(ws, "안전작업허가 절차 안내",
             "공정안전보고서(PSM) 대상 사업장은 안전작업허가를 공정안전보고서에 포함해야 합니다 (산업안전보건법 시행규칙 제50조제1항제3호다목). "
             "그 밖의 사업장도 화기·밀폐공간·정전 작업 등의 작업 전 확인 의무를 빠짐없이 지키는 도구로 씁니다.")
    section(ws, r, LAST, "1. 허가 절차"); r += 1
    heads(ws, r, COLS, ["순서", "단계", "할 일", "", "", "근거", ""])
    ws.merge_cells(f"C{r}:E{r}"); ws.merge_cells(f"F{r}:G{r}")
    r += 1
    for i, (a, b, c) in enumerate(STEPS, 1):
        cell(ws, f"A{r}", i, f(9), align=CENTER)
        cell(ws, f"B{r}", a, f(9, True), align=CENTER)
        ws.merge_cells(f"C{r}:E{r}"); cell(ws, f"C{r}", b, f(9)); boxrange(ws, f"C{r}:E{r}")
        ws.merge_cells(f"F{r}:G{r}"); cell(ws, f"F{r}", c, f(8), align=CENTER); boxrange(ws, f"F{r}:G{r}")
        ws.row_dimensions[r].height = 36
        r += 1
    r += 1
    section(ws, r, LAST, "2. 역할"); r += 1
    for a, b in ROLES:
        r = wide(ws, r, a, b, h=28)
    r += 1
    section(ws, r, LAST, "3. PSM 사업장의 안전작업허가 규정에 넣을 것 (PSM 고시 제33조)"); r += 1
    r = wide(ws, r, "포함 사항", "목적, 적용범위, 안전작업허가의 일반사항, 안전작업 준비, 화기작업 허가, 일반위험작업 허가, "
                               "밀폐공간 출입작업 허가, 정전작업 허가, 굴착작업 허가, 방사선 사용작업 허가 등", h=40)
    r = wide(ws, r, "심사 기준", "허가기준·부서별 업무와 책임·허가절차를 사업장 자체 규정으로 문서화하고, 작업 전 안전조치는 "
                               "사업장 특성에 맞게 규정화합니다 (PSM 고시 제46조제2호·제4호).", h=40)
    note(ws, r, LAST, "'현장 권장'은 법 조문이 아니라 현장에서 널리 쓰는 방법입니다. 사업장 규정에 맞게 고쳐 씁니다. · " + FOOT, NOTE, 26)


EX = dict(
    no="2027-0112", req="2027-01-11 15:00",
    place="2공장 도장동 옥상", equip="배기 덕트 (DCT-03)",
    job="부식된 배기 덕트 지지대 절단 후 새 지지대 용접 (높이 약 4미터)",
    dept="설비보전팀 / 협력업체", lead="설비보전 반장 (010-0000-0000)",
    crew="4명 (용접 2, 보조 1, 화재감시 1)", who="[ ] 자체   [○] 도급 (업체명: ○○설비)",
    period="2027년 1월 12일 08시 30분  부터  12일 17시 00분  까지",
    kinds="[○] 화기작업 (2)   [ ] 밀폐공간 출입 (3)   [ ] 정전작업 (4)   [○] 고소작업 (5)   [ ] 굴착작업 (6)   [ ] 그 밖의 위험작업",
    attach="[○] 위험성평가   [ ] 작업계획서   [○] LOTO 점검표   [○] 가스 측정 기록   [ ] 도면·배관도   [ ] 그 밖에 (          )",
    marks={1: "y", 2: "y", 3: "x", 4: "y", 5: "y", 6: "x", 7: "y", 8: "y", 9: "y", 10: "y"},
    extra="배기팬 정지 후 MCC 차단기 잠금, 덕트 내부 도료 찌꺼기 청소, 옥상 아래 통로 출입 통제",
    signs=["설비보전 반장", "도장동 파트장", "공장장", "안전관리자"],
    done={1: "y", 2: "y", 3: "x", 4: "y", 5: "y"},
    done_lead="설비보전 반장  2027-01-12 16:40", done_ok="도장동 파트장  2027-01-12 17:30",
)


def main():
    from openpyxl import Workbook
    wb = Workbook()
    wb.remove(wb.active)
    sheet_ptw(wb.create_sheet("1 안전작업허가서"))
    sheet_hot(wb.create_sheet("2 화기작업"))
    sheet_confined(wb.create_sheet("3 밀폐공간 출입"))
    sheet_elec(wb.create_sheet("4 정전작업"))
    sheet_high(wb.create_sheet("5 고소작업"))
    sheet_dig(wb.create_sheet("6 굴착작업"))
    sheet_ledger(wb.create_sheet("7 관리대장"))
    sheet_guide(wb.create_sheet("8 절차 안내"))
    sheet_ptw(wb.create_sheet("작성 예시"), EX)
    for ws in wb.worksheets:
        ws.page_setup.fitToHeight = 1
    wb.properties.creator = "그린헬멧기사"
    p = OUT / "ptw-form.xlsx"
    wb.save(p)
    print("ok", p.name)


if __name__ == "__main__":
    main()
