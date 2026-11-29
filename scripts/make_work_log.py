# 안전관리자·보건관리자·안전보건관리담당자·관리감독자 업무일지 xlsx 생성기
# 출처: 산업안전보건법 제16조~제19조 (법률 제22122호, 2026. 10. 27. 시행)
#       산업안전보건법 시행령 제15조, 제18조, 제22조, 제24조제4항, 제25조 (대통령령 제36540호, 2026. 8. 1. 시행)
#       국가법령정보센터 2026-11-29 확인
# 업무 항목은 시행령 원문을 옮긴다(법 조문을 가리키는 긴 인용만 줄임). 법에 없는 칸은 '현장 권장'으로 적는다.
# 실행: python scripts/make_work_log.py → safety-manager-log.xlsx, supervisor-log.xlsx (그다음 plain_colors.py)
from openpyxl import Workbook
from openpyxl.styles import Alignment
from openpyxl.utils import get_column_letter as L

from make_checklists import OUT, HEAD, CENTER, f, setup, cell, boxrange
from make_loto import title, note, section, heads, NOTE, FOOT

RIGHT = Alignment(horizontal="right", vertical="center")

SAFETY = [
    "산업안전보건위원회 또는 노사협의체에서 심의ㆍ의결한 업무와 안전보건관리규정 및 취업규칙에서 정한 업무",
    "위험성평가에 관한 보좌 및 지도ㆍ조언",
    "안전인증대상기계등과 자율안전확인대상기계등 구입 시 적격품의 선정에 관한 보좌 및 지도ㆍ조언",
    "해당 사업장 안전교육계획의 수립 및 안전교육 실시에 관한 보좌 및 지도ㆍ조언",
    "사업장 순회점검, 지도 및 조치 건의",
    "산업재해 발생의 원인 조사ㆍ분석 및 재발 방지를 위한 기술적 보좌 및 지도ㆍ조언",
    "산업재해에 관한 통계의 유지ㆍ관리ㆍ분석을 위한 보좌 및 지도ㆍ조언",
    "법 또는 법에 따른 명령으로 정한 안전에 관한 사항의 이행에 관한 보좌 및 지도ㆍ조언",
    "업무 수행 내용의 기록ㆍ유지",
    "그 밖에 안전에 관한 사항으로서 고용노동부장관이 정하는 사항",
]
HEALTH = [
    "산업안전보건위원회 또는 노사협의체에서 심의ㆍ의결한 업무와 안전보건관리규정 및 취업규칙에서 정한 업무",
    "안전인증대상기계등과 자율안전확인대상기계등 중 보건과 관련된 보호구 구입 시 적격품 선정에 관한 보좌 및 지도ㆍ조언",
    "위험성평가에 관한 보좌 및 지도ㆍ조언",
    "물질안전보건자료의 게시 또는 비치에 관한 보좌 및 지도ㆍ조언",
    "산업보건의의 직무 (별표 6 제2호에 해당하는 사람인 경우)",
    "해당 사업장 보건교육계획의 수립 및 보건교육 실시에 관한 보좌 및 지도ㆍ조언",
    "근로자를 보호하기 위한 의료행위: 가벼운 부상 치료, 응급처치, 악화 방지 처치, 질병자 요양 지도ㆍ관리, 의약품 투여 (별표 6 제2호 또는 제3호에 해당하는 경우)",
    "전체 환기장치 및 국소 배기장치 등에 관한 설비의 점검과 작업방법의 공학적 개선에 관한 보좌 및 지도ㆍ조언",
    "사업장 순회점검, 지도 및 조치 건의",
    "산업재해 발생의 원인 조사ㆍ분석 및 재발 방지를 위한 기술적 보좌 및 지도ㆍ조언",
    "산업재해에 관한 통계의 유지ㆍ관리ㆍ분석을 위한 보좌 및 지도ㆍ조언",
    "법 또는 법에 따른 명령으로 정한 보건에 관한 사항의 이행에 관한 보좌 및 지도ㆍ조언",
    "업무 수행 내용의 기록ㆍ유지",
    "그 밖에 보건과 관련된 작업관리 및 작업환경관리에 관한 사항으로서 고용노동부장관이 정하는 사항",
]
OFFICER = [
    "안전보건교육 실시에 관한 보좌 및 지도ㆍ조언",
    "위험성평가에 관한 보좌 및 지도ㆍ조언",
    "작업환경측정 및 개선에 관한 보좌 및 지도ㆍ조언",
    "각종 건강진단에 관한 보좌 및 지도ㆍ조언",
    "산업재해 발생의 원인 조사, 산업재해 통계의 기록 및 유지를 위한 보좌 및 지도ㆍ조언",
    "산업 안전ㆍ보건과 관련된 안전장치 및 보호구 구입 시 적격품 선정에 관한 보좌 및 지도ㆍ조언",
]
SUPERVISOR = [
    ("1", "해당작업과 관련된 기계ㆍ기구 또는 설비의 안전ㆍ보건 점검 및 이상 유무의 확인"),
    ("2", "소속된 근로자의 작업복ㆍ보호구 및 방호장치의 점검과 그 착용ㆍ사용에 관한 교육ㆍ지도"),
    ("3", "해당작업에서 발생한 산업재해에 관한 보고 및 이에 대한 응급조치"),
    ("4", "해당작업의 작업장 정리ㆍ정돈 및 통로 확보에 대한 확인ㆍ감독"),
    ("5", "안전관리자, 보건관리자, 안전보건관리담당자, 산업보건의의 지도ㆍ조언에 대한 협조"),
    ("6가", "위험성평가: 유해ㆍ위험요인의 파악에 대한 참여"),
    ("6나", "위험성평가: 개선조치의 시행에 대한 참여"),
    ("7", "그 밖에 해당작업의 안전 및 보건에 관한 사항으로서 고용노동부령으로 정하는 사항"),
]


def lab(ws, ref, text):
    cell(ws, ref, text, f(9, True), HEAD, CENTER)


def blank(ws, rng, text=None, align=None):
    a = rng.split(":")[0]
    if ":" in rng:
        ws.merge_cells(rng)
    cell(ws, a, text, f(9), **({"align": align} if align else {}))
    if ":" in rng:
        boxrange(ws, rng)


def top_fields(ws, r, who):
    lab(ws, f"A{r}", "날짜"); blank(ws, f"B{r}", "        년     월     일 (   )", CENTER)
    lab(ws, f"C{r}", "날씨"); blank(ws, f"D{r}"); lab(ws, f"E{r}", who); blank(ws, f"F{r}")
    ws.row_dimensions[r].height = 26
    return r + 1


def signs(ws, r, roles):
    for col, role in zip("ACE", roles):
        lab(ws, f"{col}{r}", role)
        cell(ws, f"{chr(ord(col) + 1)}{r}", "(서명)", f(9), align=RIGHT)
    ws.row_dimensions[r].height = 30
    return r + 1


def daily(ws, name, law, items, who, roles, foot):
    """업무일지 한 장 (A4 세로). 열 A 호 | B 업무 | C 실시 | D~E 내용 | F 조치·건의"""
    setup(ws)
    for col, w in zip("ABCDEF", [10, 40, 10, 14, 14, 16]):
        ws.column_dimensions[col].width = w
    title(ws, "F", name, law)
    ws.row_dimensions[2].height = 20
    r = top_fields(ws, 4, who) + 1
    section(ws, r, "F", "1. 업무별 수행 내용"); r += 1
    heads(ws, r, "ABCDEF", ["호", "업무 (시행령)", "실시", "수행 내용", "", "조치·건의"]); ws.merge_cells(f"D{r}:E{r}"); r += 1
    n = len(items)
    base = 27 if n > 12 else 34 if n >= 10 else 46 if n >= 7 else 56
    for no, text in items:
        cell(ws, f"A{r}", f"제{no}호" if no[-1] not in "가나" else f"제{no[:-1]}호\n{no[-1]}목", f(9), align=CENTER)
        cell(ws, f"B{r}", text, f(8.5)); cell(ws, f"C{r}", "[  ]", align=CENTER)
        blank(ws, f"D{r}:E{r}"); cell(ws, f"F{r}", None)
        ws.row_dimensions[r].height = max(base, 12.5 * -(-len(text) // 31) + 8); r += 1
    r += 1
    section(ws, r, "F", "2. 순회점검에서 나온 지적과 조치"); r += 1
    heads(ws, r, "ABCDEF", ["시각", "장소·지적 내용", "담당", "조치 내용", "", "완료 확인"]); ws.merge_cells(f"D{r}:E{r}"); r += 1
    for _ in range(4 if n > 12 else 5):
        cell(ws, f"A{r}", None); cell(ws, f"B{r}", None); cell(ws, f"C{r}", None); blank(ws, f"D{r}:E{r}"); cell(ws, f"F{r}", None)
        ws.row_dimensions[r].height = 26; r += 1
    r += 1
    section(ws, r, "F", "3. 특이사항과 다음 날 할 일 (현장 권장)"); r += 1
    blank(ws, f"A{r}:F{r}"); ws.row_dimensions[r].height = 56; r += 2
    r = signs(ws, r, roles)
    note(ws, r, "F", foot + " · " + FOOT, NOTE, 28)


def monthly(ws, name, law, items, foot):
    """월간 실시표 (A4 가로). 호 | 업무 | 1~31일"""
    setup(ws, landscape=True)
    ws.column_dimensions["A"].width = 8
    ws.column_dimensions["B"].width = 44
    for d in range(1, 32):
        ws.column_dimensions[L(d + 2)].width = 3.4
    last = L(33)
    title(ws, last, name, law)
    ws.row_dimensions[2].height = 20
    ws.merge_cells(f"A3:{last}3")
    cell(ws, "A3", "        년       월          부서:                              이름:", f(10), border=False)
    ws.row_dimensions[3].height = 22
    cell(ws, "A4", "호", f(9, True), HEAD, CENTER); cell(ws, "B4", "업무 (시행령)", f(9, True), HEAD, CENTER)
    for d in range(1, 32):
        cell(ws, f"{L(d + 2)}4", d, f(8, True), HEAD, CENTER)
    ws.row_dimensions[4].height = 20
    r = 5
    for no, text in items:
        cell(ws, f"A{r}", no, f(9), align=CENTER); cell(ws, f"B{r}", text, f(8.5))
        for d in range(1, 32):
            cell(ws, f"{L(d + 2)}{r}", None, f(8), align=CENTER)
        ws.row_dimensions[r].height = max(40 if len(items) > 8 else 48, 12.5 * -(-len(text) // 34) + 6); r += 1
    cell(ws, f"A{r}", None); cell(ws, f"B{r}", "확인 서명", f(9, True), align=CENTER)
    for d in range(1, 32):
        cell(ws, f"{L(d + 2)}{r}", None)
    ws.row_dimensions[r].height = 30; r += 1
    note(ws, r, last, foot + " · " + FOOT, NOTE, 22); r += 1
    ws.merge_cells(f"A{r}:B{r}"); cell(ws, f"A{r}", "이달의 지적·조치", f(9, True), HEAD, CENTER); boxrange(ws, f"A{r}:B{r}")
    ws.merge_cells(f"C{r}:{last}{r}"); cell(ws, f"C{r}", None); boxrange(ws, f"C{r}:{last}{r}")
    ws.row_dimensions[r].height = 110


def num(items):
    return [(str(i), t) for i, t in enumerate(items, 1)]


def save(wb, name):
    for ws in wb.worksheets:
        ws.page_setup.fitToHeight = 1
    wb.properties.creator = "그린헬멧기사"
    wb.save(OUT / name)
    print("ok", name)


def main():
    wb = Workbook(); wb.remove(wb.active)
    daily(wb.create_sheet("1 안전관리자"), "안전관리자 업무일지", "산업안전보건법 제17조, 시행령 제18조제1항", num(SAFETY), "안전관리자",
          ["안전관리자", "안전보건\n관리책임자", "사업주"],
          "업무 수행 내용의 기록ㆍ유지는 안전관리자의 업무입니다 (시행령 제18조제1항제9호). 순회점검표와 특이사항 칸은 현장 권장입니다.")
    daily(wb.create_sheet("2 보건관리자"), "보건관리자 업무일지", "산업안전보건법 제18조, 시행령 제22조제1항", num(HEALTH), "보건관리자",
          ["보건관리자", "안전보건\n관리책임자", "사업주"],
          "업무 수행 내용의 기록ㆍ유지는 보건관리자의 업무입니다 (시행령 제22조제1항제13호). 순회점검표와 특이사항 칸은 현장 권장입니다.")
    daily(wb.create_sheet("3 안전보건관리담당자"), "안전보건관리담당자 업무일지", "산업안전보건법 제19조, 시행령 제24조제4항·제25조", num(OFFICER), "담당자",
          ["담당자", "관리감독자", "사업주"],
          "사업주는 선임 사실과 업무를 수행했음을 증명할 수 있는 서류를 갖추어 두어야 합니다 (시행령 제24조제4항). 순회점검표와 특이사항 칸은 현장 권장입니다.")
    monthly(wb.create_sheet("4 안전관리자 월간"), "안전관리자 월간 업무 실시표", "산업안전보건법 시행령 제18조제1항 · 실시한 날에 √ 표시", num(SAFETY),
            "매일 일지를 쓰고 이 표에 모아 두면 한 달 동안 어떤 업무를 했는지 한 장으로 보입니다 (현장 권장).")
    save(wb, "safety-manager-log.xlsx")

    wb = Workbook(); wb.remove(wb.active)
    daily(wb.create_sheet("1 업무일지"), "관리감독자 업무일지", "산업안전보건법 제16조제1항, 시행령 제15조제1항", SUPERVISOR, "관리감독자",
          ["관리감독자", "안전관리자", "안전보건\n관리책임자"],
          "업무 항목은 시행령 제15조제1항 각 호입니다. 일지로 남기는 방법과 순회점검·특이사항 칸은 현장 권장입니다.")
    monthly(wb.create_sheet("2 월간 실시표"), "관리감독자 월간 업무 실시표", "산업안전보건법 시행령 제15조제1항 · 실시한 날에 √ 표시", SUPERVISOR,
            "일지를 매일 쓰기 어려운 현장은 이 표 한 장으로 기록을 남길 수 있습니다 (현장 권장).")
    save(wb, "supervisor-log.xlsx")


if __name__ == "__main__":
    main()
