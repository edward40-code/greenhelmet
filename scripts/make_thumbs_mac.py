"""자료실 파일의 첫 장을 뽑는다 (맥 + Microsoft Office 필요). make_thumbs.ps1 의 맥용.

엑셀(.xlsx)은 첫 시트를 PDF로, 파워포인트(.pptx)는 첫 슬라이드를 PNG로 .thumbs 에 넣는다
(파워포인트는 PDF로 내보낸 뒤 첫 쪽을 그림으로 바꾼다).
다음에 make_thumbs.py 가 public/library/thumbs/{id}.png·.webp 로 바꾼다.

실행:
  ~/.venvs/greenhelmet/bin/python scripts/make_thumbs_mac.py              # 미리보기가 아직 없는 자료만
  ~/.venvs/greenhelmet/bin/python scripts/make_thumbs_mac.py loto ptw     # 고른 자료만 (id)
  ~/.venvs/greenhelmet/bin/python scripts/make_thumbs_mac.py --all        # 전부 다시

처음 실행하면 맥이 "엑셀·파워포인트를 제어하도록 허용" 창을 띄운다. 허용해야 돈다.
워드(.docx)는 윈도우 때와 같이 뺐다. 첫 쪽을 PDF로 저장해 .thumbs 에 직접 넣는다.
오피스가 .thumbs 폴더에 처음 저장할 때 "파일 접근 권한 부여" 창을 띄울 수 있다. [선택] → [접근 권한 부여]를
한 번 눌러 주면 그 뒤로는 묻지 않는다. 창을 그냥 두면 3분 뒤 멈춘다.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "public" / "library"
OUT = ROOT / ".thumbs"
DONE = LIB / "thumbs"


def osa(script: str) -> str:
    r = subprocess.run(["osascript", "-e", script], capture_output=True, text=True, timeout=240)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip() or "osascript 실패")
    return r.stdout.strip()


def running(app: str) -> bool:
    return subprocess.run(["pgrep", "-x", app], capture_output=True).returncode == 0


def excel(files):
    if not files:
        return
    was = running("Microsoft Excel")
    for f in files:
        tmp = OUT / (f.stem + ".pdf")
        tmp.unlink(missing_ok=True)
        osa(f'''with timeout of 180 seconds
tell application "Microsoft Excel"
  open workbook workbook file name "{f}" read only true
  activate object worksheet 1 of active workbook
  save workbook as active workbook filename "{tmp}" file format PDF file format
  close active workbook saving no
end tell
end timeout''')
        if not tmp.exists():
            raise RuntimeError(f"PDF가 만들어지지 않았습니다: {tmp}")
        print("pdf", f.stem)
    if not was:
        osa('tell application "Microsoft Excel" to quit saving no')


def powerpoint(files):
    if not files:
        return
    if running("Microsoft PowerPoint"):
        # 작업 중인 문서를 건드리지 않는다
        print("PowerPoint 실행 중: .pptx 미리보기는 건너뜀")
        return
    import fitz  # pymupdf

    for f in files:
        tmp = OUT / ("_" + f.stem + ".pdf")
        tmp.unlink(missing_ok=True)
        try:
            # 그림(PNG)으로 바로 내보내면 오류 없이 아무것도 안 생긴다. PDF는 된다.
            osa(f'''with timeout of 180 seconds
tell application "Microsoft PowerPoint"
  open POSIX file "{f}"
  save active presentation in ((POSIX file "{tmp}") as text) as save as PDF
  close active presentation saving no
end tell
end timeout''')
        except RuntimeError as e:
            # -9074: 파워포인트가 파일을 열지 못함. 대개 로그인·안내 창이 떠 있어서다.
            sys.exit(f"PowerPoint가 {f.name} 을 열지 못했습니다. PowerPoint를 직접 열어 떠 있는 창"
                     f"(로그인·안내)을 닫은 뒤 다시 실행하세요.\n  {e}")
        if not tmp.exists():
            raise RuntimeError(f"PDF가 만들어지지 않았습니다: {tmp}")
        # 첫 슬라이드만 가로 1280 그림으로
        with fitz.open(tmp) as doc:
            page = doc[0]
            z = 1280 / page.rect.width
            page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(OUT / (f.stem + ".png"))
        tmp.unlink()
        print("png", f.stem)
    osa('tell application "Microsoft PowerPoint" to quit saving no')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    every = "--all" in sys.argv
    OUT.mkdir(exist_ok=True)
    files = sorted(p for p in LIB.iterdir() if p.suffix in (".xlsx", ".pptx") and not p.name.startswith("~$"))
    if args:
        missing = [a for a in args if not any(p.stem == a for p in files)]
        if missing:
            sys.exit("자료실에 없는 id: " + ", ".join(missing))
        files = [p for p in files if p.stem in args]
    elif not every:
        files = [p for p in files if not (DONE / (p.stem + ".png")).exists()]
    if not files:
        print("새로 뽑을 자료가 없습니다")
        return
    excel([p for p in files if p.suffix == ".xlsx"])
    powerpoint([p for p in files if p.suffix == ".pptx"])
    print("done:", OUT, "→ 이어서 make_thumbs.py 를 돌립니다")
    print("주의: make_thumbs.py 는 .thumbs 에 든 것을 전부 다시 만든다. 옛 파일이 남아 있으면 옛 그림으로 되돌아간다.")


if __name__ == "__main__":
    main()
