"""화학물질의 분류 및 표시 등에 관한 규정 [별표 4] 분류표시 목록(xlsx) → content/ghs.json

받는 곳: law.go.kr 행정규칙 '화학물질의 분류 및 표시 등에 관한 규정' → 첨부파일 '[별표 4] 분류표시 목록.xlsx'
사용: python -X utf8 -I scripts/make_ghs.py <xlsx> "화학물질안전원고시 제2026-17호"
결과: {source, rows: {CAS: [국문명, "H코드 …", 성상]}}  성상은 물리적 위험성 항목 이름에서만 정한다 (d=고체, v=액체·가스, ""=모름)
"""
import json
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
RID = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def col(ref: str) -> int:
    n = 0
    for ch in re.match(r"[A-Z]+", ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1


def sheets(path: str):
    z = zipfile.ZipFile(path)
    ss = ["".join(t.text or "" for t in si.iter(M + "t")) for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall(M + "si")]
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    for sh in ET.fromstring(z.read("xl/workbook.xml")).find(M + "sheets"):
        tgt = rels[sh.get(RID)].lstrip("/")
        tgt = tgt if tgt.startswith("xl/") else "xl/" + tgt
        rows = []
        for r in ET.fromstring(z.read(tgt)).iter(M + "row"):
            vals = {}
            for c in r.findall(M + "c"):
                v = c.find(M + "v")
                x = ss[int(v.text)] if c.get("t") == "s" and v is not None else (v.text if v is not None else "")
                vals[col(c.get("r"))] = x or ""
            rows.append([vals.get(i, "") for i in range(max(vals) + 1)] if vals else [])
        yield sh.get("name"), rows


CAS = re.compile(r"\b(\d{2,7}-\d{2}-\d)\b")


def cas_ok(c: str) -> bool:
    a, b, d = c.split("-")
    s = (a + b)[::-1]
    return sum(int(x) * (i + 1) for i, x in enumerate(s)) % 10 == int(d)


def state(items: str) -> str:
    """물리적 위험성 항목 이름에서 성상: 고체 → 분진, 액체·가스·에어로졸 → 증기"""
    for m in re.finditer(r"고체|액체|가스|에어로졸", items):
        return "d" if m.group(0) == "고체" else "v"
    return ""


def main(path: str, notice: str):
    out: dict[str, list] = {}
    for name, rows in sheets(path):
        head = next((i for i, r in enumerate(rows[:6]) if any("CAS" in x for x in r)), None)
        if head is None:
            continue
        h = rows[head]
        ci = next(i for i, x in enumerate(h) if "CAS" in x)
        ni = 2 if ci == 4 else 1  # 가 목록은 국문명 칸이 따로, 나~마 목록은 '국문 [영문]'
        hi = next(i for i, x in enumerate(rows[head + 1]) if "유해" in x and "위험" in x)
        ii = next(i for i, x in enumerate(rows[head + 1]) if x.strip() == "항목")
        for r in rows[head + 2:]:
            if len(r) <= hi:
                continue
            ko = re.sub(r"\s*\[.*$", "", r[ni].replace("\n", " ")).strip()
            hs = re.findall(r"H\d{3}", r[hi])
            for c in CAS.findall(r[ci]):
                if not cas_ok(c) or not hs:
                    continue
                cur = out.setdefault(c, [ko, [], ""])
                cur[1] += [x for x in hs if x not in cur[1]]
                cur[2] = cur[2] or state(r[ii])
    rows = {c: [v[0], " ".join(v[1]), v[2]] for c, v in sorted(out.items())}
    src = f"화학물질의 분류 및 표시 등에 관한 규정({notice}) [별표 4] 분류표시 목록"
    with open("content/ghs.json", "w", encoding="utf-8") as f:
        json.dump({"source": src, "rows": rows}, f, ensure_ascii=False, separators=(",", ":"))
    print(len(rows), "종")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
