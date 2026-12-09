# 고용노동부 게시글 본문과 첨부파일(HWPX·PDF) 글자를 뽑아 출력한다 (소식 요약 예약작업용)
# 실행: python scripts/news_fetch.py <소식 id>   예) python scripts/news_fetch.py moel-20261200235
#   PDF는 pypdf가 있으면 읽는다(없으면 pip install pypdf). 스캔 이미지 PDF는 글자가 안 나오며 쪽수만 알려 준다.
import html, io, json, re, sys, time, urllib.request, zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
feed = {x["id"]: x for x in json.loads((ROOT / "content/feeds/moel.json").read_text(encoding="utf-8"))}
item = feed.get(sys.argv[1])
if not item:
    sys.exit(f"피드에 없는 id: {sys.argv[1]}")
LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else 12000

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=60).read()

def clean(t):
    t = re.sub(r"\d?Clickhere:set:\d+:Direction:wstring:\d+:[^ ]* HelpState:wstring:0: \S+", "", t)
    t = re.sub(r"[ \t]+", " ", t)
    return re.sub(r"\n\s*\n+", "\n", t).strip()

page = get(item["url"]).decode("utf-8", "ignore")
body = re.sub(r"<script.*?</script>|<style.*?</style>|<!--.*?-->", "", page, flags=re.S)
body = html.unescape(re.sub(r"<[^>]+>", "\n", body))
body = clean(body)
i, j = body.find("\n제목\n"), body.find("이전글")
print("## 제목:", item["title"])
print("## 게시글 본문\n" + (body[i:j] if i >= 0 else body[:3000]))

links = []
for m in re.findall(r'href="(/common/downloadFile\.do\?[^"]+)"', page):
    u = html.unescape(m)
    if u not in links:
        links.append(u)
for u in links:
    ext = (re.search(r"file_ext=(\w+)", u) or [None, ""])[1].lower()
    time.sleep(1)
    try:
        data = get("https://www.moel.go.kr" + u)
    except Exception as e:
        print(f"\n## 첨부 ({ext}) 받기 실패: {e}")
        continue
    text = ""
    if ext == "hwpx":
        z = zipfile.ZipFile(io.BytesIO(data))
        for n in sorted(x for x in z.namelist() if re.match(r"Contents/section\d+\.xml", x)):
            x = z.read(n).decode("utf-8", "ignore")
            text += re.sub(r"<[^>]+>", "", re.sub(r"</hp:p>", "\n", x))
    elif ext == "pdf":
        try:
            import pypdf
            r = pypdf.PdfReader(io.BytesIO(data))
            text = "\n".join((p.extract_text() or "") for p in r.pages)
            if len(text.strip()) < 100:
                text = f"(스캔 이미지 PDF {len(r.pages)}쪽: 글자를 뽑을 수 없음)"
        except ImportError:
            text = "(pypdf 없음: pip install pypdf)"
    else:
        text = f"(읽지 않는 형식: {ext})"
    print(f"\n## 첨부 ({ext}, {len(data)//1024}KB)\n" + clean(text)[:LIMIT])
