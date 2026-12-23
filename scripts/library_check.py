# 자동으로 올린 자료실 양식 한 건을 점검한다 (예약작업용)
# 실행: python scripts/library_check.py <id>          → "이상 없음" 이 나올 때까지 고친다
#       python scripts/library_check.py <id> --local  → 바뀐 파일 범위(git) 점검은 건너뛴다
# 보는 것: 목록·설명 글의 분량과 칸, 관련 자료·리포트·도구가 실제로 있는지,
#          엑셀 파일의 용지·색·글꼴, 이번에 바뀐 파일이 정해진 네 개뿐인지, 기존 자료를 건드리지 않았는지
import json, re, subprocess, sys
from pathlib import Path

from openpyxl import load_workbook

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
BAD_WORDS = ["콕 집어", "쿠팡", "최저가", "구매 링크"]
BLACKS = {None, "FF000000", "00000000", "000000"}
errs = []


def err(msg):
    errs.append(msg)


def texts(v):
    if isinstance(v, str):
        yield v
    elif isinstance(v, dict):
        for x in v.values():
            yield from texts(x)
    elif isinstance(v, list):
        for x in v:
            yield from texts(x)


def rgb(color):
    if color is None:
        return None
    if getattr(color, "type", None) == "theme" and color.theme == 1:
        return None  # 기본 글자색(검정). 아무것도 정하지 않은 빈 칸이 이렇다
    v = getattr(color, "rgb", None)
    return v if isinstance(v, str) else "THEME"


def check_item(i, lib, guides):
    item = next((x for x in lib if x["id"] == i), None)
    if not item:
        err(f"content/library.json 에 {i} 가 없습니다")
        return None
    ids = [x["id"] for x in lib]
    if len(ids) != len(set(ids)):
        err("library.json 에 같은 id 가 두 번 있습니다")
    if not (12 <= len(item.get("title", "")) <= 60):
        err("title 은 12~60자")
    if len(item.get("desc", "")) < 150:
        err("desc 는 150자 이상 (무엇이 들어 있고 어디에 쓰는지)")
    if not re.search(r"제\d+조", item.get("basis", "")):
        err("basis 에 근거 조문(법령명과 제○조)을 적으세요")
    its = item.get("items", [])
    if len(its) < 2 or any(len(x) < 15 for x in its) or not item.get("itemsTitle"):
        err("itemsTitle 과 items(시트마다 한 줄, 15자 이상, 2줄 이상)를 적으세요")
    if item.get("reviewed") is not False:
        err('자동으로 올리는 자료는 "reviewed": false 여야 합니다')
    if item.get("pin"):
        err("pin 은 넣지 않습니다")
    for r in item.get("related", []):
        if r not in ids or r == i:
            err(f"related 에 없는 자료 id: {r}")
    if not (1 <= len(item.get("related", [])) <= 5):
        err("related 는 실제로 있는 자료 id 1~5개")
    if item.get("report") and not (ROOT / "content/reports" / f"{item['report']}.md").exists():
        err(f"report 에 없는 이슈리포트: {item['report']}")
    if item.get("tool"):
        href = item["tool"].get("href", "")
        if not re.fullmatch(r"/tools/[a-z-]+/", href) or not (ROOT / "app" / href.strip("/") / "page.tsx").exists():
            err(f"tool.href 에 없는 도구: {href}")

    g = guides.get(i)
    if not g:
        err(f"content/library-guide.json 에 {i} 설명이 없습니다 (링크만 있는 페이지 금지)")
        return item
    if len(g.get("when", [])) < 2:
        err("guide.when 2줄 이상 (언제 쓰나)")
    w = g.get("write", [])
    if len(w) < 4 or any(not (isinstance(x, list) and len(x) == 2 and all(x)) for x in w):
        err("guide.write 는 [칸 이름, 쓰는 법] 4쌍 이상")
    law = g.get("law", [])
    if len(law) < 3 or any(not (isinstance(x, list) and len(x) == 2 and re.search(r"제\d+조|별표", x[0])) for x in law):
        err("guide.law 는 [조문, 요구하는 내용] 3쌍 이상, 조문 칸에 제○조 또는 별표")
    if len(g.get("use", [])) < 2 or len(g.get("miss", [])) < 2:
        err("guide.use 와 guide.miss 는 각각 2줄 이상")
    if g.get("sample") and len(g["sample"].get("rows", [])) < 3:
        err("guide.sample.rows 는 3줄 이상")
    if sum(len(t) for t in texts(g)) < 700:
        err("guide 글 전체가 700자 이상이어야 합니다")
    for t in list(texts(item)) + list(texts(g)):
        for b in BAD_WORDS:
            if b in t:
                err(f"쓰지 않는 말 '{b}': {t[:40]}")
    return item


def check_xlsx(i):
    p = ROOT / "public/library" / f"{i}.xlsx"
    if not p.exists():
        err(f"{p.relative_to(ROOT)} 가 없습니다")
        return
    kb = p.stat().st_size / 1024
    if not (5 <= kb <= 300):
        err(f"파일 크기 {kb:.0f}KB (5~300KB)")
    wb = load_workbook(p)
    if wb.properties.creator != "그린헬멧기사":
        err("만든 이는 '그린헬멧기사' (formkit.save 로 저장)")
    if len(wb.worksheets) < 2:
        err("시트는 2장 이상 (양식 + 작성 예시나 작업 전 확인표)")
    filled, foot = 0, False
    for ws in wb.worksheets:
        ps = ws.page_setup
        if str(ps.paperSize) != "9":
            err(f"[{ws.title}] 용지가 A4 가 아닙니다 (setup(ws))")
        if not (ws.sheet_properties.pageSetUpPr and ws.sheet_properties.pageSetUpPr.fitToPage) or ps.fitToWidth != 1:
            err(f"[{ws.title}] 한 장 너비에 맞춤이 꺼져 있습니다 (setup(ws))")
        if ws.sheet_properties.tabColor is not None:
            err(f"[{ws.title}] 시트 탭에 색이 있습니다")
        bad = set()
        for row in ws.iter_rows():
            for c in row:
                if c.fill is not None and c.fill.fill_type:
                    bad.add("바탕색")
                if c.font is not None and rgb(c.font.color) not in BLACKS:
                    bad.add("글자색")
                b = c.border
                if b is not None and any(s is not None and s.style and rgb(s.color) not in BLACKS for s in (b.left, b.right, b.top, b.bottom)):
                    bad.add("테두리색")
                if c.value is None:
                    continue
                filled += 1
                v = str(c.value)
                if c.font is not None and c.font.name != "맑은 고딕":
                    bad.add("글꼴(맑은 고딕 아님)")
                if "서식 제공: 그린헬멧기사" in v:
                    foot = True
                for w in BAD_WORDS:
                    if w in v:
                        err(f"[{ws.title}] 쓰지 않는 말 '{w}'")
        for b in sorted(bad):
            err(f"[{ws.title}] {b} 이 있습니다 (양식에는 색을 넣지 않습니다)")
    if filled < 40:
        err(f"글이 들어간 칸이 {filled}개뿐입니다 (40개 이상)")
    if not foot:
        err("안내 글 끝에 FOOT(서식 제공: 그린헬멧기사 …)를 한 번 넣으세요")


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout


def check_git(i, lib, guides):
    allowed = {"content/library.json", "content/library-guide.json", f"public/library/{i}.xlsx", f"scripts/make_{i.replace('-', '_')}.py"}
    changed = set()
    for line in git("-c", "core.quotepath=false", "status", "--porcelain", "--untracked-files=all").splitlines():
        changed.add(line[3:].split(" -> ")[-1].strip().strip('"'))
    for f in sorted(changed - allowed):
        err(f"바꾸면 안 되는 파일이 바뀌었습니다: {f}")
    for f in sorted(allowed - changed):
        err(f"바뀌어야 할 파일이 그대로입니다: {f}")
    old_lib = json.loads(git("show", "HEAD:content/library.json") or "[]")
    old_guides = json.loads(git("show", "HEAD:content/library-guide.json") or "{}")
    if [x for x in lib if x["id"] != i] != old_lib:
        err("library.json 의 기존 자료가 바뀌었습니다 (새 자료 한 건만 넣습니다)")
    if {k: v for k, v in guides.items() if k != i} != old_guides:
        err("library-guide.json 의 기존 설명이 바뀌었습니다 (새 설명 한 건만 넣습니다)")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        print("python scripts/library_check.py <id> [--local]")
        sys.exit(1)
    i = args[0]
    lib = json.loads((ROOT / "content/library.json").read_text(encoding="utf-8"))
    guides = json.loads((ROOT / "content/library-guide.json").read_text(encoding="utf-8"))
    check_item(i, lib, guides)
    check_xlsx(i)
    if not (ROOT / "scripts" / f"make_{i.replace('-', '_')}.py").exists():
        err(f"scripts/make_{i.replace('-', '_')}.py 가 없습니다 (양식을 만든 스크립트를 남깁니다)")
    if "--local" not in sys.argv:
        check_git(i, lib, guides)
    if errs:
        print(f"고칠 것 {len(errs)}건")
        for e in errs:
            print(" -", e)
        sys.exit(1)
    print(f"이상 없음: {i}")


if __name__ == "__main__":
    main()
