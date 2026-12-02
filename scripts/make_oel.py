"""화학물질 노출기준 표(content/oel.json)를 만든다.

원문: 화학물질 및 물리적 인자의 노출기준 (고용노동부고시) [별표 1] 화학물질의 노출기준
      국가법령정보센터 행정규칙 > 별표 HWP 파일
사용: python -I scripts/make_oel.py 별표1.hwp "고용노동부고시 제2020-48호"
HWP 표 셀의 행·열 주소를 그대로 읽어 칸이 밀리지 않게 한다.
"""
import collections, json, pathlib, re, struct, sys, zlib
import olefile

src, notice = sys.argv[1], sys.argv[2]
ole = olefile.OleFileIO(src)
comp = bool(struct.unpack("<I", ole.openstream("FileHeader").read()[36:40])[0] & 1)


def text_of(b):
    s, j = [], 0
    while j + 1 < len(b):
        c = struct.unpack("<H", b[j:j + 2])[0]
        if c in (1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23):
            j += 16
            continue
        if c >= 32:
            s.append(chr(c))
        j += 2
    return "".join(s)


cells, cur, i = [], None, 0
while ole.exists(f"BodyText/Section{i}"):
    d = ole.openstream(f"BodyText/Section{i}").read()
    if comp:
        d = zlib.decompress(d, -15)
    p = 0
    while p + 4 <= len(d):
        h = struct.unpack("<I", d[p:p + 4])[0]
        p += 4
        tag, size = h & 0x3FF, (h >> 20) & 0xFFF
        if size == 0xFFF:
            size = struct.unpack("<I", d[p:p + 4])[0]
            p += 4
        b = d[p:p + size]
        p += size
        if tag == 72 and len(b) >= 16:  # 표 셀
            col, row, cs, _ = struct.unpack("<HHHH", b[8:16])
            cur = {"r": row, "c": col, "cs": cs, "x": []}
            cells.append(cur)
        elif tag == 67 and cur is not None:
            cur["x"].append(text_of(b).strip())
    i += 1

R = collections.defaultdict(dict)
for c in cells:
    if c["r"] >= 4:
        R[c["r"]][c["c"]] = c
rows = []
for r in sorted(R):
    row = R[r]
    g = lambda k: " ".join(x for x in row[k]["x"] if x).strip() if k in row else ""
    if not g(0).isdigit():
        continue
    rec = {"no": int(g(0)), "ko": g(1), "en": g(2)}
    if row.get(4, {}).get("cs", 1) > 1:
        ref = g(4)
        rec["ref"] = re.sub(r"\s*참조$", "", ref) if ref.endswith("참조") else ""
    else:
        note = g(8)
        rec.update({"tp": g(4), "tm": g(5), "sp": g(6), "sm": g(7), "note": note})
        rec["cas"] = re.findall(r"\b\d{2,7}-\d{2}-\d\b", note)
        rec["cmr"] = [a + " " + b for a, b in re.findall(r"(발암성|생식세포 변이원성|생식독성)\s*(1A|1B|2)", note)]
    rows.append(rec)

nos = [x["no"] for x in rows]
assert nos == list(range(1, len(nos) + 1)), "일련번호가 비거나 겹침"
out = pathlib.Path(__file__).resolve().parent.parent / "content" / "oel.json"
json.dump({"source": f"화학물질 및 물리적 인자의 노출기준 ({notice}) [별표 1]", "rows": rows}, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(rows), "rows ->", out)
