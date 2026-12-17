/** 산업안전보건법 과태료 (시행령 별표 35 개별기준, 2026.12.7. 개정 · 12.8. 시행본, 국가법령정보센터 2026-12-18 확인)
 *  amt: 1차·2차·3차 이상 금액(만원), cap: 법 제175조의 상한(만원), unit 이 없으면 한 건짜리 */
export type Fine = {
  id: string;
  text: string;
  amt: [number, number, number];
  cap: number;
  unit?: string;
  ref: string; // 별표 35 개별기준
  law: string; // 의무 조문
  who?: string; // 대상
  form?: { label: string; href: string };
};
const lib = (id: string, label: string) => ({ label, href: `/library/${id}/` });

export const GROUPS: { name: string; items: Fine[] }[] = [
  { name: "사람·조직", items: [
    { id: "chief", text: "안전보건관리책임자 미선임", amt: [500, 500, 500], cap: 500, ref: "다목", law: "법 제15조", who: "영 별표 2 사업장" },
    { id: "safety", text: "안전관리자 미선임", amt: [500, 500, 500], cap: 500, ref: "마목", law: "법 제17조", who: "영 별표 3 사업장", form: lib("safety-manager-log", "업무일지") },
    { id: "health", text: "보건관리자 미선임", amt: [500, 500, 500], cap: 500, ref: "마목", law: "법 제18조", who: "영 별표 5 사업장", form: lib("safety-manager-log", "업무일지") },
    { id: "staff", text: "안전보건관리담당자 미선임", amt: [500, 500, 500], cap: 500, ref: "마목", law: "법 제19조", who: "제조업 등 5개 업종 20~49명", form: lib("safety-manager-log", "업무일지") },
    { id: "super", text: "관리감독자에게 안전보건 업무를 시키지 않음", amt: [300, 400, 500], cap: 500, ref: "라목", law: "법 제16조", form: lib("supervisor-log", "업무일지") },
    { id: "general", text: "안전보건총괄책임자 미지정", amt: [500, 500, 500], cap: 500, ref: "코목", law: "법 제62조", who: "영 제52조 도급 사업장", form: lib("contractor-safety-set", "도급 관리 세트") },
    { id: "comm", text: "산업안전보건위원회 미구성", amt: [500, 500, 500], cap: 500, ref: "자목", law: "법 제24조", who: "영 별표 9 사업장", form: lib("committee-set", "운영 양식") },
    { id: "meet", text: "산업안전보건위원회 정기회의 미개최", amt: [50, 250, 500], cap: 500, unit: "회", ref: "자목", law: "법 제24조", who: "분기마다 1회", form: lib("committee-set", "운영 양식") },
    { id: "rule", text: "안전보건관리규정 미작성", amt: [150, 300, 500], cap: 500, ref: "카목", law: "법 제25조", who: "규칙 별표 2 사업장", form: lib("safety-management-rule", "규정 양식") },
    { id: "post", text: "법령 요지·안전보건관리규정 미게시", amt: [50, 250, 500], cap: 500, ref: "러목", law: "법 제34조" },
  ] },
  { name: "교육", items: [
    { id: "edu", text: "정기교육 미실시 (근로자)", amt: [10, 20, 50], cap: 500, unit: "명", ref: "파목", law: "법 제29조제1항", form: lib("safety-education-record", "교육 기록") },
    { id: "edusup", text: "정기교육 미실시 (관리감독자)", amt: [50, 250, 500], cap: 500, unit: "명", ref: "파목", law: "법 제29조제1항", form: lib("safety-education-record", "교육 기록") },
    { id: "eduhire", text: "채용 시·작업내용 변경 시 교육 미실시", amt: [10, 20, 50], cap: 500, unit: "명", ref: "하목", law: "법 제29조제2항", form: lib("safety-education-record", "교육 기록") },
    { id: "eduspec", text: "특별교육 미실시", amt: [50, 100, 150], cap: 3000, unit: "명", ref: "거목", law: "법 제29조제3항", who: "규칙 별표 5 작업", form: lib("safety-education-record", "교육 기록") },
    { id: "educon", text: "건설 일용근로자 기초교육 미이수", amt: [10, 20, 50], cap: 500, unit: "명", ref: "너목", law: "법 제31조" },
    { id: "eduman", text: "책임자·안전관리자·보건관리자 직무교육 미이수", amt: [500, 500, 500], cap: 500, ref: "더목", law: "법 제32조" },
    { id: "edumsds", text: "MSDS 교육 미실시", amt: [50, 100, 300], cap: 300, unit: "명", ref: "티목", law: "법 제114조제3항", form: lib("msds-management-set", "MSDS 세트") },
  ] },
  { name: "설비·현장", items: [
    { id: "sign", text: "안전보건표지 미부착", amt: [10, 30, 50], cap: 500, unit: "개소", ref: "버목", law: "법 제37조" },
    { id: "insp", text: "안전검사를 받지 않음", amt: [200, 600, 1000], cap: 1000, unit: "대", ref: "으목", law: "법 제93조", who: "크레인·프레스 등 안전검사 대상" },
    { id: "inspuse", text: "안전검사 안 받은 기계를 사용", amt: [300, 600, 1000], cap: 1000, unit: "대", ref: "츠목", law: "법 제95조", who: "크레인·프레스 등 안전검사 대상" },
    { id: "inspmark", text: "안전검사 합격증명서 미부착", amt: [50, 250, 500], cap: 500, unit: "대", ref: "즈목", law: "법 제94조" },
    { id: "rest", text: "휴게시설 미설치", amt: [1500, 1500, 1500], cap: 1500, ref: "햐목", law: "법 제128조의2", who: "20명 이상 등 영 제96조의2 사업장" },
    { id: "reststd", text: "휴게시설 설치·관리기준 위반", amt: [50, 250, 500], cap: 1000, unit: "건", ref: "겨목", law: "법 제128조의2", who: "20명 이상 등 영 제96조의2 사업장" },
  ] },
  { name: "화학물질·건강", items: [
    { id: "msds", text: "MSDS 미게시·미비치", amt: [100, 200, 500], cap: 500, unit: "건", ref: "키목", law: "법 제114조제1항", who: "작업장 수 × 물질 수", form: lib("msds-management-set", "MSDS 세트") },
    { id: "label", text: "소분 용기 경고표시 없음", amt: [50, 100, 300], cap: 300, unit: "종", ref: "피목", law: "법 제115조제2항", form: lib("msds-management-set", "MSDS 세트") },
    { id: "wem", text: "작업환경측정 미실시", amt: [20, 50, 100], cap: 1000, unit: "명", ref: "야목", law: "법 제125조", who: "측정 대상 작업장의 근로자", form: lib("health-annual-set", "연간 관리 세트") },
    { id: "wemrep", text: "작업환경측정 결과 미보고", amt: [50, 150, 300], cap: 300, ref: "캬목", law: "법 제125조제5항", form: lib("health-annual-set", "연간 관리 세트") },
    { id: "wemtell", text: "측정 결과를 근로자에게 알리지 않음", amt: [100, 300, 500], cap: 500, ref: "탸목", law: "법 제125조제6항", form: lib("health-annual-set", "연간 관리 세트") },
    { id: "check", text: "건강진단 미실시", amt: [10, 20, 30], cap: 1000, unit: "명", ref: "녀목", law: "법 제129조·제130조", form: lib("health-annual-set", "연간 관리 세트") },
    { id: "asb", text: "석면 해체·제거 작업 미신고", amt: [100, 200, 300], cap: 300, ref: "댜목", law: "법 제122조제3항" },
  ] },
  { name: "사고·감독·건설", items: [
    { id: "fatal", text: "중대재해 발생 미보고·거짓 보고", amt: [3000, 3000, 3000], cap: 3000, ref: "조목", law: "법 제54조제2항", form: lib("accident-report-set", "산재 기록 세트") },
    { id: "acc", text: "산업재해 미보고", amt: [700, 1000, 1500], cap: 1500, unit: "건", ref: "초목", law: "법 제57조제3항", who: "사망 또는 3일 이상 휴업", form: lib("accident-report-set", "산재 기록 세트") },
    { id: "keep", text: "보존해야 할 서류 미보존", amt: [30, 150, 300], cap: 300, unit: "종류", ref: "뮤목", law: "법 제164조", form: lib("inspection-ready-set", "서류 점검표") },
    { id: "refuse", text: "감독관의 검사·점검 거부·방해·기피", amt: [1000, 1000, 1000], cap: 1000, ref: "뉴목", law: "법 제155조" },
    { id: "cost", text: "산업안전보건관리비 사용명세서 미작성", amt: [100, 500, 1000], cap: 1000, ref: "주목", law: "법 제72조제3항", who: "건설공사" },
    { id: "guide", text: "기술지도 계약 미체결", amt: [100, 200, 300], cap: 300, ref: "쿠목", law: "법 제73조제1항", who: "건설공사" },
  ] },
];
export const ALL = GROUPS.flatMap((g) => g.items);

/** 별표 35 제3호: 규모별 비율(%). 건설공사는 공사금액(억 원)으로 본다 */
export function rateOf(kind: "people" | "cost", v: number | null): number {
  if (v === null) return 100;
  const [a, b, c] = kind === "people" ? [100, 50, 10] : [40, 10, 3];
  return v >= a ? 100 : v >= b ? 90 : v >= c ? 80 : 70;
}

/** 별표 35 제1호마목: 100만 원 미만은 줄이지 않고, 줄인 금액이 100만 원보다 적으면 100만 원 */
export function fineOf(f: Fine, count: number, step: 0 | 1 | 2, rate: number): number {
  const raw = f.amt[step] * count;
  return raw < 100 ? raw : Math.max(100, Math.round(raw * rate) / 100);
}
