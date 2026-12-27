"""자료실 양식(xlsx)을 만드는 공통 도구. 새 양식 스크립트(scripts/make_<id>.py)는 이 파일만 불러 쓴다.

    from formkit import *

    wb = new_book()
    ws = wb.create_sheet("양식")
    setup(ws)                                   # A4 세로, 한 장 너비에 맞춤, 눈금선 숨김 (가로는 setup(ws, True))
    widths(ws, "ABCDEF", [12, 17, 17, 17, 17, 17])
    title(ws, "F", "제목", "제목 아래 한 줄 (근거 조문)")   # 1~2행
    section(ws, 4, "F", "1. 작업 개요")           # 굵은 구역 제목 한 줄
    label(ws, "A5", "작업 장소"); blank(ws, "B5:F5")   # 이름 칸 + 빈 칸
    heads(ws, 7, "ABCDEF", ["번호", "항목", "", "내용", "", ""])   # 표 머리줄
    cell(ws, "A8", "글", f(9))                    # 테두리 있는 칸 하나 (글꼴 f(크기, 굵게))
    note(ws, 20, "F", "안내 글 · " + FOOT)         # 테두리 없는 작은 글 한 줄
    save(wb, "<id>.xlsx")                        # public/library/ 에 저장하고 색을 모두 없앤다

양식에는 어떤 색도 넣지 않는다(바탕색 없음, 글자·테두리 검정). save 가 마지막에 한 번 더 정리한다.
"""
from openpyxl import Workbook
from openpyxl.styles import Alignment

import plain_colors
from make_checklists import OUT, HEAD, CENTER, WRAP, BOX, f, setup, cell, boxrange
from make_loto import NOTE, FOOT, title, note, section, field, heads

__all__ = [
    "OUT", "HEAD", "CENTER", "WRAP", "BOX", "RIGHT", "NOTE", "FOOT", "KO",
    "f", "setup", "cell", "boxrange", "title", "note", "section", "field", "heads",
    "new_book", "widths", "label", "blank", "lines", "save",
]

RIGHT = Alignment(horizontal="right", vertical="center")
KO = "가나다라마바사아자차카타파하"


def new_book():
    wb = Workbook()
    wb.remove(wb.active)
    return wb


def widths(ws, cols, values):
    for col, w in zip(cols, values):
        ws.column_dimensions[col].width = w


def label(ws, ref, text):
    """이름 칸 (굵은 글씨, 가운데)."""
    return cell(ws, ref, text, f(9, True), HEAD, CENTER)


def blank(ws, rng):
    """쓰는 사람이 채울 빈 칸. 'B5:F5' 처럼 범위를 주면 합친다."""
    a = rng.split(":")[0]
    if ":" in rng:
        ws.merge_cells(rng)
    cell(ws, a, None)
    boxrange(ws, rng)


def lines(text, width):
    """글이 width 글자 폭에서 몇 줄이 되는지 (줄 높이를 정할 때 쓴다)."""
    return max(1, -(-len(text) // width))


def too_long(ws, limit=1.25):
    """가로를 종이에 맞췄을 때 세로가 한 쪽의 limit 배를 넘는지."""
    w = sum(d.width * 5.25 + 3.75 for d in ws.column_dimensions.values())
    h = sum(ws.row_dimensions[r].height or 15 for r in range(1, ws.max_row + 1))
    m = ws.page_margins
    pw, ph = (842, 595) if ws.page_setup.orientation == "landscape" else (595, 842)
    pw -= (m.left + m.right) * 72
    ph -= (m.top + m.bottom) * 72
    return h * min(1, pw / w) > ph * limit


def save(wb, name, one_page=False):
    """public/library/<name> 으로 저장한다. one_page=True 면 시트마다 한 쪽에 맞춘다.
    단, 긴 시트는 한 쪽에 맞추면 글씨가 너무 작아지므로 가로만 맞추고 여러 쪽으로 넘긴다."""
    if one_page:
        for ws in wb.worksheets:
            ws.page_setup.fitToHeight = 0 if too_long(ws) else 1
    wb.properties.creator = "그린헬멧기사"
    p = OUT / name
    wb.save(p)
    plain_colors.xlsx(p)
    print("ok", p.name)
    return p
