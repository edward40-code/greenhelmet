"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Unverified } from "@/components/ui";
import { ALL, CHECKED, INDUSTRIES, VERIFIED, judgeBuild, judgeGeneral, type Result, type Status } from "./data";

type Saved = { mode: "general" | "build"; ind: string; n: string; office: boolean; act1: boolean; b22: boolean; amt: string; civil: boolean; sub: boolean; bn: string };

const KEY = "gh-appoint-v1";
const EMPTY: Saved = { mode: "general", ind: "", n: "", office: false, act1: false, b22: false, amt: "", civil: false, sub: false, bn: "" };
const EXAMPLE: Saved = { ...EMPTY, ind: "metal2", n: "320" };
const EXAMPLE_B: Saved = { ...EMPTY, mode: "build", amt: "900", bn: "150" };

const seg = (on: boolean) =>
  `inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md border px-3 text-[14px] whitespace-nowrap ${on ? "border-accent bg-accent font-bold text-white" : "border-line bg-white text-ink hover:border-ink"}`;
const chk = "flex cursor-pointer items-start gap-2 text-[15px] leading-snug";
const box = "mt-0.5 h-[18px] w-[18px] shrink-0";
const TONE: Record<Status, string> = { yes: "text-danger", no: "text-muted", out: "text-muted", ask: "text-warn-ink" };
const val = (v: string) => (v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null);

export default function Appoint() {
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
  const build = s.mode === "build";
  const n = val(s.n);
  const amt = val(s.amt);
  const ind = ALL.find((x) => x.id === s.ind);

  const rows: Result[] = build
    ? amt === null ? [] : judgeBuild({ amt, civil: s.civil, sub: s.sub, n: val(s.bn) })
    : !ind || n === null ? [] : judgeGeneral({ ind: s.ind, n: Math.floor(n), office: s.office, act1: s.act1, b22: s.b22 });
  const title = build
    ? `건설업 · 공사금액 ${Number(s.amt).toLocaleString("ko-KR")}억 원${val(s.bn) !== null ? ` · 상시근로자 ${Number(s.bn).toLocaleString("ko-KR")}명` : ""}`
    : ind && n !== null ? `${ind.name} · 상시근로자 ${Math.floor(n).toLocaleString("ko-KR")}명` : "";

  const copy = async () => {
    const t = [
      `선임 판정: ${title}`,
      ...rows.map((r) => `- ${r.role}: ${r.head} (${r.ref})`),
      `산업안전보건법 시행령 ${CHECKED} 시행본 기준 · 참고용`,
      "https://greenhelmet.co.kr/tools/appoint/",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(t);
      setCopied(true);
    } catch {}
  };

  return (
    <>
      <section className="card no-print flex flex-col gap-4 p-5">
        <h2 className="m-0 text-[18px] font-extrabold">1. 사업장</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="사업 구분">
          <button type="button" aria-pressed={!build} onClick={() => up({ mode: "general" })} className={seg(!build)}>건설업 외</button>
          <button type="button" aria-pressed={build} onClick={() => up({ mode: "build" })} className={seg(build)}>건설업</button>
        </div>

        {!build ? (
          <>
            <label className="flex flex-col gap-1.5 text-[15px] font-bold">
              업종
              <select className="field w-full font-normal" value={s.ind} onChange={(e) => up({ ind: e.target.value })}>
                <option value="">업종을 고르세요</option>
                {INDUSTRIES.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
              상시근로자 수
              <input type="number" inputMode="numeric" min={0} className="field w-[120px] text-right font-normal" value={s.n} onChange={(e) => up({ n: e.target.value })} />
              <span className="font-normal">명</span>
            </label>
            <div className="flex flex-col gap-2.5">
              <label className={chk}>
                <input type="checkbox" className={box} checked={s.office} onChange={(e) => up({ office: e.target.checked })} />
                사무직에 종사하는 근로자만 사용하는 사업장
              </label>
              <label className={chk}>
                <input type="checkbox" className={box} checked={s.b22} onChange={(e) => up({ b22: e.target.checked })} />
                고용노동부장관이 보건관리가 특히 필요하다고 고시한 유해물질 제조·사용 사업 (시행령 별표 5 제22호)
              </label>
              <label className={chk}>
                <input type="checkbox" className={box} checked={s.act1} onChange={(e) => up({ act1: e.target.checked })} />
                광산안전법·원자력안전법·항공안전법·선박안전법 적용 사업 (시행령 별표 1 제1호)
              </label>
            </div>
          </>
        ) : (
          <>
            <label className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
              공사금액
              <input type="number" inputMode="decimal" min={0} className="field w-[130px] text-right font-normal" value={s.amt} onChange={(e) => up({ amt: e.target.value })} />
              <span className="font-normal">억 원</span>
            </label>
            <label className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
              상시근로자 수
              <input type="number" inputMode="numeric" min={0} className="field w-[120px] text-right font-normal" value={s.bn} onChange={(e) => up({ bn: e.target.value })} />
              <span className="font-normal">명 (보건관리자, 산업보건의 판정에 씁니다)</span>
            </label>
            <div className="flex flex-col gap-2.5">
              <label className={chk}>
                <input type="checkbox" className={box} checked={s.civil} onChange={(e) => up({ civil: e.target.checked })} />
                토목공사업 (건설산업기본법 시행령 별표 1의 종합공사 가운데 토목공사업)
              </label>
              <label className={chk}>
                <input type="checkbox" className={box} checked={s.sub} onChange={(e) => up({ sub: e.target.checked })} />
                관계수급인 (도급받아 시공하는 쪽)
              </label>
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { setS(build ? EXAMPLE_B : EXAMPLE); setCopied(false); }} className={seg(false)}>{build ? "예시 보기 (900억 원 공사)" : "예시 보기 (금속가공 320명)"}</button>
          <button type="button" onClick={() => { setS({ ...EMPTY, mode: s.mode }); setCopied(false); }} className={seg(false)}>모두 지우기</button>
        </div>
      </section>

      <section id="result" className="card print-only-area flex scroll-mt-20 flex-col gap-3 p-5" aria-live="polite">
        <h2 className="m-0 text-[18px] font-extrabold">2. 선임 판정{!VERIFIED && <Unverified />}</h2>
        {rows.length === 0 ? (
          <p className="m-0 text-[15px] text-muted">{build ? "공사금액을 넣으면 결과가 나옵니다." : "업종과 상시근로자 수를 넣으면 결과가 나옵니다."}</p>
        ) : (
          <>
            <p className="m-0 text-[15px] font-bold">{title}</p>
            <ul className="m-0 flex list-none flex-col p-0">
              {rows.map((r) => (
                <li key={r.role} className="flex flex-col gap-1 border-t border-line-soft py-3 sm:flex-row sm:gap-4">
                  <span className="flex shrink-0 items-baseline justify-between gap-3 sm:w-[230px] sm:flex-col sm:justify-start sm:gap-0.5">
                    <b className="text-[15px]">{r.role}</b>
                    <b className={`text-[17px] ${TONE[r.status]}`}>{r.head}</b>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 text-[15px] leading-relaxed">
                    {r.lines.map((t) => <span key={t}>{t}</span>)}
                    <span className="text-[13px] text-muted">{r.ref}</span>
                  </span>
                </li>
              ))}
            </ul>
            {!build && ind?.note && <p className="m-0 rounded-md bg-[#f3f5f6] px-3 py-2.5 text-[14px] leading-relaxed">{ind.note}</p>}
            <p className="m-0 text-[13px] leading-relaxed text-muted">
              산업안전보건법 시행령 {CHECKED} 시행본의 별표를 옮긴 참고용 결과입니다. {!VERIFIED && "운영자 확인 전이라 ‘검증 전’ 표시를 붙였습니다. "}업종 분류와 상시근로자 수 산정은 사업장마다 다를 수 있으니 관할 지방고용노동관서에 확인하세요.
            </p>
          </>
        )}
        <div className="no-print flex flex-wrap gap-2 pt-1">
          {rows.length > 0 && (
            <>
              <button type="button" onClick={copy} className="min-h-[44px] cursor-pointer rounded-md bg-ink px-[18px] text-[15px] font-bold text-white">{copied ? "복사했습니다" : "결과 복사"}</button>
              <button type="button" onClick={() => window.print()} className="min-h-[44px] cursor-pointer rounded-md border border-ink bg-white px-[18px] text-[15px] font-bold text-ink">인쇄</button>
            </>
          )}
          <Link href="/tools/fine/" className="inline-flex min-h-[44px] items-center rounded-md border border-ink px-[18px] text-[15px] font-bold text-ink hover:no-underline">미선임 과태료 계산하기</Link>
        </div>
      </section>
    </>
  );
}
