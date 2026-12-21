import type { ReactNode } from "react";

/** 도구 아래에 붙는 설명 칸 (계산 기준, 근거, 관련 자료). 인쇄할 때는 빠진다 */
export function Info({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="no-print card flex flex-col gap-3 p-5">
      <h2 className="m-0 text-[18px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}
export const INFO_UL = "m-0 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed";
export const INFO_LINKS = "flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-bold";
export const INFO_FOOT = "m-0 text-[13px] leading-relaxed text-muted";

/** 왼쪽 굵은 말, 오른쪽 설명으로 된 줄 */
export function Rows({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="m-0 flex flex-col text-[15px] leading-relaxed">
      {rows.map(([k, v], i) => (
        <div key={i} className="flex flex-col gap-0.5 border-t border-line-soft py-2.5 first:border-t-0 first:pt-0 sm:flex-row sm:gap-4">
          <dt className="shrink-0 font-bold sm:w-[220px]">{k}</dt>
          <dd className="m-0 min-w-0 flex-1">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
