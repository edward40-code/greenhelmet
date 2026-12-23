import data from "@/content/library.json";
import guides from "@/content/library-guide.json";
import type { BoardRow } from "@/components/BoardList";
import { viewCount } from "@/lib/views";

export type LibItem = {
  id: string;
  title: string;
  category: string; // 서식·양식, 교육자료, 공공자료 …
  field: string;
  format: string; // XLSX, PDF, PPTX, HWP, 링크 …
  type: "file" | "link";
  file?: string; // public/library/ 아래 파일 이름
  url?: string;
  source: string;
  updated: string;
  desc: string;
  howto?: string[];
  report?: string; // 관련 이슈리포트 slug
  tool?: { href: string; label: string }; // 사이트에서 바로 쓰는 도구
  basis?: string; // 법적 근거
  items?: string[]; // 점검 항목 미리보기 (법령 원문)
  itemsTitle?: string; // items 제목. 없으면 '들어 있는 점검 항목'
  related?: string[]; // '함께 보는 자료'에 먼저 보일 자료 id
  seoTitle?: string; // 검색 결과 제목. 없으면 title + 무료 다운로드
  groups?: { title: string; items: string[] }[]; // 점검 항목을 묶음별로 보일 때 (items 대신)
  guide?: { q: string; a: string[] }[]; // 점검 방법 안내 (법령 근거 또는 '현장 권장' 표시)
  guideTitle?: string;
  pin?: number; // 추천 자료 순서. 1부터, 없으면 추천 아님
  reviewed?: boolean; // 자동으로 올라온 자료는 false. 원문 대조를 마치면 이 칸을 지운다
};

export const allLibrary = () =>
  (data as LibItem[]).slice().sort((a, b) => (a.type === b.type ? b.updated.localeCompare(a.updated) : a.type === "file" ? -1 : 1));

/** 자료별 설명 (content/library-guide.json). 언제 쓰는지 → 작성 방법 → 작성 근거 → 활용 방법 → 자주 틀리는 점 */
export type LibGuide = {
  when: string[];
  write: [string, string][]; // [칸 이름, 쓰는 법]
  sample?: { title: string; rows: [string, string][] }; // 작성 예
  law: [string, string][]; // [조문, 요구하는 내용]
  use: string[];
  miss: string[];
  labels?: { write?: string; law?: string }; // 점검표·교육자료는 제목을 바꾼다
};
export const guideOf = (id: string) => (guides as unknown as Record<string, LibGuide>)[id];

export const getLib = (id: string) => (data as LibItem[]).find((x) => x.id === id);

/** 게시판 목록에 쓰는 줄. 최신 자료가 위, 번호는 오래된 자료가 1번 */
export function libraryRows(): BoardRow[] {
  const all = (data as LibItem[]).slice().sort((a, b) => b.updated.localeCompare(a.updated) || a.id.localeCompare(b.id));
  return all.map((x, i) => ({
    href: `/library/${x.id}/`,
    no: all.length - i,
    title: x.title,
    cat: x.category,
    source: x.format,
    date: x.updated,
    views: viewCount(`/library/${x.id}/`),
    keys: [`tab:${x.category}`, `field:${x.field}`],
    pin: x.pin ?? 0,
    note: x.reviewed === false ? "검수 전" : undefined,
  }));
}
