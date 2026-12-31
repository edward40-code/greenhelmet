import Link from "next/link";
import { fmtDate } from "@/lib/fields";

/** 게시판 한 줄. keys: 이 줄이 걸리는 조건(탭·고르기), badge: 맨 위에 고정할 때 번호 대신 보일 말 */
export type BoardRow = {
  href: string;
  no: number;
  title: string;
  cat: string;
  date: string;
  views: number | null;
  source?: string;
  keys?: string[];
  pin?: number;
  badge?: string;
  note?: string;
  /** 바깥 원문으로 바로 가는 줄(소식·사고속보). 새 창으로 연다 */
  ext?: boolean;
  /** 제목 아래에 보여 줄 요약 */
  summary?: string;
  /** 목록에서 줄을 가리는 값. 없으면 href */
  id?: string;
};

const COLS = "sm:grid sm:grid-cols-[64px_100px_minmax(0,1fr)_92px_56px] sm:items-center sm:gap-2";
const COLS_SRC = "sm:grid sm:grid-cols-[64px_100px_minmax(0,1fr)_112px_92px_56px] sm:items-center sm:gap-2";
const COLS_NV = "sm:grid sm:grid-cols-[64px_100px_minmax(0,1fr)_92px] sm:items-center sm:gap-2";
const COLS_SRC_NV = "sm:grid sm:grid-cols-[64px_100px_minmax(0,1fr)_112px_92px] sm:items-center sm:gap-2";
const cell = "hidden truncate text-center text-[13px] text-muted sm:block";

/** 글 아래 목록에 쓸, 지금 글 앞뒤 10줄 */
export function nearRows(rows: BoardRow[], href: string) {
  const at = rows.findIndex((x) => x.href === href);
  const start = Math.max(0, Math.min(at - 4, rows.length - 10));
  return rows.slice(start, start + 10);
}

/** 게시판 목록. 휴대폰은 제목 아래에 분류·출처·날짜·조회를 붙인 두 줄 */
export default function BoardList({ pinned = [], rows, current, source = false, sourceLabel = "출처", views = true }: { pinned?: BoardRow[]; rows: BoardRow[]; current?: string; source?: boolean; sourceLabel?: string; views?: boolean }) {
  const cols = views ? (source ? COLS_SRC : COLS) : source ? COLS_SRC_NV : COLS_NV;
  return (
    <div className="border-t-2 border-ink bg-white">
      <div aria-hidden="true" className={`hidden border-b border-line bg-[#f1f4f5] px-3 py-2 text-center text-[13px] font-bold text-muted ${cols}`}>
        <span>번호</span>
        <span>분류</span>
        <span>제목</span>
        {source && <span>{sourceLabel}</span>}
        <span>날짜</span>
        {views && <span>조회</span>}
      </div>
      <ul className="m-0 list-none p-0">
        {[...pinned.map((r) => ({ r, pin: true })), ...rows.map((r) => ({ r, pin: false }))].map(({ r, pin }) => {
          const on = r.href === current;
          const badge = r.badge ?? "추천";
          const linkCls = `block min-w-0 text-[16px] leading-snug text-ink after:absolute after:inset-0 visited:text-muted hover:text-ink sm:py-2.5 sm:text-[15px] ${r.summary ? "sm:pb-1" : "sm:truncate"} ${pin || on ? "font-bold" : ""}`;
          const inner = (
            <>
              {pin && <span className="mr-1.5 rounded border border-accent bg-white px-1 py-px text-[12px] font-bold text-accent sm:hidden">{badge}</span>}
              {r.title}
              {r.ext && <span aria-hidden="true" className="ml-1 text-[12px] text-muted">↗</span>}
              {r.note && <span className="ml-1.5 text-[12px] font-bold text-warn-ink">{r.note}</span>}
            </>
          );
          return (
            <li key={r.id ?? r.href} className={`relative border-b px-3 py-2.5 sm:py-0 ${cols} ${pin ? "border-line bg-accent-soft" : `border-line-soft hover:bg-bg ${on ? "bg-bg" : ""}`}`}>
              <span className="hidden text-center text-[13px] text-muted sm:block">
                {pin ? <span className="rounded border border-accent bg-white px-1.5 py-px text-[12px] font-bold text-accent">{badge}</span> : on ? <span aria-label="지금 보는 글" className="font-bold text-accent">▶</span> : r.no}
              </span>
              <span className={cell}>{r.cat}</span>
              {r.ext ? (
                <a href={r.href} target="_blank" rel="noopener nofollow" className={linkCls}>{inner}</a>
              ) : (
                <Link href={r.href} prefetch={false} aria-current={on ? "page" : undefined} className={linkCls}>{inner}</Link>
              )}
              {r.summary && <span className="mt-1 block text-[14px] leading-relaxed text-[#3c4a52] sm:hidden">{r.summary}</span>}
              <span className="mt-1 flex flex-wrap gap-x-2 text-[13px] text-muted sm:hidden">
                {r.cat && <span>{r.cat}</span>}
                {source && r.source && <span>{r.source}</span>}
                <span>{fmtDate(r.date)}</span>
                {views && r.views !== null && <span>조회 {r.views}</span>}
              </span>
              {source && <span className={cell}>{r.source}</span>}
              <span className={cell}>{fmtDate(r.date)}</span>
              {views && <span className={cell}>{r.views ?? "-"}</span>}
              {r.summary && <span className="hidden pb-2.5 text-[14px] leading-relaxed text-[#3c4a52] sm:col-[3/-1] sm:block">{r.summary}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
