# 자료실에 새 양식 한 건을 올린다 (예약작업용)
# 실행: python scripts/library_add.py <JSON 파일>
#   입력 형식(UTF-8): {"item": {...}, "guide": {...}}
#   item  : id, title, category("서식·양식" 또는 "법정 점검표"), field, desc, basis, itemsTitle, items 는 꼭 넣는다.
#           seoTitle, report(이슈리포트 파일명), tool({"href","label"}), related(자료 id 목록)는 있을 때만.
#   guide : when[], write[[칸 이름, 쓰는 법]], law[[조문, 요구하는 내용]], use[], miss[] 는 꼭 넣는다.
#           sample({"title", "rows": [[이름, 값]]}), labels({"write","law"})는 있을 때만.
#   파일 이름·형식·출처·날짜·검수 표시는 이 스크립트가 정한다(파일은 public/library/<id>.xlsx).
#   content/library.json, content/library-guide.json 맨 앞에 넣는다. 그다음 library_check.py <id> 로 점검한다.
import json, re, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
LIB_JSON = ROOT / "content/library.json"
GUIDE_JSON = ROOT / "content/library-guide.json"
CATEGORIES = {"서식·양식", "법정 점검표"}
FIELDS = {"safety", "health", "env", "chem", "fire", "const", "common"}
ITEM_KEYS = ["id", "title", "seoTitle", "category", "field", "format", "type", "file", "source", "updated",
             "desc", "basis", "itemsTitle", "items", "report", "tool", "related", "reviewed"]
GUIDE_KEYS = ["when", "write", "sample", "law", "use", "miss", "labels"]
SOURCE = "그린헬멧기사 (법령 원문 기반)"


def stop(msg):
    print("올리지 않음:", msg)
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        stop("python scripts/library_add.py <JSON 파일>")
    new = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    item, guide = new.get("item"), new.get("guide")
    if not isinstance(item, dict) or not isinstance(guide, dict):
        stop('입력은 {"item": {...}, "guide": {...}} 꼴이어야 합니다')

    lib = json.loads(LIB_JSON.read_text(encoding="utf-8"))
    guides = json.loads(GUIDE_JSON.read_text(encoding="utf-8"))
    i = str(item.get("id", ""))
    if not re.fullmatch(r"[a-z][a-z0-9]*(-[a-z0-9]+){1,6}", i) or len(i) > 48:
        stop("id 는 영문 소문자·숫자·하이픈으로, 두 낱말 이상 (예: work-plan-excavation)")
    if any(x["id"] == i for x in lib) or i in guides:
        stop(f"이미 있는 id: {i}")
    if any(x["title"] == item.get("title") for x in lib):
        stop("같은 제목의 자료가 이미 있습니다")
    if item.get("category") not in CATEGORIES:
        stop(f"category 는 {sorted(CATEGORIES)} 중 하나")
    if item.get("field") not in FIELDS:
        stop(f"field 는 {sorted(FIELDS)} 중 하나")
    extra = [k for k in item if k not in ITEM_KEYS]
    if extra:
        stop(f"item 에 쓸 수 없는 칸: {extra}")
    extra = [k for k in guide if k not in GUIDE_KEYS]
    if extra:
        stop(f"guide 에 쓸 수 없는 칸: {extra}")
    if not (ROOT / "public/library" / f"{i}.xlsx").exists():
        stop(f"public/library/{i}.xlsx 가 없습니다. 양식 파일을 먼저 만드세요")

    today = (datetime.now(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")
    item = dict(item, format="XLSX", type="file", file=f"{i}.xlsx", source=SOURCE, updated=today, reviewed=False)
    item = {k: item[k] for k in ITEM_KEYS if k in item and item[k] not in (None, "", [])}
    item["reviewed"] = False
    guide = {k: guide[k] for k in GUIDE_KEYS if k in guide and guide[k]}

    LIB_JSON.write_text(json.dumps([item] + lib, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    GUIDE_JSON.write_text(json.dumps({i: guide, **guides}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"올림: {i} ({item['title']}) · 자료 {len(lib) + 1}건")


if __name__ == "__main__":
    main()
