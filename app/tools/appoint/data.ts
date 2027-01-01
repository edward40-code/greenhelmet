/** 선임 판정 규칙 표
 *  원문: 산업안전보건법 시행령 (2027. 1. 1. 시행본, 2027. 1. 8. 시행 예정본과 별표 동일)
 *        별표 1·2·3·5·9, 제16조·제19조·제20조·제23조·제24조·제29조, 법 제16조·제19조·제22조
 *  국가법령정보센터 2027-01-01 확인. 판정은 이 파일의 표로만 한다 (화면 코드에 기준값을 쓰지 않는다).
 *  지시서 10장 검증 필요 목록(별표 5, 선임 인원 기준)에 있으므로 운영자 확인 전까지 VERIFIED = false */
export const VERIFIED = false;
export const CHECKED = "2027.1.1";

type Band = { min: number; max?: number; n: number; must?: string };
type Rule = { ref: string; bands: Band[] };

/** 별표 2 안전보건관리책임자, 별표 9 산업안전보건위원회: 상시근로자 수 기준 */
export const CHIEF: Record<string, { min: number; ref: string }> = {
  c50: { min: 50, ref: "제1호~제22호" },
  c300: { min: 300, ref: "제23호~제32호" },
  c100: { min: 100, ref: "제34호 (그 밖의 사업)" },
};
export const COMMITTEE: Record<string, { min: number; ref: string }> = {
  k50: { min: 50, ref: "제1호~제9호" },
  k300: { min: 300, ref: "제10호~제19호" },
  k100: { min: 100, ref: "제21호 (그 밖의 사업)" },
};

/** 별표 3 안전관리자 */
const S_MUST_A = "별표 4 제1호, 제2호(산업안전산업기사는 제외), 제4호 중 어느 하나에 해당하는 사람이 1명 이상 포함되어야 합니다.";
const S_MUST_B = "별표 4 제1호, 제2호, 제4호, 제5호 중 어느 하나에 해당하는 사람이 1명 이상 포함되어야 합니다.";
export const SAFETY: Record<string, Rule> = {
  sA: { ref: "제1호~제27호", bands: [{ min: 50, max: 500, n: 1 }, { min: 500, n: 2, must: S_MUST_A }] },
  sB: { ref: "제28호~제48호", bands: [{ min: 50, max: 1000, n: 1 }, { min: 1000, n: 2, must: S_MUST_B }] },
  sB100: { ref: "제28호~제48호 단서", bands: [{ min: 100, max: 1000, n: 1 }, { min: 1000, n: 2, must: S_MUST_B }] },
};

/** 별표 5 보건관리자 */
const H_MUST = "별표 6 제2호 또는 제3호에 해당하는 사람이 1명 이상 포함되어야 합니다.";
export const HEALTH: Record<string, Rule> = {
  hA: { ref: "제1호~제22호", bands: [{ min: 50, max: 500, n: 1 }, { min: 500, max: 2000, n: 2 }, { min: 2000, n: 2, must: H_MUST }] },
  hB: { ref: "제23호", bands: [{ min: 50, max: 1000, n: 1 }, { min: 1000, max: 3000, n: 2 }, { min: 3000, n: 2, must: H_MUST }] },
  hC: { ref: "제24호~제43호", bands: [{ min: 50, max: 5000, n: 1 }, { min: 5000, n: 2, must: H_MUST }] },
  hC100: { ref: "제24호~제43호 단서", bands: [{ min: 100, max: 5000, n: 1 }, { min: 5000, n: 2, must: H_MUST }] },
};

/** 그 밖의 기준값 */
export const ETC = {
  officer: { min: 20, max: 50 }, // 시행령 제24조제1항
  doctor: { min: 50 }, // 시행령 제29조제1항
  full: { min: 300 }, // 전담: 시행령 제16조제2항, 제20조제2항
  tiny: { max: 5 }, // 별표 1 제6호
  office: { split: 50 }, // 별표 1 제5호다목(미만)·제5호의2(이상)
  b22: "hA", // 별표 5 제22호 (고시 유해물질 제조·사용 사업)
};

/** 건설업 (금액 단위: 억 원) */
export const BUILD = {
  chief: { min: 20 }, // 별표 2 제33호
  committee: { min: 120, civil: 150 }, // 별표 9 제20호
  safetyMin: { main: 50, sub: 100 }, // 별표 3 제49호
  safetyFull: { min: 120, civil: 150 }, // 시행령 제16조제2항
  /** n: 선임 인원, side: 전체 공사기간 중 전·후 15에 해당하는 기간의 인원 */
  safety: [
    { min: 50, max: 800, n: 1, side: 1 },
    { min: 800, max: 1500, n: 2, side: 1 },
    { min: 1500, max: 2200, n: 3, side: 2 },
    { min: 2200, max: 3000, n: 4, side: 2 },
    { min: 3000, max: 3900, n: 5, side: 3 },
    { min: 3900, max: 4900, n: 6, side: 3 },
    { min: 4900, max: 6000, n: 7, side: 4 },
    { min: 6000, max: 7200, n: 8, side: 4 },
    { min: 7200, max: 8500, n: 9, side: 5 },
    { min: 8500, max: 10000, n: 10, side: 5 },
  ],
  /** 1조 원 이상: 11명 + 매 2천억 원(2조 원 이상부터는 매 3천억 원)마다 1명 */
  safetyTop: { min: 10000, n: 11, step: 2000, from2: 20000, step2: 3000 },
  /** 별표 5 제44호 */
  health: { min: 800, civil: 1000, step: 1400, people: 600, peopleStep: 600 },
};

/** 업종. c: 별표 2, s: 별표 3, h: 별표 5, k: 별표 9 ("묶음:호"), o: 안전보건관리담당자 대상(시행령 제24조제1항)
 *  exempt: 별표 1에 따라 법 제2장제1절을 적용하지 않는 사업 */
export type Industry = { id: string; name: string; c: string; s?: string; h?: string; k: string; o?: boolean; note?: string; exempt?: string };
const I = (id: string, name: string, c: string, s: string, h: string, k: string, o = false, note?: string): Industry => ({
  id, name, c, s: s || undefined, h: h || undefined, k, o, note,
});
const REST = "c100:34";
const KREST = "k100:21";
const KSIC = "한국표준산업분류의 대분류·중분류를 기준으로 판정했습니다.";

export const INDUSTRIES: { group: string; items: Industry[] }[] = [
  {
    group: "제조업",
    items: [
      I("food", "식료품 제조업, 음료 제조업", "c50:2", "sA:2", "hB:23", KREST, true),
      I("dye", "섬유제품 염색, 정리 및 마무리 가공업", REST, "sA:3", "hA:2", KREST, true, KSIC),
      I("textile", "섬유제품 제조업 (의복 제외, 염색·정리·마무리 가공업 외)", REST, "sA:3", "hB:23", KREST, true),
      I("fur", "모피제품 제조업, 모피 액세서리 제조업", REST, "sB:29", "hA:3·4", KREST, true),
      I("leather", "모피 및 가죽 제조업 (원피가공 및 가죽 제조업 제외)", REST, "sB:29", "hA:5", KREST, true),
      I("shoes", "신발 및 신발 부분품 제조업", REST, "sB:29", "hA:6", KREST, true),
      I("wood", "목재 및 나무제품 제조업 (가구 제외)", "c50:3", "sA:4", "hB:23", "k50:2", true),
      I("paper", "펄프, 종이 및 종이제품 제조업", "c50:4", "sA:5", "hB:23", KREST, true),
      I("coke", "코크스, 연탄 및 석유정제품 제조업", "c50:5", "sA:6", "hA:7", KREST, true),
      I("chem", "화학물질 및 화학제품 제조업 (의약품 제외)", "c50:6", "sA:7", "hA:8", "k50:3", true),
      I("chem2", "세제, 화장품 및 광택제 제조업, 화학섬유 제조업", "c50:6", "sA:7", "hA:8", KREST, true, "화학물질 및 화학제품 제조업에 속하지만 산업안전보건위원회는 별표 9 제3호에서 빠져 그 밖의 사업 기준을 적용합니다."),
      I("pharma", "의료용 물질 및 의약품 제조업", "c50:7", "sA:8", "hA:9", KREST, true),
      I("rubber", "고무 및 플라스틱제품 제조업", "c50:8", "sA:9", "hA:10", KREST, true),
      I("mineral", "비금속 광물제품 제조업", "c50:9", "sA:10", "hA:11", "k50:4", true),
      I("metal1", "1차 금속 제조업", "c50:10", "sA:11", "hA:12", "k50:5", true),
      I("metal2", "금속가공제품 제조업 (기계 및 가구 제외)", "c50:11", "sA:12", "hA:13", "k50:6", true),
      I("elec", "전자부품, 컴퓨터, 영상, 음향 및 통신장비 제조업", "c50:12", "sA:13", "hA:15", KREST, true),
      I("optic", "의료, 정밀, 광학기기 및 시계 제조업", "c50:13", "sA:14", "hB:23", KREST, true),
      I("equip", "전기장비 제조업", "c50:14", "sA:15", "hA:16", KREST, true),
      I("machine", "기타 기계 및 장비 제조업", "c50:15", "sA:16", "hA:14", "k50:8", true),
      I("office", "사무용 기계 및 장비 제조업", "c50:15", "sA:16", "hA:14", KREST, true, "기타 기계 및 장비 제조업에 속하지만 산업안전보건위원회는 별표 9 제8호에서 빠져 그 밖의 사업 기준을 적용합니다."),
      I("car", "자동차 및 트레일러 제조업", "c50:16", "sA:17", "hA:17", "k50:7", true),
      I("transport", "기타 운송장비 제조업", "c50:17", "sA:18", "hA:18", "k50:9", true),
      I("combat", "전투용 차량 제조업", "c50:17", "sA:18", "hA:18", KREST, true, "기타 운송장비 제조업에 속하지만 산업안전보건위원회는 별표 9 제9호에서 빠져 그 밖의 사업 기준을 적용합니다."),
      I("furniture", "가구 제조업", "c50:18", "sA:19", "hA:19", KREST, true),
      I("other-goods", "기타 제품 제조업", "c50:19", "sA:20", "hB:23", KREST, true),
      I("repair-ind", "산업용 기계 및 장비 수리업", REST, "sA:21", "hB:23", KREST, true, "보건관리자와 안전보건관리담당자는 한국표준산업분류에서 이 업종이 제조업에 속하는 것으로 보고 판정했습니다."),
      I("mfg-etc", "위 목록에 없는 제조업", REST, "sB:29", "hB:23", KREST, true),
    ],
  },
  {
    group: "광업",
    items: [
      I("quarry", "토사석 광업", "c50:1", "sA:1", "hA:1", "k50:1"),
      I("mining", "그 밖의 광업 (광업 지원 서비스업 제외)", REST, "", "hA:1", KREST),
      I("mining-sv", "광업 지원 서비스업", REST, "", "", KREST),
    ],
  },
  {
    group: "농업, 임업, 어업",
    items: [
      I("farm", "농업", "c300:23", "sB:28", "hC:24", "k300:10"),
      I("forest", "임업", REST, "sB:28", "hC:24", KREST, true),
      I("fish", "어업", "c300:24", "sB:28", "hC:24", "k300:11"),
    ],
  },
  {
    group: "전기·가스, 수도·하수·폐기물",
    items: [
      I("power", "발전업", REST, "sA:26", "hC:25", KREST),
      I("gas", "전기, 가스, 증기 및 공기 조절 공급업 (발전업 제외)", REST, "sB:30", "hC:25", KREST),
      I("recycle", "해체, 선별 및 원료 재생업", "c50:21", "sA:23", "hA:20", KREST, true),
      I("waste", "폐기물 수집, 운반, 처리업", REST, "sA:23", "hC:26", KREST, true),
      I("remed", "환경 정화 및 복원업", REST, "sA:24", "hC:26", KREST, true),
      I("sewage", "하수, 폐수 및 분뇨 처리업", REST, "sB:31", "hC:26", KREST, true),
      I("water", "수도업", REST, "sB:31", "hC:26", KREST),
    ],
  },
  {
    group: "도소매, 운수, 숙박·음식",
    items: [
      I("trade", "도매 및 소매업", REST, "sB:32", "hC:28", KREST),
      I("logis", "운수 및 창고업", REST, "sA:27", "hC:27", KREST),
      I("hotel", "숙박 및 음식점업", REST, "sB:33", "hC:29", KREST),
    ],
  },
  {
    group: "출판, 방송, 통신, 정보",
    items: [
      I("publish", "서적, 잡지 및 기타 인쇄물 출판업", "c50:20", "sA:22", "hC:30", KREST),
      I("film", "영상·오디오 기록물 제작 및 배급업", REST, "sB:34", "", KREST),
      I("broadcast", "라디오 방송업 및 텔레비전 방송업", REST, "sB:35", "hC:31", KREST),
      I("telecom", "우편 및 통신업", REST, "sB:36", "hC:32", KREST),
      I("sw", "소프트웨어 개발 및 공급업", "c300:25", "", "", "k300:12"),
      I("si", "컴퓨터 프로그래밍, 시스템 통합 및 관리업", "c300:26", "", "", "k300:13"),
      I("ott", "영상·오디오물 제공 서비스업", "c300:26의2", "", "", "k300:13의2"),
      I("info", "정보서비스업", "c300:27", "", "", "k300:14"),
    ],
  },
  {
    group: "금융, 부동산, 임대",
    items: [
      I("finance", "금융 및 보험업", "c300:28", "", "", "k300:15"),
      I("realty-mg", "부동산 관리업", REST, "sB:37", "hC:33", KREST),
      I("realty", "부동산업 (부동산 관리업 제외)", REST, "sB100:37", "hC:33", KREST),
      I("rental", "임대업 (부동산 제외)", "c300:29", "sB:38", "", "k300:16"),
    ],
  },
  {
    group: "전문·과학·기술, 사업 서비스",
    items: [
      I("rnd", "연구개발업", REST, "sB:39", "hC:34", KREST),
      I("photo", "사진 처리업", "c300:30", "sB100:40", "hC100:35", "k300:17", false, "별표 1 제2호아목이 사진 처리업을 기타 전문, 과학 및 기술 서비스업에 속하는 업종으로 적고 있어 책임자와 위원회는 전문, 과학 및 기술 서비스업 기준으로 판정했습니다."),
      I("pro", "전문, 과학 및 기술 서비스업 (연구개발업, 사진 처리업 외)", "c300:30", "", "", "k300:17"),
      I("facility", "사업시설 관리 및 조경 서비스업", REST, "sB:41", "hC:36", KREST),
      I("support", "사업지원 서비스업", "c300:31", "", "", "k300:18"),
    ],
  },
  {
    group: "공공, 교육, 보건, 복지",
    items: [
      I("public", "공공행정 (청소, 시설관리, 조리 등 현업업무)", REST, "sB:47", "hC:37", KREST, false, "별표 3·5는 고용노동부장관이 고시하는 현업업무 종사자로 한정합니다. 그 밖의 공공행정은 별표 1 제4호에 따라 법 제2장제1절을 적용하지 않습니다."),
      I("school", "초등·중등·고등 교육기관, 특수학교·외국인학교·대안학교 (현업업무)", REST, "sB:48", "hC:38", KREST, false, "별표 3·5는 고용노동부장관이 고시하는 현업업무 종사자로 한정합니다. 그 밖의 종사자는 별표 1 제4호에 따라 법 제2장제1절을 적용하지 않습니다."),
      I("youth", "청소년 수련시설 운영업", REST, "sB:42", "hC:39", KREST),
      { id: "edu-etc", name: "그 밖의 교육 서비스업, 국제 및 외국기관", c: REST, k: KREST, exempt: "별표 1 제5호가목·나목" },
      I("medical", "보건업", REST, "sB:43", "hC:40", KREST),
      I("welfare", "사회복지 서비스업", "c300:32", "", "", "k300:19"),
    ],
  },
  {
    group: "여가, 수리, 개인 서비스",
    items: [
      I("golf", "골프장 운영업", REST, "sB:44", "hC:41", KREST, false, "안전관리자는 한국표준산업분류에서 골프장 운영업이 예술, 스포츠 및 여가관련 서비스업에 속하는 것으로 보고 판정했습니다."),
      I("leisure", "예술, 스포츠 및 여가관련 서비스업 (골프장 운영업 외)", REST, "sB:44", "", KREST),
      I("car-repair", "자동차 종합 수리업, 자동차 전문 수리업", "c50:22", "sA:25", "hA:21", KREST),
      I("repair", "개인 및 소비용품 수리업 (자동차 수리 제외)", REST, "sB:45", "hC:42", KREST),
      I("laundry", "세탁업", REST, "sB:46", "hC:43", KREST, false, "별표 1 제2호처목이 세탁업을 기타 개인 서비스업에 속하는 업종으로 적고 있어 안전관리자는 별표 3 제46호로 판정했습니다."),
      I("personal", "기타 개인 서비스업 (세탁업 제외)", REST, "sB:46", "", KREST),
    ],
  },
  { group: "그 밖", items: [I("etc", "위 목록에 없는 사업", REST, "", "", KREST)] },
];
export const ALL = INDUSTRIES.flatMap((g) => g.items);

/* ───────── 판정 ───────── */

export type Status = "yes" | "no" | "out" | "ask";
export type Result = { role: string; status: Status; head: string; lines: string[]; ref: string };

const num = (v: number) => v.toLocaleString("ko-KR");
const range = (b: { min: number; max?: number }, unit = "명") => `${num(b.min)}${unit} 이상${b.max ? ` ${num(b.max)}${unit} 미만` : ""}`;
const split = (v: string) => { const [key, no] = v.split(":"); return { key, no }; };
const OUT = (role: string, ref: string, why: string): Result => ({ role, status: "out", head: "적용 제외", lines: [why], ref });

export type General = { ind: string; n: number; office: boolean; act1: boolean; b22: boolean };

export function judgeGeneral(a: General): Result[] {
  const ind = ALL.find((x) => x.id === a.ind);
  if (!ind) return [];
  const n = a.n;
  const out: Result[] = [];
  const all = a.office
    ? { ref: n < ETC.office.split ? "시행령 별표 1 제5호다목" : "시행령 별표 1 제5호의2", why: "사무직에 종사하는 근로자만 사용하는 사업장에는 법 제2장제1절(안전보건관리체제)을 적용하지 않습니다." }
    : ind.exempt
      ? { ref: `시행령 ${ind.exempt}`, why: "이 업종에는 법 제2장제1절(안전보건관리체제)을 적용하지 않습니다." }
      : n < ETC.tiny.max
        ? { ref: "시행령 별표 1 제6호", why: `상시근로자 ${ETC.tiny.max}명 미만 사업장에는 법 제2장제1절(안전보건관리체제)을 적용하지 않습니다.` }
        : null;
  const roles = ["안전보건관리책임자", "관리감독자", "안전관리자", "보건관리자", "안전보건관리담당자", "산업보건의", "산업안전보건위원회"];
  if (all) return roles.map((r) => OUT(r, all.ref, all.why));
  const ACT1 = "광산안전법·원자력안전법·항공안전법·선박안전법 적용 사업에는 법 제15조~제17조와 제24조를 적용하지 않습니다.";

  // 안전보건관리책임자
  const c = split(ind.c);
  const cr = CHIEF[c.key];
  out.push(a.act1 ? OUT(roles[0], "시행령 별표 1 제1호", ACT1)
    : n >= cr.min
      ? { role: roles[0], status: "yes", head: "선임 대상", lines: [`이 업종은 상시근로자 ${num(cr.min)}명 이상이면 둡니다.`, "사업장을 실질적으로 총괄하여 관리하는 사람을 선임하고, 선임 사실과 업무 수행을 증명하는 서류를 갖추어 둡니다."], ref: `법 제15조, 시행령 제14조·별표 2 ${c.no === "34" ? cr.ref : `제${c.no}호`}` }
      : { role: roles[0], status: "no", head: "대상 아님", lines: [`이 업종은 상시근로자 ${num(cr.min)}명 이상부터 대상입니다.`], ref: `시행령 별표 2 ${c.no === "34" ? cr.ref : `제${c.no}호`}` });

  // 관리감독자
  out.push(a.act1 ? OUT(roles[1], "시행령 별표 1 제1호", ACT1)
    : { role: roles[1], status: "yes", head: "지정 대상", lines: ["근로자 수 기준이 따로 없습니다. 생산과 관련되는 업무와 소속 직원을 직접 지휘·감독하는 직위에 있는 사람이 맡습니다."], ref: "법 제16조, 시행령 제15조" });

  // 안전관리자·보건관리자
  const staff = (role: string, v: string | undefined, table: Record<string, Rule>, law: string, byl: string, full: string, trust: string): Result => {
    if (!v) return { role, status: "no", head: "대상 아님", lines: [`이 업종은 시행령 ${byl}에 없습니다.`], ref: `시행령 ${byl}` };
    const { key, no } = split(v);
    const rule = table[key];
    const ref = `${law}·${byl} 제${no}호`;
    const band = rule.bands.find((b) => n >= b.min && (b.max === undefined || n < b.max));
    if (!band) return { role, status: "no", head: "대상 아님", lines: [`이 업종은 상시근로자 ${num(rule.bands[0].min)}명 이상부터 대상입니다.`], ref: `시행령 ${byl} 제${no}호` };
    const lines = [`상시근로자 ${range(band)} 구간입니다.`];
    if (band.must) lines.push(band.must);
    lines.push(n >= ETC.full.min ? `상시근로자 ${ETC.full.min}명 이상이라 그 업무만 전담해야 합니다 (${full}).` : `상시근로자 ${ETC.full.min}명 미만이라 ${trust}`);
    lines.push("선임하거나 위탁한 날부터 14일 이내에 증명 서류를 고용노동부장관에게 제출합니다 (시행령 제16조제6항).");
    return { role, status: "yes", head: `${band.n}명 이상`, lines, ref };
  };
  out.push(a.act1 ? OUT(roles[2], "시행령 별표 1 제1호", ACT1)
    : staff(roles[2], ind.s, SAFETY, "법 제17조, 시행령 제16조", "별표 3", "시행령 제16조제2항", "안전관리전문기관에 업무를 위탁할 수 있습니다 (시행령 제19조제1항)."));
  const hv = a.b22 ? `${ETC.b22}:22` : ind.h;
  const health = staff(roles[3], hv, HEALTH, "법 제18조, 시행령 제20조", "별표 5", "시행령 제20조제2항", "보건관리전문기관에 업무를 위탁할 수 있습니다 (시행령 제23조제2항제1호).");
  out.push(health);

  // 안전보건관리담당자
  const o = ETC.officer;
  out.push(!ind.o
    ? { role: roles[4], status: "no", head: "대상 아님", lines: ["제조업, 임업, 하수·폐수 및 분뇨 처리업, 폐기물 수집·운반·처리 및 원료 재생업, 환경 정화 및 복원업만 대상입니다."], ref: "시행령 제24조제1항" }
    : n >= o.min && n < o.max
      ? { role: roles[4], status: "yes", head: "1명 이상", lines: [`이 업종은 상시근로자 ${o.min}명 이상 ${o.max}명 미만이면 둡니다.`, "해당 사업장 소속 근로자로서 안전관리자 자격, 보건관리자 자격, 고용노동부장관이 고시하는 안전보건교육 이수 가운데 하나를 갖추어야 하고 다른 업무를 겸할 수 있습니다."], ref: "법 제19조, 시행령 제24조" }
      : { role: roles[4], status: "no", head: "대상 아님", lines: [`상시근로자 ${o.min}명 이상 ${o.max}명 미만 사업장이 대상입니다.`], ref: "시행령 제24조제1항" });

  // 산업보건의
  out.push(health.status === "yes" && n >= ETC.doctor.min
    ? { role: roles[5], status: "yes", head: "선임 대상", lines: [`보건관리자를 두어야 하는 사업으로서 상시근로자 ${ETC.doctor.min}명 이상입니다.`, "의사를 보건관리자로 선임했거나 보건관리전문기관에 보건관리자 업무를 위탁했으면 두지 않아도 됩니다. 외부에서 위촉할 수 있습니다."], ref: "법 제22조, 시행령 제29조" }
    : { role: roles[5], status: "no", head: "대상 아님", lines: [`보건관리자를 두어야 하는 사업으로서 상시근로자 ${ETC.doctor.min}명 이상인 사업장이 대상입니다.`], ref: "시행령 제29조제1항" });

  // 산업안전보건위원회
  const k = split(ind.k);
  const kr = COMMITTEE[k.key];
  const kref = `시행령 제34조·별표 9 ${k.no === "21" ? kr.ref : `제${k.no}호`}`;
  out.push(a.act1 ? OUT(roles[6], "시행령 별표 1 제1호", ACT1)
    : n >= kr.min
      ? { role: roles[6], status: "yes", head: "구성 대상", lines: [`이 업종은 상시근로자 ${num(kr.min)}명 이상이면 구성합니다.`], ref: `법 제24조, ${kref}` }
      : { role: roles[6], status: "no", head: "대상 아님", lines: [`이 업종은 상시근로자 ${num(kr.min)}명 이상부터 대상입니다.`], ref: kref });
  return out;
}

export type Build = { amt: number; civil: boolean; sub: boolean; n: number | null };

export function judgeBuild(a: Build): Result[] {
  const B = BUILD;
  const out: Result[] = [];
  const amt = a.amt;
  const eok = (v: number) => (v >= 10000 && v % 10000 === 0 ? `${num(v / 10000)}조 원` : `${num(v)}억 원`);

  out.push(amt >= B.chief.min
    ? { role: "안전보건관리책임자", status: "yes", head: "선임 대상", lines: [`건설업은 공사금액 ${eok(B.chief.min)} 이상이면 둡니다.`], ref: "법 제15조, 시행령 제14조·별표 2 제33호" }
    : { role: "안전보건관리책임자", status: "no", head: "대상 아님", lines: [`건설업은 공사금액 ${eok(B.chief.min)} 이상부터 대상입니다.`], ref: "시행령 별표 2 제33호" });

  out.push({ role: "관리감독자", status: "yes", head: "지정 대상", lines: ["공사금액 기준이 따로 없습니다. 작업과 소속 직원을 직접 지휘·감독하는 직위에 있는 사람이 맡습니다."], ref: "법 제16조, 시행령 제15조" });

  // 안전관리자
  const smin = a.sub ? B.safetyMin.sub : B.safetyMin.main;
  const sref = "법 제17조, 시행령 제16조·별표 3 제49호";
  if (amt < smin) {
    out.push({ role: "안전관리자", status: "no", head: "대상 아님", lines: [`공사금액 ${eok(B.safetyMin.main)} 이상(관계수급인은 ${eok(B.safetyMin.sub)} 이상)부터 대상입니다.`], ref: "시행령 별표 3 제49호" });
  } else {
    const fullMin = a.civil ? B.safetyFull.civil : B.safetyFull.min;
    const full = amt >= fullMin ? `공사금액 ${eok(fullMin)} 이상이라 그 업무만 전담해야 합니다 (시행령 제16조제2항).` : `전담 대상은 공사금액 ${eok(fullMin)} 이상입니다 (시행령 제16조제2항).`;
    const row = B.safety.find((b) => amt >= b.min && amt < b.max);
    const file = "선임한 날부터 14일 이내에 증명 서류를 고용노동부장관에게 제출합니다 (시행령 제16조제6항).";
    const how = "구간마다 선임할 수 있는 자격이 다릅니다. 별표 3 제49호의 선임방법 칸을 확인하세요.";
    if (row) {
      const lines = [`공사금액 ${range(row, "억 원")} 구간입니다.`];
      if (row.side < row.n) lines.push(`전체 공사기간을 100으로 할 때 공사 시작에서 15, 공사 종료 전 15에 해당하는 기간에는 ${row.side}명 이상입니다.`);
      out.push({ role: "안전관리자", status: "yes", head: `${row.n}명 이상`, lines: [...lines, full, how, file], ref: sref });
    } else {
      const t = B.safetyTop;
      const extra = amt < t.from2 ? Math.floor((amt - t.min) / t.step) : Math.floor((t.from2 - t.min) / t.step) + Math.floor((amt - t.from2) / t.step2);
      const total = t.n + extra;
      out.push({
        role: "안전관리자", status: "yes", head: `${total}명 이상 (계산값)`,
        lines: [
          `원문은 "1조 원 이상 11명 이상, 매 2천억 원(2조 원 이상부터는 매 3천억 원)마다 1명씩 추가"입니다. 1조 원을 넘는 금액을 그대로 나누어 ${t.n}명에 ${extra}명을 더했습니다.`,
          `전체 공사기간 중 전·후 15에 해당하는 기간에는 선임 대상 인원의 2분의 1(소수점 이하 올림)인 ${Math.ceil(total / 2)}명 이상입니다.`,
          full, how, file,
        ],
        ref: sref,
      });
    }
  }

  // 보건관리자
  const h = B.health;
  const hmin = a.civil ? h.civil : h.min;
  const byAmt = amt >= hmin;
  const byN = a.n !== null && a.n >= h.people;
  const href = "법 제18조, 시행령 제20조·별표 5 제44호";
  let healthYes = false;
  if (byAmt || byN) {
    healthYes = true;
    const lines: string[] = [];
    const nAmt = byAmt ? 1 + Math.floor((amt - hmin) / h.step) : 0;
    const nN = byN ? 1 + Math.floor(((a.n as number) - h.people) / h.peopleStep) : 0;
    if (byAmt) lines.push(`공사금액 기준: ${eok(hmin)}에서 ${eok(h.step)}이 늘 때마다 1명씩 더해 ${nAmt}명.`);
    if (byN) lines.push(`상시근로자 기준: ${num(h.people)}명에서 ${num(h.peopleStep)}명이 늘 때마다 1명씩 더해 ${nN}명.`);
    if (byAmt && byN && nAmt !== nN) lines.push("두 기준의 인원이 다릅니다. 어느 쪽을 따르는지는 관할 지방고용노동관서에 확인하세요.");
    if (!byN && a.n === null) lines.push(`상시근로자 ${num(h.people)}명 이상이면 근로자 수 기준으로도 셉니다.`);
    lines.push("이 기준은 2015년 1월 1일 이후 착공한 공사부터 적용합니다 (대통령령 제24684호 부칙).");
    out.push({ role: "보건관리자", status: "yes", head: `${Math.max(nAmt, nN)}명 이상${byAmt && byN && nAmt !== nN ? " (확인 필요)" : ""}`, lines, ref: href });
  } else {
    out.push({ role: "보건관리자", status: a.n === null ? "ask" : "no", head: a.n === null ? "근로자 수 확인" : "대상 아님", lines: [`공사금액 ${eok(h.min)} 이상(토목공사업에 속하는 공사는 ${eok(h.civil)} 이상) 또는 상시근로자 ${num(h.people)}명 이상부터 대상입니다.`, ...(a.n === null ? ["공사금액으로는 대상이 아닙니다. 상시근로자 수를 넣으면 근로자 수 기준까지 판정합니다."] : [])], ref: "시행령 별표 5 제44호" });
  }

  out.push({ role: "안전보건관리담당자", status: "no", head: "대상 아님", lines: ["건설업은 안전보건관리담당자를 두는 업종이 아닙니다."], ref: "시행령 제24조제1항" });

  const d = ETC.doctor.min;
  out.push(healthYes && a.n === null
    ? { role: "산업보건의", status: "ask", head: "근로자 수 확인", lines: [`보건관리자를 두어야 하는 사업으로서 상시근로자 ${d}명 이상이면 대상입니다. 상시근로자 수를 넣으세요.`], ref: "시행령 제29조제1항" }
    : healthYes && (a.n as number) >= d
      ? { role: "산업보건의", status: "yes", head: "선임 대상", lines: [`보건관리자를 두어야 하는 사업으로서 상시근로자 ${d}명 이상입니다.`, "의사를 보건관리자로 선임했으면 두지 않아도 됩니다. 외부에서 위촉할 수 있습니다."], ref: "법 제22조, 시행령 제29조" }
      : { role: "산업보건의", status: "no", head: "대상 아님", lines: [`보건관리자를 두어야 하는 사업으로서 상시근로자 ${d}명 이상인 사업장이 대상입니다.`], ref: "시행령 제29조제1항" });

  const kmin = a.civil ? B.committee.civil : B.committee.min;
  out.push(amt >= kmin
    ? { role: "산업안전보건위원회", status: "yes", head: "구성 대상", lines: [`건설업은 공사금액 ${eok(B.committee.min)} 이상(토목공사업은 ${eok(B.committee.civil)} 이상)이면 구성합니다.`], ref: "법 제24조, 시행령 제34조·별표 9 제20호" }
    : { role: "산업안전보건위원회", status: "no", head: "대상 아님", lines: [`건설업은 공사금액 ${eok(B.committee.min)} 이상(토목공사업은 ${eok(B.committee.civil)} 이상)부터 대상입니다.`], ref: "시행령 별표 9 제20호" });
  return out;
}
