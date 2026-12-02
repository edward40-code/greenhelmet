"""이슈리포트 파일 점검. 문제가 있으면 목록을 찍고 종료 코드 1.

사용: python3 scripts/report_check.py content/reports/2026-12-03-xxx.md [...]
인자가 없으면 content/reports 의 모든 글을 점검한다(길이·함께 받을 자료 검사는 빼고).
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPORTS = ROOT / "content" / "reports"
FIELDS = {"safety", "health", "env", "chem", "fire", "const", "common"}
REQUIRED = ["title", "date", "field", "summary", "sources", "reviewed"]
BANNED = ["콕 집어"]


def meta_of(path: pathlib.Path):
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    m = re.match(r"^---\n([\s\S]*?)\n---\n([\s\S]*)$", raw)
    if not m:
        return None, raw
    meta = {}
    for line in m.group(1).split("\n"):
        i = line.find(":")
        if i > 0:
            meta[line[:i].strip()] = line[i + 1 :].strip()
    return meta, m.group(2)


def main():
    strict = len(sys.argv) > 1  # 새 글만 넘겼을 때는 길이·함께 받을 자료까지 본다
    files = [pathlib.Path(a) for a in sys.argv[1:]] or sorted(p for p in REPORTS.glob("*.md") if not p.name.startswith("_"))
    library = {x["id"] for x in json.loads((ROOT / "content" / "library.json").read_text(encoding="utf-8"))}
    catalog = json.loads((ROOT / "content" / "catalog.json").read_text(encoding="utf-8"))
    tools = {t["href"].strip("/").split("/")[-1] for g in catalog.get("toolGroups", []) for t in g.get("tools", []) if t.get("open")}
    reports = {p.stem for p in REPORTS.glob("*.md") if not p.name.startswith("_")}
    titles = {}
    for p in REPORTS.glob("*.md"):
        if not p.name.startswith("_"):
            m, _ = meta_of(p)
            if m and m.get("title"):
                titles.setdefault(m["title"], []).append(p.name)

    bad = []
    for f in files:
        f = f if f.is_absolute() else (pathlib.Path.cwd() / f)
        name = f.name
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.md", name):
            bad.append(f"{name}: 파일 이름은 YYYY-MM-DD-영문-소문자-하이픈.md")
        meta, body = meta_of(f)
        if meta is None:
            bad.append(f"{name}: 맨 위 --- 머리말이 없음")
            continue
        for k in REQUIRED:
            if not meta.get(k):
                bad.append(f"{name}: 머리말 {k} 없음")
        if meta.get("date") and (not re.fullmatch(r"\d{4}-\d{2}-\d{2}", meta["date"]) or not name.startswith(meta["date"])):
            bad.append(f"{name}: date 형식이 틀리거나 파일 이름 날짜와 다름")
        if meta.get("field") and meta["field"] not in FIELDS:
            bad.append(f"{name}: field 는 {sorted(FIELDS)} 중 하나")
        if meta.get("reviewed") not in ("true", "false"):
            bad.append(f"{name}: reviewed 는 true/false")
        rel = meta.get("related", "")
        if rel and rel != "없음":
            for r in [x.strip() for x in rel.split("|")]:
                if r and r not in library:
                    bad.append(f"{name}: related 의 '{r}' 는 자료실에 없음")
        if strict and not rel and not re.search(r"\]\(/library/", body):
            bad.append(f"{name}: related 도 본문 /library/ 링크도 없음 (엉뚱한 자료가 붙음)")
        if len(titles.get(meta.get("title", ""), [])) > 1:
            bad.append(f"{name}: 같은 제목 글이 이미 있음 {titles[meta['title']]}")
        for kind, slug in re.findall(r"\]\(/(library|reports|tools)/([a-z0-9-]+)/?(?:#[^)]*)?\)", body):
            ok = {"library": library, "reports": reports, "tools": tools}[kind]
            if slug not in ok:
                bad.append(f"{name}: 링크 /{kind}/{slug}/ 가 사이트에 없음")
        for link in re.findall(r"\]\((/[^)]*)\)", body):
            if not re.match(r"/(library|reports|tools|news|accidents|inventory|market|cert|about)(/|$)", link):
                bad.append(f"{name}: 알 수 없는 사이트 안 링크 {link}")
        text = "\n".join(meta.values()) + body
        for w in BANNED:
            if w in text:
                bad.append(f"{name}: 쓰면 안 되는 말 '{w}'")
        if strict and len(body.strip()) < 1500:
            bad.append(f"{name}: 본문이 너무 짧음 ({len(body.strip())}자)")

    if bad:
        print("\n".join(bad))
        sys.exit(1)
    print(f"이상 없음: {len(files)}편")


if __name__ == "__main__":
    main()
