"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ALL, GROUPS, fineOf, rateOf, type Fine as F } from "./data";

type Step = 0 | 1 | 2;
type Saved = { kind: "people" | "cost"; size: string; fatal: boolean; n: Record<string, number>; step: Record<string, Step> };

const KEY = "gh-fine-v1";
const EMPTY: Saved = { kind: "people", size: "", fatal: false, n: {}, step: {} };
const EXAMPLE: Saved = { kind: "people", size: "45", fatal: false, n: { staff: 1, edu: 45, sign: 3, insp: 1, msds: 2, check: 5 }, step: {} };
const STEPS = ["1차", "2차", "3차 이상"];

const seg = (on: boolean) =>
  `inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md border px-3 text-[14px] whitespace-nowrap ${on ? "border-accent bg-accent font-bold text-white" : "border-line bg-white text-ink hover:border-ink"}`;
const sq = "inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-md border border-line bg-white text-[18px] text-ink hover:border-ink";
const num = (v: number) => v.toLocaleString("ko-KR", { maximumFractionDigits: 1 });

/** 1160 → 1,160만 원, 12345 → 1억 2,345만 원 */
const won = (v: number) => {
  const e = Math.floor(v / 10000);
  const r = v - e * 10000;
  return e > 0 ? `${num(e)}억${r > 0 ? ` ${num(r)}만` : ""} 원` : `${num(v)}만 원`;
};

export default function Fine() {
  const [s, setS] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  // 창(탭)을 닫으면 지워지도록 sessionStorage에 둔다
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) setS({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [s, ready]);

  const up = (p: Partial<Saved>) => { setS((o) => ({ ...o, ...p })); setCopied(false); };
  const size = Number(s.size);
  const known = s.size.trim() !== "" && Number.isFinite(size) && size >= 0;
  const rate = rateOf(s.kind, known ? size : null);
  const n = (id: string) => s.n[id] ?? 0;
  const stepOf = (id: string): Step => (s.fatal ? 2 : (s.step[id] ?? 0));
  const setN = (f: F, v: number) => up({ n: { ...s.n, [f.id]: Math.max(0, Math.min(f.unit ? 9999 : 1, Math.floor(v) || 0)) } });

  const rows = ALL.filter((f) => n(f.id) > 0)
    .map((f) => ({ f, won: fineOf(f, n(f.id), stepOf(f.id), rate) }))
    .sort((a, b) => b.won - a.won);
  const total = rows.reduce((a, r) => a + r.won, 0);
  const capped = rows.reduce((a, r) => a + Math.min(r.won, r.f.cap), 0);

  const copy = async () => {
    const t = [
      `산업안전보건법 예상 과태료 ${won(total)}`,
      ...rows.map((r) => `- ${r.f.text}${r.f.unit ? ` ${n(r.f.id)}${r.f.unit}` : ""} (${STEPS[stepOf(r.f.id)]}): ${won(r.won)}`),
      ...(capped < total ? [`항목마다 법정 상한까지만 더하면 ${won(capped)}`] : []),
      `규모별 적용 비율 ${rate}% · 시행령 별표 35 기준 예상 금액`,
      "https://greenhelmet.co.kr/tools/fine/",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(t);
      setCopied(true);
    } catch {}
  };

  return (
    <>
      <section className="card no-print flex flex-col gap-4 p-5">
        <h2 className="m-0 text-[18px] font-extrabold">1. 사업장 규모</h2>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="규모 기준">
          <button type="button" aria-pressed={s.kind === "people"} onClick={() => up({ kind: "people", size: "" })} className={seg(s.kind === "people")}>상시근로자 수</button>
          <button type="button" aria-pressed={s.kind === "cost"} onClick={() => up({ kind: "cost", size: "" })} className={seg(s.kind === "cost")}>건설공사 금액</button>
          <span className="flex items-center gap-2">
            <input type="number" inputMode="decimal" min={0} aria-label={s.kind === "people" ? "상시근로자 수" : "공사금액(억 원)"} className="field w-[110px] text-right" value={s.size} onChange={(e) => up({ size: e.target.value })} />
            <span className="text-[15px]">{s.kind === "people" ? "명" : "억 원"}</span>
          </span>
          {known && <span className="text-[15px]">적용 비율 <b className="text-accent">{rate}%</b></span>}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" className="h-[18px] w-[18px]" checked={s.fatal} onChange={(e) => up({ fatal: e.target.checked })} />
          중대재해 원인조사나 관련 감독
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { setS(EXAMPLE); setCopied(false); }} className={seg(false)}>예시 보기 (제조업 45명)</button>
          <button type="button" onClick={() => { setS(EMPTY); setCopied(false); }} className={seg(false)}>모두 지우기</button>
        </div>
      </section>

      <section className="card no-print flex flex-col gap-1 p-5">
        <h2 className="m-0 mb-1 text-[18px] font-extrabold">2. 해당하는 위반</h2>
        {GROUPS.map((g) => (
          <div key={g.name} className="flex flex-col">
            <h3 className="m-0 border-b border-ink pt-4 pb-2 text-[16px] font-bold">{g.name}</h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {g.items.map((f) => {
                const c = n(f.id);
                return (
                  <li key={f.id} className={`flex gap-2 border-b border-line-soft py-3 sm:flex-row sm:items-center sm:gap-4 ${f.unit ? "flex-col" : "items-center"}`}>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[15px] leading-snug font-semibold">{f.text}</span>
                      <span className="text-[13px] text-muted">
                        {f.unit ? `1${f.unit}당 ` : ""}{num(f.amt[stepOf(f.id)])}만 원 · {f.law}{f.who ? ` · ${f.who}` : ""}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      {c > 0 && !s.fatal && (
                        <select aria-label={`${f.text} 위반 횟수`} className="field min-h-[38px] w-[92px] px-2 text-[14px]" value={s.step[f.id] ?? 0} onChange={(e) => up({ step: { ...s.step, [f.id]: Number(e.target.value) as Step } })}>
                          {STEPS.map((t, i) => <option key={t} value={i}>{t}</option>)}
                        </select>
                      )}
                      {f.unit ? (
                        <>
                          <button type="button" aria-label={`${f.text} 줄이기`} onClick={() => setN(f, c - 1)} className={sq}>−</button>
                          <input type="number" inputMode="numeric" min={0} aria-label={`${f.text} (${f.unit})`} className="field min-h-[38px] w-[68px] px-2 text-center" value={c || ""} placeholder="0" onChange={(e) => setN(f, Number(e.target.value))} />
                          <button type="button" aria-label={`${f.text} 늘리기`} onClick={() => setN(f, c + 1)} className={sq}>+</button>
                          <span className="w-[30px] text-[14px]">{f.unit}</span>
                        </>
                      ) : (
                        <button type="button" aria-pressed={c > 0} onClick={() => setN(f, c > 0 ? 0 : 1)} className={seg(c > 0)}>해당</button>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      {rows.length > 0 && (
        <div className="no-print sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-md bg-ink px-5 py-3 text-white" aria-live="polite">
          <span className="text-[14px]">예상 과태료 · {rows.length}가지</span>
          <a href="#result" className="text-[20px] font-extrabold text-[#f5c518] hover:text-[#f5c518]">{won(total)}</a>
        </div>
      )}

      <section id="result" className="card print-only-area flex scroll-mt-20 flex-col gap-3 p-5">
        <h2 className="m-0 text-[18px] font-extrabold">3. 예상 과태료</h2>
        <p className="m-0 text-[32px] leading-tight font-extrabold text-danger">{won(total)}</p>
        {capped < total && <p className="m-0 text-[15px]">항목마다 법정 상한까지만 더하면 <b>{won(capped)}</b></p>}
        {rows.length > 0 && (
          <>
            <p className="m-0 text-[14px] text-muted">규모별 비율 {rate}% 적용 · 금액이 큰 순서</p>
            <ol className="m-0 flex list-none flex-col p-0">
              {rows.map((r, i) => (
                <li key={r.f.id} className="flex items-baseline gap-3 border-t border-line-soft py-2.5">
                  <span className="w-5 shrink-0 text-right text-[14px] font-bold text-muted">{i + 1}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-[15px]">
                    <span>{r.f.text}{r.f.unit ? ` ${num(n(r.f.id))}${r.f.unit}` : ""}</span>
                    <span className="text-[13px] text-muted">
                      {STEPS[stepOf(r.f.id)]} · 별표 35 {r.f.ref}{r.won > r.f.cap ? ` · 법정 상한 ${num(r.f.cap)}만 원` : ""}
                      {r.f.form && <Link href={r.f.form.href} className="no-print ml-2 font-bold">{r.f.form.label} →</Link>}
                    </span>
                  </span>
                  <b className="shrink-0 text-[15px]">{won(r.won)}</b>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="no-print flex flex-wrap gap-2 pt-1">
          {rows.length > 0 && (
            <>
              <button type="button" onClick={copy} className="min-h-[44px] cursor-pointer rounded-md bg-ink px-[18px] text-[15px] font-bold text-white">{copied ? "복사했습니다" : "결과 복사"}</button>
              <button type="button" onClick={() => window.print()} className="min-h-[44px] cursor-pointer rounded-md border border-ink bg-white px-[18px] text-[15px] font-bold text-ink">인쇄</button>
            </>
          )}
          <Link href="/library/inspection-ready-set/" className="inline-flex min-h-[44px] items-center rounded-md border border-ink px-[18px] text-[15px] font-bold text-ink hover:no-underline">감독 대비 서류 점검표 내려받기</Link>
        </div>
      </section>
    </>
  );
}
