# 소식 요약을 content/news-notes.json 에 합친다 (예약작업용)
# 실행: python scripts/news_add.py <요약 JSON 파일>
#   입력 형식(UTF-8): {"moel-...": {"summary": "2~3문장 소개", "points": ["주요 내용 1", "주요 내용 2", ...]}, ...}
#   summary: 원문·첨부파일을 읽고 무엇에 관한 글인지, 누가 무엇을 해야 하는지 사실만 쓴다 (40자 이상)
#   points: 숫자·대상·기한 등 핵심 3~6개 (선택)
#   같은 글이 두 번 수집됐거나 EHS와 관계없는 글이면 {"hide": true, "hideWhy": "이유"} 만 넣는다
import json, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
notes_path = ROOT / "content/news-notes.json"
feed_ids = {x["id"] for x in json.loads((ROOT / "content/feeds/moel.json").read_text(encoding="utf-8"))}
notes = json.loads(notes_path.read_text(encoding="utf-8")) if notes_path.exists() else {}
new = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
today = (datetime.now(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")
added = 0
for k, v in new.items():
    if k not in feed_ids:
        print("건너뜀(피드에 없는 id):", k)
        continue
    why = str(v.get("hideWhy", "")).strip()
    if v.get("hide") is True:
        if not why:
            print("건너뜀(숨김 이유 없음):", k)
            continue
        notes[k] = {"hide": True, "hideWhy": why, "checked": today}
        added += 1
        continue
    summary = " ".join(str(v.get("summary", "")).split())
    if len(summary) < 40:
        print("건너뜀(요약이 너무 짧음):", k)
        continue
    entry = {"summary": summary}
    points = [" ".join(str(t).split()) for t in v.get("points", []) if str(t).strip()][:8]
    if points:
        entry["points"] = points
    entry["checked"] = today
    notes[k] = entry
    added += 1
notes_path.write_text(json.dumps(notes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"추가 {added}건, 전체 {len(notes)}건")
