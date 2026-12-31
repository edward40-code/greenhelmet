"use client";

import { useEffect, useState } from "react";
import BoardList, { type BoardRow } from "./BoardList";

const PAGE = 30;
const btn = "min-h-[38px] cursor-pointer border px-3.5 text-[14px] whitespace-nowrap";

/** 고르기 상자. 값 하나는 "param:값" 꼴로 줄의 keys 와 맞춰 본다 */
export type BoardSelect = { param: string; name: string; options: { value: string; label: string }[] };
type State = { tab: string; sort: "new" | "views"; q: string; page: number; sel: Record<string, string> };
const START: State = { tab: "", sort: "new", q: "", page: 1, sel: {} };

/** 게시판: 탭(주소의 ?{tabParam}=) · 고르기 · 정렬 · 제목 검색 · 쪽 번호. 상태는 주소에 남겨 글을 보고 돌아와도 그대로다 */
export default function Board({ rows, tabs, tabParam = "tab", selects = [], source = false, sourceLabel, fixed = [], views = true }: { rows: BoardRow[]; tabs: { key: string; name: string }[]; tabParam?: string; selects?: BoardSelect[]; source?: boolean; sourceLabel?: string; fixed?: BoardRow[]; views?: boolean }) {
  const [s, setS] = useState(START);
  const [input, setInput] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const q = p.get("q") ?? "";
    setS({
      tab: p.get(tabParam) ?? "",
      sort: p.get("sort") === "views" ? "views" : "new",
      q,
      page: Math.max(1, Math.floor(Number(p.get("page"))) || 1),
      sel: Object.fromEntries(selects.map((x) => [x.param, p.get(x.param) ?? ""])),
    });
    setInput(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (next: Partial<State>) => {
    const n = { ...s, page: 1, ...next };
    setS(n);
    const p = new URLSearchParams();
    if (n.tab) p.set(tabParam, n.tab);
    Object.entries(n.sel).forEach(([k, v]) => v && p.set(k, v));
    if (n.sort !== "new") p.set("sort", n.sort);
    if (n.q) p.set("q", n.q);
    if (n.page > 1) p.set("page", String(n.page));
    window.history.replaceState(null, "", window.location.pathname + (p.size ? `?${p}` : ""));
  };

  const pins = rows.filter((r) => (r.pin ?? 0) > 0).sort((a, b) => a.pin! - b.pin!);
  const picked = Object.entries(s.sel).filter(([, v]) => v);
  // 고정 글은 처음 화면에서만. 검색·정렬·분류를 고르면 일반 목록으로 섞는다
  const top = !s.tab && !s.q && s.sort === "new" && picked.length === 0;
  const words = s.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = (s.tab === "pin" ? pins : rows).filter(
    (r) =>
      (!s.tab || s.tab === "pin" || r.keys?.includes(`${tabParam}:${s.tab}`)) &&
      picked.every(([k, v]) => r.keys?.includes(`${k}:${v}`)) &&
      words.every((w) => `${r.title} ${r.cat} ${r.source ?? ""} ${r.summary ?? ""}`.toLowerCase().includes(w)) &&
      !(top && (r.pin ?? 0) > 0),
  );
  if (s.sort === "views") list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const page = Math.min(s.page, pages);
  const heads = top && page === 1 ? [...fixed, ...pins] : [];

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="분류" className="no-scrollbar flex overflow-x-auto border-b border-line bg-white">
        {[{ key: "", name: "전체" }, ...tabs].map((t) => (
          <button key={t.key} type="button" aria-pressed={s.tab === t.key} onClick={() => go({ tab: t.key })} className={`min-h-[44px] shrink-0 cursor-pointer border-b-2 px-4 text-[15px] whitespace-nowrap ${s.tab === t.key ? "border-accent font-bold text-accent" : "border-transparent text-ink hover:text-accent"}`}>
            {t.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1 text-[14px]">
        {views && (["new", "views"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={s.sort === k} onClick={() => go({ sort: k })} className={`${btn} rounded ${s.sort === k ? "border-ink bg-ink font-bold text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
            {k === "new" ? "최신순" : "조회순"}
          </button>
        ))}
        {selects.map((x) => (
          <select key={x.param} aria-label={x.name} value={s.sel[x.param] ?? ""} onChange={(e) => go({ sel: { ...s.sel, [x.param]: e.target.value } })} className={`min-h-[38px] max-w-[170px] cursor-pointer rounded border bg-white px-2 text-[14px] ${s.sel[x.param] ? "border-accent font-bold text-accent" : "border-line text-ink"}`}>
            <option value="">{x.name}</option>
            {x.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        <span className="ml-auto text-muted" aria-live="polite"><b className="text-ink">{list.length + (top ? pins.length : 0)}</b>건</span>
      </div>

      {list.length === 0 && heads.length === 0 ? (
        <p className="m-0 border-t-2 border-ink bg-white px-4 py-10 text-center text-muted">찾는 글이 없습니다</p>
      ) : (
        <BoardList pinned={heads} rows={list.slice((page - 1) * PAGE, page * PAGE)} source={source} sourceLabel={sourceLabel} views={views} />
      )}

      {pages > 1 && (
        <nav aria-label="쪽 번호" className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-current={page === n ? "page" : undefined} onClick={() => { go({ page: n }); window.scrollTo(0, 0); }} className={`${btn} rounded ${page === n ? "border-accent bg-accent font-bold text-white" : "border-line bg-white text-ink"}`}>
              {n}
            </button>
          ))}
        </nav>
      )}

      <form className="mx-auto flex w-full max-w-[440px] gap-1.5" onSubmit={(e) => { e.preventDefault(); go({ q: input.trim() }); }}>
        <input type="search" className="field" aria-label="검색" placeholder={views ? "제목 검색" : "제목·요약 검색"} value={input} onChange={(e) => { setInput(e.target.value); if (!e.target.value && s.q) go({ q: "" }); }} />
        <button type="submit" className="min-h-[44px] shrink-0 cursor-pointer rounded-md border border-ink bg-ink px-5 text-[15px] font-bold text-white">검색</button>
      </form>
    </div>
  );
}
