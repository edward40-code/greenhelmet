import notes from "@/content/accident-notes.json";
import data from "@/content/feeds/accidents.json";
import { slugOf, type NewsItem } from "./news";
import { accKindOf, type AccItem } from "./accKind";
import { viewCount } from "./views";
import type { BoardRow } from "@/components/BoardList";

export * from "./accKind";

/** 언론에 보도된 산업현장 사고 + 운영자가 원문 기사를 읽고 쓴 요약·태그 (보도된 사실만, 실명 제외) */
type Note = { summary?: string; checked?: string; url?: string; tags?: string[]; kind?: string; hide?: boolean; hideWhy?: string };
const NOTES = notes as Record<string, Note>;

/** 수집한 제목의 꼬리표를 뗀다: 앞의 [속보]·【사고】·[3보], 뒤의 " : 사회" 같은 언론사 섹션명 */
export function cleanAccTitle(t: string) {
  let s = t.trim();
  for (let i = 0; i < 3; i++) s = s.replace(/^(\[[^\]]{1,12}\]|【[^】]{1,10}】)\s*/, "");
  return s.replace(/\s+:\s+[가-힣A-Za-z·]{1,8}$/, "").replace(/\s+>\s+[^>]{1,20}$/, "").trim();
}

/** 한국 날짜(YYYY-MM-DD)에서 n일 더하거나 뺀 날짜 */
const shiftDay = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

/** 빌드 시점 기준 최근 7일(오늘 포함)과 그 전 7일의 사고 보도 */
export function weekAccidents() {
  const end = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  const start = shiftDay(end, -6);
  const prevStart = shiftDay(end, -13);
  const all = allAccidents();
  return {
    start,
    end,
    items: all.filter((x) => x.date >= start && x.date <= end),
    prevCount: all.filter((x) => x.date >= prevStart && x.date < start).length,
  };
}

export const allAccidents = (): AccItem[] =>
  (data as NewsItem[])
    .filter((x) => !NOTES[x.id]?.hide) // 해외 기사, 여러 사고를 묶은 보도, 같은 사고 중복
    .map((x): AccItem => {
      const n = NOTES[x.id];
      const y = { ...x, title: cleanAccTitle(x.title) };
      return n?.summary ? { ...y, summary: n.summary, srcUrl: n.url, tags: n.tags, accType: n.kind } : y;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

/** 업종 태그 (나머지 태그는 상황·기인물) */
export const INDUSTRY = ["건설", "제조", "조선", "물류·유통", "농업·식품", "수산·어업", "청소·시설관리"];

/** 게시판 목록에 쓰는 줄. 번호는 오래된 보도가 1번 */
export function accidentRows(): BoardRow[] {
  const all = allAccidents();
  return all.map((x, i) => {
    const href = `/accidents/${slugOf(x.id)}/`;
    const k = accKindOf(x);
    const tags = x.tags ?? [];
    return {
      href,
      no: all.length - i,
      title: x.title,
      cat: k.label || "기타",
      source: x.source,
      date: x.date,
      views: viewCount(href),
      keys: [`type:${k.icon}`, `field:${x.field}`, ...tags.map((t) => `tag:${t}`), ...tags.filter((t) => INDUSTRY.includes(t)).map((t) => `industry:${t}`)],
    };
  });
}

/** 원문 링크: 언론사 기사 주소를 알면 그 주소, 모르면 수집한 주소 */
export const sourceUrl = (x: AccItem) => x.srcUrl ?? x.url;

export const getAccident = (slug: string) => allAccidents().find((x) => slugOf(x.id) === slug);

/** 사고 유형별로 함께 보여 줄 자료실 서식·교육자료 id */
export const ACC_LIBRARY: Record<string, string[]> = {
  fall: ["edu-fall", "checklist-fall-protection", "checklist-aerial-work-platform"],
  caught: ["edu-caught-in", "checklist-machine-guarding", "checklist-loto"],
  crush: ["checklist-crane", "checklist-mobile-crane", "checklist-forklift"],
  gas: ["checklist-confined-space", "edu-confined-space", "confined-space-program"],
  shock: ["daily-safety-checklist", "risk-assessment-form", "tbm-log"],
  explosion: ["checklist-hot-work", "checklist-fire-extinguisher", "risk-assessment-form"],
  fire: ["checklist-hot-work", "checklist-fire-extinguisher", "checklist-fire-monthly"],
  leak: ["risk-assessment-form", "checklist-confined-space", "daily-safety-checklist"],
  struck: ["checklist-crane", "checklist-mobile-crane", "daily-safety-checklist"],
  vehicle: ["checklist-truck", "edu-forklift", "checklist-work-start-all"],
  alert: ["daily-safety-checklist", "risk-assessment-form", "tbm-log"],
};

/** 세부 태그에 딱 맞는 서식이 있으면 맨 앞에 둔다 */
export const TAG_LIBRARY: Record<string, string> = {
  지게차: "checklist-forklift",
  갈탄: "edu-winter",
  양생: "edu-winter",
  사다리: "checklist-fall-protection",
  개구부: "checklist-fall-protection",
  지붕: "checklist-fall-protection",
  비계: "edu-fall",
  크레인: "checklist-crane",
  밀폐공간: "checklist-confined-space",
  "차량 적재함": "checklist-truck",
  차량: "checklist-truck",
  건설기계: "checklist-work-start-all",
  "기계 말림": "checklist-machine-guarding",
  화학물질: "risk-assessment-form",
  "설비 폭발": "checklist-hot-work",
};

/** 사고에 맞는 서식 id 목록 (태그 우선, 그다음 유형별, 중복 제거, 3개) */
export function accLibraryIds(x: AccItem): string[] {
  const k = accKindOf(x).icon;
  const ids = [...(x.tags ?? []).map((t) => TAG_LIBRARY[t]).filter(Boolean), ...(ACC_LIBRARY[k] ?? ACC_LIBRARY.alert)];
  return [...new Set(ids)].slice(0, 3);
}

