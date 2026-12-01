import Link from "next/link";
import { fieldName, fmtDate } from "@/lib/fields";

export type ReportRow = { slug: string; no: number; title: string; series?: string; field: string; date: string; views: number | null; pin: number; reviewed: boolean };

const COLS = "sm:grid sm:grid-cols-[64px_96px_minmax(0,1fr)_92px_64px] sm:items-center sm:gap-2";

/** 게시판 목록. 휴대폰은 제목 아래에 분류·날짜·조회를 붙인 두 줄 */
export default function BoardList({ pinned = [], rows, current }: { pinned?: ReportRow[]; rows: ReportRow[]; current?: string }) {
  return (
    <div className="border-t-2 border-ink bg-white">
      <div aria-hidden="true" className={`hidden border-b border-line bg-[#f1f4f5] px-3 py-2 text-center text-[13px] font-bold text-muted ${COLS}`}>
        <span>번호</span>
        <span>분류</span>
        <span>제목</span>
        <span>날짜</span>
        <span>조회</span>
      </div>
      <ul className="m-0 list-none p-0">
        {[...pinned.map((r) => ({ r, pin: true })), ...rows.map((r) => ({ r, pin: false }))].map(({ r, pin }) => {
          const on = r.slug === current;
          return (
            <li key={r.slug} className={`relative border-b px-3 py-2.5 sm:py-0 ${COLS} ${pin ? "border-line bg-accent-soft" : `border-line-soft hover:bg-bg ${on ? "bg-bg" : ""}`}`}>
              <span className="hidden text-center text-[13px] text-muted sm:block">
                {pin ? <span className="rounded border border-accent bg-white px-1.5 py-px text-[12px] font-bold text-accent">추천</span> : on ? <span aria-label="지금 보는 글" className="font-bold text-accent">▶</span> : r.no}
              </span>
              <span className="hidden truncate text-center text-[13px] text-muted sm:block">{r.series?.replace(/ \d+$/, "") ?? fieldName(r.field)}</span>
              <Link
                href={`/reports/${r.slug}/`}
                aria-current={on ? "page" : undefined}
                className={`block min-w-0 text-[16px] leading-snug text-ink after:absolute after:inset-0 visited:text-muted hover:text-ink sm:truncate sm:py-2.5 sm:text-[15px] ${pin || on ? "font-bold" : ""}`}
              >
                {pin && <span className="mr-1.5 rounded border border-accent bg-white px-1 py-px text-[12px] font-bold text-accent sm:hidden">추천</span>}
                {r.title}
                {!r.reviewed && <span className="ml-1.5 text-[12px] font-bold text-warn-ink">검수 전</span>}
              </Link>
              <span className="mt-1 flex gap-2 text-[13px] text-muted sm:hidden">
                <span>{r.series?.replace(/ \d+$/, "") ?? fieldName(r.field)}</span>
                <span>{fmtDate(r.date)}</span>
                {r.views !== null && <span>조회 {r.views}</span>}
              </span>
              <span className="hidden text-center text-[13px] text-muted sm:block">{fmtDate(r.date)}</span>
              <span className="hidden text-center text-[13px] text-muted sm:block">{r.views ?? "-"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
