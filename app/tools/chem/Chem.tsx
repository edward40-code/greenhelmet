"use client";

// 근거(2026-12-02 대조):
//  - 표2~표11, 표21: 한국산업안전보건공단 「위험성평가 지침 해설서」(2020) 부록 화학물질 위험성평가(곱셈법) 예시
//  - 기법 선택: 사업장 위험성평가에 관한 지침(고용노동부고시 제2026-73호) 제9조, 판단 기준은 제11조
//  - CAS 번호별 유해·위험문구·성상: 화학물질의 분류 및 표시 등에 관한 규정(화학물질안전원고시 제2026-17호) 별표 4 → content/ghs.json (scripts/make_ghs.py)
//  - CAS 번호별 노출기준·CMR: 화학물질 및 물리적 인자의 노출기준(고용노동부고시 제2020-48호) 별표 1 → content/oel.json (scripts/make_oel.py)

import { useEffect, useRef, useState } from "react";
import ghsData from "@/content/ghs.json";
import oelData from "@/content/oel.json";
import { parseMsds, pdfText } from "@/lib/msds";
import { BASE_PATH } from "@/lib/site";
import { buildXlsx, downloadBlob, XS, type XRow } from "@/lib/xlsx";

type Sub = {
  id: number;
  name: string;
  cas: string;
  form: "dust" | "vapor";
  amount: "" | "1" | "2" | "3";
  dusty: "" | "1" | "2" | "3";
  bp: string;
  temp: string;
  vent: "0" | "1" | "2";
  d1: boolean;
  meas: string;
  oel: string;
  cmr: boolean;
  hcodes: string;
  src: string;
};

const blank = (id: number): Sub => ({ id, name: "", cas: "", form: "vapor", amount: "", dusty: "", bp: "", temp: "20", vent: "0", d1: false, meas: "", oel: "", cmr: false, hcodes: "", src: "" });

const KEY = "gh-chem-v1";
const num = (v: string) => (v.trim() === "" ? NaN : parseFloat(v));

// 표7 하루 취급량 × 비산성/휘발성
const DUST: Record<number, Record<number, number>> = { 3: { 3: 4, 2: 4, 1: 2 }, 2: { 3: 3, 2: 3, 1: 2 }, 1: { 3: 2, 2: 1, 1: 1 } };
const VAPOR: Record<number, Record<number, number>> = { 3: { 3: 4, 2: 3, 1: 2 }, 2: { 3: 3, 2: 3, 1: 2 }, 1: { 3: 2, 2: 2, 1: 1 } };

// 표11 유해·위험문구 (조합 문구는 구성 문구 중 높은 등급과 같다)
const CMR_H = ["H340", "H341", "H350", "H351", "H360", "H361"];
const H4 = ["H300", "H310", "H330", "H334", "H372", ...CMR_H];
const H3 = ["H301", "H311", "H331", "H314", "H317", "H318", "H335", "H373"];
const H2 = ["H302", "H312", "H332"];

type OelRow = { no: number; ko: string; en: string; ref?: string; tp?: string; tm?: string; sp?: string; sm?: string; note?: string; cas?: string[]; cmr?: string[] };
const OEL = oelData as { source: string; rows: OelRow[] };
const BY_CAS = new Map<string, OelRow>();
const BY_NAME = new Map<string, OelRow>();
for (const r of OEL.rows) {
  r.cas?.forEach((c) => BY_CAS.has(c) || BY_CAS.set(c, r));
  BY_NAME.set(r.ko.replace(/\s/g, ""), r);
}
function lookup(s: Pick<Sub, "cas" | "name">): OelRow | undefined {
  let r = s.cas.trim() ? BY_CAS.get(s.cas.trim()) : BY_NAME.get(s.name.replace(/\s/g, ""));
  if (r?.ref) r = BY_NAME.get(r.ref.replace(/\s/g, "")) ?? r;
  return r;
}
const GHS = ghsData as unknown as { source: string; rows: Record<string, [string, string, "d" | "v" | ""]> };
const ghsOf = (cas: string) => GHS.rows[cas.trim()];
/** CAS 번호로 채울 값: 이름, 유해·위험문구, 발생 형태, 노출기준 */
function fillOf(cas: string, form: Sub["form"] = "vapor"): Partial<Sub> {
  const t = lookup({ cas, name: "" }), g = ghsOf(cas);
  const p: Partial<Sub> = {};
  if (t || g) p.name = t?.ko ?? g![0];
  if (g) {
    p.hcodes = g[1];
    if (g[2]) p.form = g[2] === "d" ? "dust" : "vapor";
  }
  // 고시 비고의 호흡성·흡입성·흄·분진 표기는 분진·흄
  if (!p.form && t?.note && /호흡성|흡입성|흄|분진/.test(t.note)) p.form = "dust";
  p.oel = autoOel({ cas, name: "", form: p.form ?? form });
  return p;
}
const first = (v?: string) => (v && !/^C/i.test(v.trim()) ? parseFloat(v.replace(/,/g, "")) : NaN);

type Oel = { v: number; unit: "ppm" | "mg"; from: string } | null;
/** 직접 넣은 값이 먼저, 없으면 고시 별표 1 (발생형태에 맞는 단위를 먼저 고른다) */
function tableOel(s: Pick<Sub, "cas" | "name" | "form">): Oel {
  const r = lookup(s);
  if (!r) return null;
  const p = first(r.tp), m = first(r.tm);
  if (s.form === "dust") return m > 0 ? { v: m, unit: "mg", from: "고시" } : p > 0 ? { v: p, unit: "ppm", from: "고시" } : null;
  return p > 0 ? { v: p, unit: "ppm", from: "고시" } : m > 0 ? { v: m, unit: "mg", from: "고시" } : null;
}
const autoOel = (s: Pick<Sub, "cas" | "name" | "form">) => String(tableOel(s)?.v ?? "");
function oelOf(s: Sub): Oel {
  const t = tableOel(s);
  const own = num(s.oel);
  if (own > 0) return { v: own, unit: t?.unit ?? (s.form === "dust" ? "mg" : "ppm"), from: "입력" };
  return t;
}
const U = { ppm: "ppm", mg: "㎎/㎥" } as const;
const has = (v?: string) => /\d/.test(v ?? "");
const lim = (k: string, p?: string, m?: string) => (has(p) || has(m) ? ` · ${k} ${[has(p) && `${p}ppm`, has(m) && `${m}㎎/㎥`].filter(Boolean).join(" / ")}` : "");

const AMOUNT = [
  { v: "1", t: "g·㎖ 단위" },
  { v: "2", t: "㎏·ℓ 단위" },
  { v: "3", t: "ton·㎥ 단위" },
] as const;
const DUSTY = [
  { v: "3", t: "고 · 먼지 구름" },
  { v: "2", t: "중 · 보이나 곧 가라앉음" },
  { v: "1", t: "저 · 거의 안 보임" },
] as const;
const VENT = [
  { v: "0", t: "그 밖의 상태" },
  { v: "1", t: "국소배기장치" },
  { v: "2", t: "원격조작·완전밀폐" },
] as const;

type Grade = { lv: number; by: string } | null;

function codes(s: string) {
  return Array.from(new Set((s.toUpperCase().match(/H\d{3}/g) ?? [])));
}

function exposure(s: Sub): Grade {
  if (s.d1) return { lv: 4, by: "직업병 유소견자(D1)" };
  const ol = oelOf(s);
  const m = num(s.meas), o = ol?.v ?? NaN;
  if (m >= 0 && o > 0) {
    const p = (m / o) * 100;
    const lv = p > 100 ? 4 : p > 50 ? 3 : p > 10 ? 2 : 1;
    return { lv, by: `측정결과 ${Math.round(p * 10) / 10}%` };
  }
  if (!s.amount) return null;
  const a = Number(s.amount);
  let c = 0;
  let what = "";
  if (s.form === "dust") {
    if (!s.dusty) return null;
    c = Number(s.dusty);
    what = `비산성 ${["", "저", "중", "고"][c]}`;
  } else {
    const bp = num(s.bp), x = num(s.temp);
    if (!Number.isFinite(bp) || !Number.isFinite(x)) return null;
    c = bp < 2 * x + 10 ? 3 : bp <= 5 * x + 50 ? 2 : 1;
    what = `휘발성 ${["", "저", "중", "고"][c]}`;
  }
  const raw = (s.form === "dust" ? DUST : VAPOR)[a][c];
  const lv = Math.max(1, raw - Number(s.vent));
  return { lv, by: `취급량 ${["", "소", "중", "대"][a]} · ${what}${s.vent !== "0" ? ` · 환기 −${s.vent}` : ""}` };
}

function hazard(s: Sub): Grade {
  const hs = codes(s.hcodes);
  const cmrH = hs.filter((h) => CMR_H.includes(h));
  const cmrT = lookup(s)?.cmr ?? [];
  if (s.cmr || cmrH.length || cmrT.length) return { lv: 4, by: `CMR${cmrT.length ? ` (${cmrT.join(", ")})` : cmrH.length ? ` (${cmrH.join(", ")})` : ""}` };
  // 표10: 분진은 ㎎/㎥, 증기는 ppm 노출기준만. 단위가 맞지 않으면 유해·위험문구로 간다
  const ol = oelOf(s);
  if (ol && ol.unit === (s.form === "dust" ? "mg" : "ppm")) {
    const t = s.form === "dust" ? [0.01, 0.1, 1, 10] : [0.5, 5, 50, 500];
    if (ol.v <= t[3]) {
      const lv = ol.v <= t[0] ? 4 : ol.v <= t[1] ? 3 : ol.v <= t[2] ? 2 : 1;
      return { lv, by: `노출기준 ${ol.v}${U[ol.unit]}` };
    }
  }
  if (!hs.length) return null;
  const lv = Math.max(...hs.map((h) => (H4.includes(h) ? 4 : H3.includes(h) ? 3 : H2.includes(h) ? 2 : 1)));
  return { lv, by: hs.join(", ") };
}

function decide(s: Sub, e: Grade, h: Grade) {
  if (!e || !h) return null;
  const r = e.lv * h.lv;
  if (r >= 12) return { r, level: "매우 높음", ok: "허용 불가능", fix: "즉시 개선", rank: 4 };
  if (r >= 5) return { r, level: "높음", ok: "허용 불가능", fix: "가능한 한 빨리 개선", rank: 3 };
  if (r >= 3) {
    const no = r === 4 && ((e.lv === 4 && s.d1) || (h.lv === 4 && h.by.startsWith("CMR")));
    return { r, level: "보통", ok: no ? "허용 불가능" : "허용 가능", fix: "연간계획에 따라 개선", rank: 2 };
  }
  return { r, level: "낮음", ok: "허용 가능", fix: "필요에 따라 개선", rank: 1 };
}

const pill = (on: boolean) =>
  `inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center rounded-md border px-2.5 text-[14px] ${
    on ? "border-accent bg-accent font-bold text-white" : "border-line bg-white text-ink hover:border-ink"
  }`;
const lvCls = (rank?: number) => (rank && rank >= 3 ? "font-extrabold text-danger" : rank === 2 ? "font-bold text-ink" : "text-muted");

export default function Chem() {
  const [site, setSite] = useState("");
  const [date, setDate] = useState("");
  const [subs, setSubs] = useState<Sub[]>([blank(1)]);
  const [ready, setReady] = useState(false);
  const [pdfMsg, setPdfMsg] = useState("");
  const pdfRef = useRef<HTMLInputElement>(null);

  async function onPdf(files: FileList | null) {
    if (!files?.length) return;
    setPdfMsg("읽는 중");
    const added: Sub[] = [];
    const msgs: string[] = [];
    for (const f of Array.from(files)) {
      try {
        const text = await pdfText(f, BASE_PATH);
        if (text.replace(/\s/g, "").length < 200) {
          msgs.push(`${f.name} · 글자가 없는 PDF`);
          continue;
        }
        const m = parseMsds(text);
        const prod = m.product || f.name.replace(/\.pdf$/i, "");
        const list = m.cas.length ? m.cas : [""];
        for (const c of list) {
          const f = c ? fillOf(c) : {};
          const form = m.form || f.form || "vapor";
          added.push({ ...blank(0), name: f.name ?? (m.cas.length ? "" : prod), cas: c, form, bp: m.bp, hcodes: m.hcodes.join(" ") || f.hcodes || "", oel: autoOel({ cas: c, name: "", form }), src: prod });
        }
        msgs.push(`${f.name} · 성분 ${m.cas.length}개`);
      } catch {
        msgs.push(`${f.name} · 읽을 수 없는 파일`);
      }
    }
    setSubs((o) => {
      const keep = o.filter((x) => x.name || x.cas || x.hcodes || x.amount);
      let id = Math.max(0, ...keep.map((x) => x.id));
      const next = [...keep, ...added.map((a) => ({ ...a, id: ++id }))];
      return next.length ? next : [blank(1)];
    });
    setPdfMsg(msgs.join(" / "));
    if (pdfRef.current) pdfRef.current.value = "";
  }

  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (v?.subs?.length) {
        setSubs(v.subs.map((x: Sub, i: number) => ({ ...blank(i + 1), ...x, id: i + 1 })));
        setSite(v.site ?? "");
        setDate(v.date ?? "");
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ site, date, subs }));
    } catch {}
  }, [ready, site, date, subs]);

  const up = (id: number, p: Partial<Sub>) => setSubs((o) => o.map((s) => (s.id === id ? { ...s, ...p } : s)));
  // 발생 형태를 바꾸면 자동으로 채운 노출기준도 그 형태의 단위 값으로
  const setForm = (s: Sub, form: Sub["form"]) => up(s.id, !s.oel.trim() || s.oel === autoOel(s) ? { form, oel: autoOel({ ...s, form }) } : { form });
  function reset() {
    if ((site || date || subs.some((x) => x.name || x.cas || x.hcodes || x.amount)) && !window.confirm("입력한 내용을 모두 지울까요?")) return;
    setSite("");
    setDate("");
    setSubs([blank(1)]);
    setPdfMsg("");
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
  }
  const rows = subs.map((s) => {
    const e = exposure(s), h = hazard(s);
    return { s, e, h, d: decide(s, e, h), t: s.cas.trim() || s.name.trim() ? lookup(s) : undefined, g: s.cas.trim() ? ghsOf(s.cas) : undefined, ol: oelOf(s) };
  });
  const done = rows.filter((x) => x.d && (x.s.name.trim() || x.s.cas.trim()));

  function exportXlsx() {
    const head = ["번호", "물질명", "CAS 번호", "노출수준", "노출수준 근거", "유해성", "유해성 근거", "위험성", "등급", "허용 여부", "개선 시기", "자료"];
    const x: XRow[] = [
      { cells: [{ v: "화학물질 위험성평가표", s: XS.title }], h: 26 },
      { cells: [`사업장: ${site}`, null, null, null, `평가일: ${date}`] },
      { cells: head, s: XS.head, h: 22 },
      ...done.map(({ s, e, h, d }, i) => ({
        cells: [{ v: i + 1, s: XS.center }, s.name || s.cas, s.cas, { v: e!.lv, s: XS.center }, e!.by, { v: h!.lv, s: XS.center }, h!.by, { v: d!.r, s: XS.center }, { v: d!.level, s: XS.center }, { v: d!.ok, s: XS.center }, d!.fix, s.src ? `MSDS · ${s.src}` : ""],
        s: XS.box,
        h: 30,
      })),
      { cells: [] },
      { cells: [{ v: "위험성 = 노출수준(1~4) × 유해성(1~4) · 12~16 매우 높음(즉시 개선) · 5~11 높음(가능한 한 빨리 개선) · 3~4 보통(연간계획에 따라 개선, 직업병 유소견자 또는 CMR로 4가 된 경우 허용 불가능) · 1~2 낮음", s: XS.note }], h: 30 },
      { cells: [{ v: "근거: 한국산업안전보건공단 「위험성평가 지침 해설서」(2020) 화학물질 위험성평가 곱셈법 예시 · 평가 기법은 사업장 위험성평가에 관한 지침 제9조에 따라 사업장이 선택", s: XS.note }], h: 30 },
      { cells: [{ v: "노출기준·CMR: 화학물질 및 물리적 인자의 노출기준(고용노동부고시 제2020-48호) 별표 1 · 유해·위험문구: 화학물질의 분류 및 표시 등에 관한 규정(화학물질안전원고시 제2026-17호) 별표 4 또는 MSDS", s: XS.note }], h: 22 },
    ];
    const n = x.length;
    const blob = buildXlsx([{ name: "화학물질 위험성평가", cols: [6, 20, 13, 8, 26, 8, 26, 8, 10, 11, 18, 20], rows: x, merges: ["A1:L1", `A${n - 2}:L${n - 2}`, `A${n - 1}:L${n - 1}`, `A${n}:L${n}`], landscape: true }]);
    downloadBlob(blob, `화학물질_위험성평가_${date || new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <>
      <style>{"@media print{@page{size:A4 landscape;margin:16mm 12mm}}"}</style>
      <section aria-label="기본 정보" className="card no-print flex flex-col gap-3 px-5 py-[18px]">
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))" }}>
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">사업장<input className="field font-normal" value={site} onChange={(e) => setSite(e.target.value)} /></label>
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">평가일<input type="date" className="field font-normal" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => pdfRef.current?.click()} className="min-h-[46px] cursor-pointer rounded-md border border-ink bg-white px-5 text-[15px] font-bold text-ink">MSDS PDF 올리기</button>
          <input ref={pdfRef} type="file" accept=".pdf,application/pdf" multiple onChange={(e) => onPdf(e.target.files)} className="hidden" aria-label="MSDS PDF 파일" />
          {pdfMsg && <span className="text-[14px] text-muted" role="status">{pdfMsg}</span>}
        </div>
      </section>

      {rows.map(({ s, e, h, d, t, g, ol }, i) => (
        <section key={s.id} aria-label={`물질 ${i + 1}`} className="card no-print flex flex-col gap-3.5 px-5 py-[18px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[16px] font-extrabold">물질 {i + 1}{s.src && <span className="ml-2 text-[14px] font-normal text-muted">MSDS · {s.src}</span>}</h2>
            {subs.length > 1 && (
              <button type="button" onClick={() => setSubs((o) => o.filter((x) => x.id !== s.id))} className="cursor-pointer border-0 bg-transparent text-[14px] text-muted underline">빼기</button>
            )}
          </div>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))" }}>
            <label className="flex flex-col gap-1.5 text-[14px] font-bold">물질명<input className="field font-normal" placeholder="예: 톨루엔" value={s.name} onChange={(ev) => up(s.id, { name: ev.target.value })} /></label>
            <label className="flex flex-col gap-1.5 text-[14px] font-bold">CAS 번호<input className="field font-normal" placeholder="예: 108-88-3" value={s.cas} onChange={(ev) => {
              const cas = ev.target.value;
              const old = fillOf(s.cas, s.form), nw = fillOf(cas, s.form);
              const p: Partial<Sub> = { cas };
              if (!s.name.trim() || s.name === old.name) p.name = nw.name ?? "";
              if (!s.hcodes.trim() || s.hcodes === old.hcodes) p.hcodes = nw.hcodes ?? "";
              if (nw.form) p.form = nw.form;
              if (!s.oel.trim() || s.oel === old.oel) p.oel = nw.oel ?? "";
              up(s.id, p);
            }} /></label>
          </div>
          {g && (
            <p className="m-0 text-[14px]">
              분류표시 목록 {g[0]} · {g[1]}
            </p>
          )}
          {t ? (
            <p className="m-0 text-[14px]">
              노출기준 고시 별표 1 제{t.no}호 {t.ko}
              {lim("TWA", t.tp, t.tm)}
              {lim("STEL", t.sp, t.sm)}
              {t.note?.replace(/\[[^\]]*\]/g, "").trim() && ` · ${t.note.replace(/\[[^\]]*\]/g, "").trim()}`}
            </p>
          ) : (
            (s.cas.trim() || s.name.trim()) && <p className="m-0 text-[14px] text-muted">노출기준 고시 별표 1에 없음{!g && s.cas.trim() ? " · 분류표시 목록에 없음" : ""}</p>
          )}
          <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="발생 형태">
            <span className="mr-1 text-[14px] font-bold">발생 형태</span>
            <button type="button" aria-pressed={s.form === "vapor"} onClick={() => setForm(s, "vapor")} className={pill(s.form === "vapor")}>가스·증기·미스트</button>
            <button type="button" aria-pressed={s.form === "dust"} onClick={() => setForm(s, "dust")} className={pill(s.form === "dust")}>분진·흄</button>
          </span>

          <h3 className="m-0 border-b border-line pb-1.5 text-[15px] font-extrabold">노출수준 {e && <span className="text-accent-dark">{e.lv}</span>}</h3>
          <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={s.d1} onChange={(ev) => up(s.id, { d1: ev.target.checked })} />직업병 유소견자(D1) 발생</label>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))" }}>
            <label className="flex flex-col gap-1.5 text-[14px] font-bold">작업환경측정결과 ({U[ol?.unit ?? (s.form === "dust" ? "mg" : "ppm")]})<input type="number" inputMode="decimal" className="field font-normal" value={s.meas} onChange={(ev) => up(s.id, { meas: ev.target.value })} /></label>
            <label className="flex flex-col gap-1.5 text-[14px] font-bold">노출기준 TWA ({U[ol?.unit ?? (s.form === "dust" ? "mg" : "ppm")]})<input type="number" inputMode="decimal" className="field font-normal" value={s.oel} onChange={(ev) => up(s.id, { oel: ev.target.value })} /></label>
          </div>
          <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="하루 취급량">
            <span className="mr-1 text-[14px] font-bold">하루 취급량</span>
            {AMOUNT.map((o) => <button key={o.v} type="button" aria-pressed={s.amount === o.v} onClick={() => up(s.id, { amount: o.v })} className={pill(s.amount === o.v)}>{o.t}</button>)}
          </span>
          {s.form === "dust" ? (
            <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="비산성">
              <span className="mr-1 text-[14px] font-bold">비산성</span>
              {DUSTY.map((o) => <button key={o.v} type="button" aria-pressed={s.dusty === o.v} onClick={() => up(s.id, { dusty: o.v })} className={pill(s.dusty === o.v)}>{o.t}</button>)}
            </span>
          ) : (
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))" }}>
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">끓는점 (℃)<input type="number" inputMode="decimal" className="field font-normal" value={s.bp} onChange={(ev) => up(s.id, { bp: ev.target.value })} /></label>
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">사용 온도 (℃)<input type="number" inputMode="decimal" className="field font-normal" value={s.temp} onChange={(ev) => up(s.id, { temp: ev.target.value })} /></label>
            </div>
          )}
          <span className="flex flex-wrap items-center gap-1.5" role="group" aria-label="밀폐·환기">
            <span className="mr-1 text-[14px] font-bold">밀폐·환기</span>
            {VENT.map((o) => <button key={o.v} type="button" aria-pressed={s.vent === o.v} onClick={() => up(s.id, { vent: o.v })} className={pill(s.vent === o.v)}>{o.t}</button>)}
          </span>

          <h3 className="m-0 border-b border-line pb-1.5 text-[15px] font-extrabold">유해성 {h && <span className="text-accent-dark">{h.lv}</span>}</h3>
          <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={s.cmr} onChange={(ev) => up(s.id, { cmr: ev.target.checked })} />발암성·생식세포 변이원성·생식독성 (1A·1B·2)</label>
          <label className="flex flex-col gap-1.5 text-[14px] font-bold">MSDS 유해·위험문구<input className="field font-normal" placeholder="예: H225 H304 H315 H336 H361d H373" value={s.hcodes} onChange={(ev) => up(s.id, { hcodes: ev.target.value })} /></label>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-md bg-[#f4f7f5] px-3.5 py-2.5 text-[15px]">
            {d ? (
              <>
                <span>위험성 <b className="text-[20px]">{d.r}</b></span>
                <span className={lvCls(d.rank)}>{d.level}</span>
                <span>{d.ok}</span>
                <span>{d.fix}</span>
              </>
            ) : (
              <span className="text-muted">노출수준 {e ? e.lv : "-"} × 유해성 {h ? h.lv : "-"}</span>
            )}
          </div>
        </section>
      ))}

      <section aria-label="내려받기" className="card no-print flex flex-wrap items-center gap-2 px-5 py-[18px]">
        <button type="button" onClick={() => setSubs((o) => [...o, blank(Math.max(...o.map((x) => x.id)) + 1)])} className="min-h-[46px] cursor-pointer rounded-md border border-ink bg-white px-5 text-[15px] font-bold text-ink">물질 추가</button>
        <button type="button" onClick={reset} className="min-h-[46px] cursor-pointer rounded-md border border-line bg-white px-5 text-[15px] font-bold text-muted">초기화</button>
        <button type="button" disabled={!done.length} onClick={exportXlsx} className="min-h-[46px] cursor-pointer rounded-md bg-accent px-5 text-[15px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">엑셀 내려받기</button>
        <button type="button" disabled={!done.length} onClick={() => window.print()} className="min-h-[46px] cursor-pointer rounded-md bg-ink px-5 text-[15px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">인쇄·PDF</button>
      </section>

      <section aria-label="판단 기준" className="card no-print flex flex-col gap-2 px-5 py-[18px] text-[14px]">
        <h2 className="m-0 text-[16px] font-extrabold">판단 기준</h2>
        <table className="border-collapse text-[14px]">
          <tbody>
            <tr><th className="border border-line px-2 py-1 text-left">노출수준</th><td className="border border-line px-2 py-1">직업병 유소견자 → 측정결과(노출기준 대비 10%·50%·100%) → 하루 취급량 × 비산성·휘발성 − 밀폐·환기 (최소 1)</td></tr>
            <tr><th className="border border-line px-2 py-1 text-left">유해성</th><td className="border border-line px-2 py-1">CMR → 노출기준(분진 0.01·0.1·1·10㎎/㎥, 증기 0.5·5·50·500ppm) → 유해·위험문구</td></tr>
            <tr><th className="border border-line px-2 py-1 text-left">위험성</th><td className="border border-line px-2 py-1">노출수준 × 유해성: 12~16 매우 높음 · 5~11 높음 · 3~4 보통 · 1~2 낮음</td></tr>
          </tbody>
        </table>
        <p className="m-0 text-muted">한국산업안전보건공단 「위험성평가 지침 해설서」(2020) 화학물질 위험성평가 예시 · 기법은 사업장이 선택 (사업장 위험성평가에 관한 지침 제9조)</p>
        <p className="m-0 text-muted">노출기준·CMR: 화학물질 및 물리적 인자의 노출기준(고용노동부고시 제2020-48호) 별표 1</p>
        <p className="m-0 text-muted">유해·위험문구: 화학물질의 분류 및 표시 등에 관한 규정(화학물질안전원고시 제2026-17호) 별표 4 분류표시 목록</p>
      </section>

      {done.length > 0 && (
        <section aria-label="인쇄용 표" className="print-only">
          <h2 className="text-[18px] font-extrabold">화학물질 위험성평가표</h2>
          <p className="text-[13px]">사업장: {site} · 평가일: {date}</p>
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr>{["번호", "물질명", "CAS", "노출수준", "유해성", "위험성", "등급", "개선 시기"].map((t) => <th key={t} className="border border-ink px-1 py-1">{t}</th>)}</tr>
            </thead>
            <tbody>
              {done.map(({ s, e, h, d }, i) => (
                <tr key={s.id}>
                  <td className="border border-ink px-1 py-1 text-center">{i + 1}</td>
                  <td className="border border-ink px-1 py-1">{s.name || s.cas}</td>
                  <td className="border border-ink px-1 py-1">{s.cas}</td>
                  <td className="border border-ink px-1 py-1">{e!.lv} · {e!.by}</td>
                  <td className="border border-ink px-1 py-1">{h!.lv} · {h!.by}</td>
                  <td className="border border-ink px-1 py-1 text-center">{d!.r}</td>
                  <td className="border border-ink px-1 py-1 text-center">{d!.level}</td>
                  <td className="border border-ink px-1 py-1">{d!.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
