// 그림 중심 안전행동 카드 8종 (A5, 앞면 행동 · 뒷면 이유와 근거) → public/library/safety-action-cards.pptx
// 근거 조문은 content/risk-templates.json 과 같은 조문 (국가법령정보센터 현행본, 2026-12-02 scripts/law_text.py 로 다시 확인)
// 실행: pptxgenjs·react-icons·react·react-dom 을 아무 폴더에 설치한 뒤
//       NODE_PATH=<그 폴더>/node_modules node scripts/make_cards.cjs
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
// react-icons 와 같은 곳의 react 를 써야 버전이 맞는다
const ICONS = require.resolve("react-icons/fa6");
const React = require(require.resolve("react", { paths: [ICONS] }));
const { renderToStaticMarkup } = require(require.resolve("react-dom/server", { paths: [ICONS] }));
const sharp = require(path.join(__dirname, "..", "node_modules", "sharp"));
const fa = require("react-icons/fa6");
const md = require("react-icons/md");
const gi = require("react-icons/gi");

const OUT = path.join(__dirname, "..", "public", "library", "safety-action-cards.pptx");
const FONT = "맑은 고딕";
const W = 5.83, H = 8.27; // A5 세로
const INK = "1F2937", MUTED = "6B7280", LINE = "D1D5DB", BAD = "B91C1C", BAD_SOFT = "FDECEC", OK = "15803D", OK_SOFT = "E9F7EE";

const CARDS = [
  {
    no: "01", ko: "추락", en: "FALL", color: "1D4ED8", soft: "EAF0FD", icon: gi.GiFalling,
    acts: [
      [fa.FaLink, "안전대 걸기", "Hook your harness"],
      [md.MdFence, "안전난간 확인", "Check guardrails"],
      [fa.FaTriangleExclamation, "개구부 덮개", "Cover openings"],
      [fa.FaHelmetSafety, "안전모 착용", "Wear a helmet"],
    ],
    bad: ["안전대 없이 높은 곳에서 작업", "개구부 덮개를 치운 채 둠", "슬레이트·채광창 지붕을 밟음"],
    good: [
      ["작업발판 끝·개구부에 안전난간·울타리·덮개, 덮개는 고정하고 표시", "안전보건규칙 제43조①"],
      ["높이 2m 이상은 안전대 부착설비, 작업 전 안전대 점검", "안전보건규칙 제44조①②"],
      ["약한 지붕에는 폭 30cm 이상 발판, 채광창에 덮개", "안전보건규칙 제45조①"],
      ["작업 반경 아래 출입금지, 안전모 착용", "안전보건규칙 제14조②, 제32조①"],
    ],
  },
  {
    no: "02", ko: "끼임", en: "CAUGHT-IN", color: "5B21B6", soft: "F1ECFB", icon: fa.FaGears,
    acts: [
      [fa.FaPowerOff, "운전 정지", "Stop the machine"],
      [fa.FaLock, "잠금·표지", "Lock and tag"],
      [fa.FaShieldHalved, "덮개 유지", "Keep guards on"],
      [fa.FaCircleStop, "비상정지 위치", "Know the E-stop"],
    ],
    bad: ["돌아가는 기계에 손을 넣어 청소·걸림 제거", "덮개·방호장치를 떼고 작업", "운전 중인 컨베이어를 넘어 다님"],
    good: [
      ["정비·청소·수리는 운전을 정지하고", "안전보건규칙 제92조①"],
      ["기동장치에 잠금장치, 열쇠 별도 관리 또는 표지판", "안전보건규칙 제92조②"],
      ["방호장치 해체·사용정지 금지, 수리 후 바로 복구", "안전보건규칙 제93조"],
      ["컨베이어 비상정지장치, 넘어 다니는 곳에 건널다리", "안전보건규칙 제192조, 제195조①"],
    ],
  },
  {
    no: "03", ko: "지게차", en: "FORKLIFT", color: "A16207", soft: "FDF6E3", icon: gi.GiForklift,
    acts: [
      [fa.FaBan, "가까이 가지 않기", "Keep clear"],
      [fa.FaHand, "유도자 신호", "Follow the signal"],
      [md.MdAirlineSeatReclineNormal, "안전띠 착용", "Wear a seat belt"],
      [fa.FaBell, "경광등·경보", "Beacon and alarm"],
    ],
    bad: ["지게차 옆·뒤로 걸어 지나감", "안전띠 없이 운전", "앞이 안 보이게 쌓고 운전"],
    good: [
      ["부딪힐 위험이 있는 곳은 출입 금지, 들어가면 유도자 배치", "안전보건규칙 제172조①"],
      ["후진경보기·경광등 또는 후방감지기", "안전보건규칙 제179조②"],
      ["헤드가드·백레스트를 갖춘 지게차", "안전보건규칙 제180조, 제181조"],
      ["좌석 안전띠 착용", "안전보건규칙 제183조"],
    ],
  },
  {
    no: "04", ko: "인양", en: "LIFTING", color: "0E7490", soft: "E6F4F7", icon: gi.GiCrane,
    acts: [
      [fa.FaBan, "아래 들어가지 않기", "Stay out from under"],
      [fa.FaHand, "신호 하나로", "One signal"],
      [gi.GiHook, "훅 해지장치", "Use the hook latch"],
      [fa.FaWeightHanging, "정격하중 확인", "Check rated load"],
    ],
    bad: ["매단 짐 아래로 지나감", "여러 사람이 제각각 신호", "끊어진 와이어로프를 그대로 사용"],
    good: [
      ["출입을 통제해 매단 짐이 사람 머리 위로 지나지 않게", "안전보건규칙 제146조①"],
      ["신호방법을 정해 신호, 운전자는 신호에 따름", "안전보건규칙 제40조①"],
      ["해지장치를 사용해 운반", "안전보건규칙 제137조"],
      ["정격하중 확인, 불량 와이어로프 사용 금지", "안전보건규칙 제133조, 제166조"],
    ],
  },
  {
    no: "05", ko: "감전", en: "ELECTRIC SHOCK", color: "B45309", soft: "FFF4E5", icon: fa.FaBolt,
    acts: [
      [fa.FaPowerOff, "전원 차단", "Power off"],
      [fa.FaCircleCheck, "검전 확인", "Test before touch"],
      [fa.FaLock, "잠금·꼬리표", "Lock and tag"],
      [md.MdElectricalServices, "누전차단기", "Use an ELCB"],
    ],
    bad: ["전원이 살아 있는 채로 작업", "다른 사람이 차단기를 다시 올림", "누전차단기 없이 휴대용 공구 사용"],
    good: [
      ["작업 전 전로 차단, 검전기로 충전 여부 확인", "안전보건규칙 제319조①②"],
      ["차단장치에 잠금장치·꼬리표, 설치한 사람이 직접 철거", "안전보건규칙 제319조②③"],
      ["이동형·휴대형 전기기계에 감전방지용 누전차단기", "안전보건규칙 제304조①"],
      ["충전부 방호, 분전반 문 고정", "안전보건규칙 제301조①③"],
    ],
  },
  {
    no: "06", ko: "질식", en: "CONFINED SPACE", color: "0F766E", soft: "E6F6F4", icon: gi.GiGasMask,
    acts: [
      [md.MdSensors, "가스 측정", "Measure the air"],
      [fa.FaFan, "환기", "Ventilate"],
      [fa.FaEye, "밖에 감시인", "Attendant outside"],
      [fa.FaMaskVentilator, "장비 없이 구조 금지", "No rescue without gear"],
    ],
    bad: ["측정하지 않고 들어감", "쓰러진 동료를 구하러 맨몸으로 들어감", "혼자 들어가 연락이 끊김"],
    good: [
      ["작업 시작(다시 시작 포함) 전 산소·유해가스 농도 측정", "안전보건규칙 제619조의2①"],
      ["작업 전과 작업 중 환기", "안전보건규칙 제620조①"],
      ["외부 감시인 배치, 연락 설비, 이상 시 소방관서 신고", "안전보건규칙 제623조"],
      ["공기호흡기·송기마스크, 사다리, 섬유로프 비치", "안전보건규칙 제625조"],
    ],
  },
  {
    no: "07", ko: "화학물질", en: "CHEMICALS", color: "15803D", soft: "E9F7EE", icon: fa.FaFlask,
    acts: [
      [fa.FaFileLines, "MSDS 확인", "Read the MSDS"],
      [fa.FaGlasses, "보안경·장갑", "Goggles and gloves"],
      [fa.FaFan, "국소배기", "Local exhaust"],
      [fa.FaShower, "세척시설 위치", "Know the eyewash"],
    ],
    bad: ["경고표지 없는 용기에 덜어 씀", "맨손·맨눈으로 취급", "환기 안 되는 곳에서 용제 사용"],
    good: [
      ["MSDS 게시·비치, 용기에 경고표지", "산업안전보건법 제114조, 제115조"],
      ["발산원 밀폐설비 또는 국소배기장치", "안전보건규칙 제422조"],
      ["불침투성 보호복·장갑·장화, 튀는 작업은 보안경", "안전보건규칙 제451조①②"],
      ["눈·피부를 바로 씻을 세척시설", "안전보건규칙 제451조③"],
    ],
  },
  {
    no: "08", ko: "화재", en: "HOT WORK FIRE", color: "B91C1C", soft: "FDECEC", icon: fa.FaFire,
    acts: [
      [fa.FaBroom, "가연물 치우기", "Remove combustibles"],
      [fa.FaShieldHalved, "불티 막기", "Block the sparks"],
      [fa.FaFireExtinguisher, "소화기 비치", "Extinguisher ready"],
      [fa.FaEye, "화재감시자", "Fire watch"],
    ],
    bad: ["가연물 옆에서 용접·절단", "기름이 남은 드럼·배관을 바로 절단", "환기한다고 산소를 뿌림"],
    good: [
      ["가연물은 화재 위험이 없는 곳으로 옮겨 보관", "안전보건규칙 제236조②"],
      ["불티 비산방지, 소화기구 비치", "안전보건규칙 제241조②"],
      ["해당 장소는 화재감시자 배치", "안전보건규칙 제241조의2①"],
      ["드럼·배관 내부 유류 제거 후 작업, 환기에 산소 사용 금지", "안전보건규칙 제240조, 제241조①"],
    ],
  },
];

async function png(Icon, color) {
  const svg = renderToStaticMarkup(React.createElement(Icon, { size: 512, color: "#" + color }));
  const buf = await sharp(Buffer.from(svg)).resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

async function main() {
  const pres = new pptxgen();
  pres.defineLayout({ name: "A5P", width: W, height: H });
  pres.layout = "A5P";
  pres.author = "그린헬멧기사";
  pres.company = "그린헬멧기사";
  pres.title = "그림 중심 안전행동 카드 8종";
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  const T = (s, text, o) => s.addText(text, { fontFace: FONT, margin: 0, isTextBox: true, color: INK, ...o });

  for (const c of CARDS) {
    // 앞면
    const f = pres.addSlide();
    f.background = { color: "FFFFFF" };
    f.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.16, fill: { color: c.color }, line: { color: c.color } });
    T(f, c.no, { x: 0.4, y: 0.4, w: 1.2, h: 0.4, fontSize: 16, bold: true, color: c.color });
    T(f, c.en, { x: W - 3.4, y: 0.4, w: 3.0, h: 0.4, fontSize: 12, bold: true, color: MUTED, align: "right" });
    f.addShape(pres.ShapeType.ellipse, { x: (W - 2.3) / 2, y: 0.85, w: 2.3, h: 2.3, fill: { color: c.soft }, line: { color: c.soft } });
    f.addImage({ data: await png(c.icon, c.color), x: (W - 1.5) / 2, y: 1.25, w: 1.5, h: 1.5, altText: c.ko });
    T(f, c.ko, { x: 0.4, y: 3.25, w: W - 0.8, h: 0.6, fontSize: 32, bold: true, align: "center" });
    const tw = (W - 0.8 - 0.2) / 2, th = 1.75;
    for (let i = 0; i < c.acts.length; i++) {
      const [ic, ko, en] = c.acts[i];
      const x = 0.4 + (i % 2) * (tw + 0.2), y = 4.1 + Math.floor(i / 2) * (th + 0.18);
      f.addShape(pres.ShapeType.roundRect, { x, y, w: tw, h: th, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { color: LINE, width: 1 } });
      f.addImage({ data: await png(ic, c.color), x: x + (tw - 0.75) / 2, y: y + 0.2, w: 0.75, h: 0.75, altText: ko });
      T(f, ko, { x: x + 0.08, y: y + 1.02, w: tw - 0.16, h: 0.36, fontSize: 14, bold: true, align: "center" });
      T(f, en, { x: x + 0.08, y: y + 1.36, w: tw - 0.16, h: 0.28, fontSize: 9, color: MUTED, align: "center" });
    }
    T(f, "그린헬멧기사 greenhelmet.co.kr", { x: 0.4, y: H - 0.42, w: W - 0.8, h: 0.25, fontSize: 8, color: MUTED, align: "center" });

    // 뒷면
    const b = pres.addSlide();
    b.background = { color: "FFFFFF" };
    b.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.16, fill: { color: c.color }, line: { color: c.color } });
    T(b, `${c.no}  ${c.ko}`, { x: 0.4, y: 0.4, w: 3.5, h: 0.45, fontSize: 20, bold: true });
    T(b, c.en, { x: W - 3.4, y: 0.45, w: 3.0, h: 0.4, fontSize: 12, bold: true, color: MUTED, align: "right" });

    let y = 1.1;
    b.addShape(pres.ShapeType.roundRect, { x: 0.4, y, w: W - 0.8, h: 0.42 + c.bad.length * 0.42, rectRadius: 0.06, fill: { color: BAD_SOFT }, line: { color: BAD_SOFT } });
    b.addImage({ data: await png(fa.FaCircleXmark, BAD), x: 0.55, y: y + 0.1, w: 0.28, h: 0.28, altText: "위험한 행동" });
    T(b, "이러면 다칩니다", { x: 0.92, y: y + 0.08, w: 3.5, h: 0.32, fontSize: 13, bold: true, color: BAD });
    c.bad.forEach((t, i) => T(b, t, { x: 0.92, y: y + 0.46 + i * 0.42, w: W - 1.5, h: 0.36, fontSize: 12 }));
    y += 0.42 + c.bad.length * 0.42 + 0.25;

    const gh = 0.42 + c.good.length * 0.78;
    b.addShape(pres.ShapeType.roundRect, { x: 0.4, y, w: W - 0.8, h: gh, rectRadius: 0.06, fill: { color: OK_SOFT }, line: { color: OK_SOFT } });
    b.addImage({ data: await png(fa.FaCircleCheck, OK), x: 0.55, y: y + 0.1, w: 0.28, h: 0.28, altText: "안전한 행동" });
    T(b, "이렇게 합니다", { x: 0.92, y: y + 0.08, w: 3.5, h: 0.32, fontSize: 13, bold: true, color: OK });
    c.good.forEach(([t, law], i) => {
      // 행동과 근거를 한 상자에 넣어 근거가 바로 아래 붙게 한다
      T(b, [
        { text: t, options: { fontSize: 12, breakLine: true } },
        { text: law, options: { fontSize: 9, color: MUTED, paraSpaceBefore: 2 } },
      ], { x: 0.92, y: y + 0.44 + i * 0.78, w: W - 1.5, h: 0.72, valign: "top" });
    });

    T(b, "근거: 산업안전보건기준에 관한 규칙·산업안전보건법 (국가법령정보센터 현행 조문, 2026년 12월 확인)", { x: 0.4, y: H - 0.72, w: W - 0.8, h: 0.3, fontSize: 8, color: MUTED });
    T(b, "그린헬멧기사 greenhelmet.co.kr", { x: 0.4, y: H - 0.42, w: W - 0.8, h: 0.25, fontSize: 8, color: MUTED, align: "center" });
  }

  await pres.writeFile({ fileName: OUT });
  const zip = await JSZip.loadAsync(fs.readFileSync(OUT));
  for (const k of Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k))) {
    zip.file(k, (await zip.file(k).async("string")).replace(/lang="en-US"/g, 'lang="ko-KR"'));
  }
  fs.writeFileSync(OUT, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
