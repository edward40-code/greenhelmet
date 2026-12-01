"use client";

import { useState } from "react";
import BoardList, { type ReportRow } from "@/components/BoardList";
import { FIELDS } from "@/lib/fields";

const PAGE = 30;
const SERIES = "감사관의 눈";
const btn = "min-h-[38px] cursor-pointer border px-3.5 text-[14px] whitespace-nowrap";

export default function ReportBoard({ rows }: { rows: ReportRow[] }) {
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState<"new" | "views">("new");
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const pins = rows.filter((r) => r.pin > 0).sort((a, b) => a.pin - b.pin);
  const isSeries = (r: ReportRow) => r.series?.startsWith(SERIES) ?? false;
  const tabs = [
    { key: "all", name: "전체" },
    { key: "pin", name: "추천글" },
    ...FIELDS.filter((f) => rows.some((r) => r.field === f.key)).map((f) => ({ key: f.key as string, name: f.name as string })),
    ...(rows.some(isSeries) ? [{ key: "series", name: SERIES }] : []),
  ];

  // 추천글 고정은 전체 첫 쪽에서만. 검색·정렬·분류를 고르면 일반 목록으로 섞는다
  const fixed = tab === "all" && !q && sort === "new";
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = (tab === "pin" ? pins : rows).filter(
    (r) =>
      (tab === "all" || tab === "pin" || (tab === "series" ? isSeries(r) : r.field === tab)) &&
      words.every((w) => `${r.title} ${r.series ?? ""}`.toLowerCase().includes(w)) &&
      !(fixed && r.pin > 0),
  );
  if (sort === "views") list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const pick = (k: string) => { setTab(k); setPage(1); };

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="분류" className="no-scrollbar flex overflow-x-auto border-b border-line bg-white">
        {tabs.map((t) => (
          <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => pick(t.key)} className={`min-h-[44px] cursor-pointer border-b-2 px-4 text-[15px] whitespace-nowrap ${tab === t.key ? "border-accent font-bold text-accent" : "border-transparent text-ink hover:text-accent"}`}>
            {t.name}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 text-[14px]">
        {(["new", "views"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={sort === s} onClick={() => { setSort(s); setPage(1); }} className={`${btn} rounded ${sort === s ? "border-ink bg-ink font-bold text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
            {s === "new" ? "최신순" : "조회순"}
          </button>
        ))}
        <span className="ml-auto text-muted" aria-live="polite"><b className="text-ink">{list.length + (fixed ? pins.length : 0)}</b>건</span>
      </div>

      {list.length === 0 && !(fixed && pins.length > 0) ? (
        <p className="m-0 border-t-2 border-ink bg-white px-4 py-10 text-center text-muted">찾는 글이 없습니다</p>
      ) : (
        <BoardList pinned={fixed && page === 1 ? pins : []} rows={list.slice((page - 1) * PAGE, page * PAGE)} />
      )}

      {pages > 1 && (
        <nav aria-label="쪽 번호" className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-current={page === n ? "page" : undefined} onClick={() => { setPage(n); window.scrollTo(0, 0); }} className={`${btn} rounded ${page === n ? "border-accent bg-accent font-bold text-white" : "border-line bg-white text-ink"}`}>
              {n}
            </button>
          ))}
        </nav>
      )}

      <form className="mx-auto flex w-full max-w-[440px] gap-1.5" onSubmit={(e) => { e.preventDefault(); setQ(input.trim()); setPage(1); }}>
        <input type="search" className="field" aria-label="제목 검색" placeholder="제목 검색" value={input} onChange={(e) => { setInput(e.target.value); if (!e.target.value) setQ(""); }} />
        <button type="submit" className="min-h-[44px] shrink-0 cursor-pointer rounded-md border border-ink bg-ink px-5 text-[15px] font-bold text-white">검색</button>
      </form>
    </div>
  );
}
