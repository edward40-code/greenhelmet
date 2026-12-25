"""국가법령정보센터(law.go.kr) 현행 조문을 글자로 가져온다. 브라우저 없이 동작.

사용:
  python3 scripts/law_text.py 산업안전보건법 54 55
  python3 scripts/law_text.py "산업안전보건기준에 관한 규칙" 618 619의2
  python3 scripts/law_text.py 산업안전보건법 --list      # 조문 제목만
  python3 scripts/law_text.py 산업안전보건법 --future 55  # 시행 예정 개정본의 조문
조문 번호를 안 주면 법령 전체를 출력한다.
첫 줄에 법령명·시행일·원문 주소를 찍는다. 시행일이 오늘 이후인 개정은 따로 표시만 한다.
"""
from __future__ import annotations  # 파이썬 3.9(맥 기본)에서도 돌도록

import datetime as dt
import re
import sys
import urllib.parse
import urllib.request

UA = {"User-Agent": "Mozilla/5.0"}


def get(url: str, data: bytes | None = None) -> str:
    req = urllib.request.Request(url, data=data, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def text_of(html: str) -> str:
    html = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", html)
    html = re.sub(r"<br\s*/?>|</p>|</div>", "\n", html)
    t = re.sub(r"<[^>]+>", " ", html)
    for a, b in (("&nbsp;", " "), ("&lt;", "<"), ("&gt;", ">"), ("&amp;", "&"), ("&quot;", '"'), ("&#39;", "'")):
        t = t.replace(a, b)
    t = re.sub(r"[ \t]+", " ", t)
    return re.sub(r"\n\s*\n+", "\n", t).strip()


def law(name: str, future_ver: bool = False):
    page = get("https://www.law.go.kr/" + urllib.parse.quote("법령/" + name.replace(" ", "")))
    seq = re.search(r"lsiSeq\s*[:=]\s*'(\d+)", page)
    if not seq:
        sys.exit(f"법령을 찾지 못했습니다: {name}")
    today = dt.date.today().strftime("%Y%m%d")
    efs = sorted(set(re.findall(r"efYd\s*[:=]\s*'(\d{8})", page)))
    cur = [e for e in efs if e <= today]
    ef = cur[-1] if cur else (efs[0] if efs else "")
    future = [e for e in efs if e > today]
    if future_ver and future:
        ef = future[0]
    body = text_of(get(f"https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq={seq.group(1)}&efYd={ef}"))
    return seq.group(1), ef, future, body


ART = re.compile(r"(?m)^\s*(제\d+조(?:의\d+)?)\s*\(([^)]*)\)")


def articles(body: str):
    hits = list(ART.finditer(body))
    out = []
    for i, m in enumerate(hits):
        end = hits[i + 1].start() if i + 1 < len(hits) else len(body)
        out.append((m.group(1), m.group(2), body[m.start():end].strip()))
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    name, args = sys.argv[1], sys.argv[2:]
    fut = "--future" in args
    args = [a for a in args if a != "--future"]
    seq, ef, future, body = law(name, fut)
    print(f"# {name} | 시행 {ef} | https://www.law.go.kr/법령/{name.replace(' ', '')}")
    if fut and not future:
        print("# 시행 예정 개정 없음 (아래 본문은 현행)")
    elif future and not fut:
        print(f"# 시행 예정 개정 있음: {', '.join(future)} (아래 본문은 현행)")
    arts = articles(body)
    if not arts:
        print(body[:20000])
        return
    if args == ["--list"]:
        for no, title, _ in arts:
            print(f"{no}({title})")
        return
    if not args:
        for _, _, t in arts:
            print(t + "\n")
        return
    want = set()
    for a in args:
        m = re.fullmatch(r"제?(\d+)(?:조)?(?:의(\d+))?", a.strip())
        if m:
            want.add(f"제{m.group(1)}조" + (f"의{m.group(2)}" if m.group(2) else ""))
    found = False
    for no, _, t in arts:
        if no in want:
            print(t + "\n")
            found = True
    if not found:
        print("해당 조문 없음:", " ".join(sorted(want)))


if __name__ == "__main__":
    main()
