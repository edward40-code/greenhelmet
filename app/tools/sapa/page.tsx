import type { Metadata } from "next";
import Link from "next/link";
import ToolShell from "@/components/ToolShell";
import { Info, INFO_LINKS, INFO_UL, Rows } from "@/components/ToolInfo";
import { DUTIES } from "./data";
import Sapa from "./Sapa";

export const metadata: Metadata = {
  title: "중대재해처벌법 점검 (적용 여부, 경영책임자 의무 17가지 반기 점검)",
  description: "상시 근로자 수와 몇 가지 질문으로 중대재해처벌법 적용 여부와 전담 조직 의무를 확인하고, 시행령 제4조·제5조의 경영책임자 의무 17가지를 이행·미흡으로 점검합니다.",
  alternates: { canonical: "/tools/sapa/" },
};

const th = "border border-line px-3 py-2 text-left font-bold";
const td = "border border-line px-3 py-2 align-top";
const HALF = DUTIES.filter((d) => d.half);

export default function Page() {
  return (
    <ToolShell title="중대재해처벌법 점검" width={900} desc="적용 여부와 경영책임자 의무 17가지">
      <Sapa />

      <Info title="적용 대상과 중대산업재해">
        <Rows
          rows={[
            ["적용 대상", "상시 근로자 5명 이상인 사업 또는 사업장 (법 제3조)"],
            ["중대산업재해", "사망자 1명 이상, 같은 사고로 6개월 이상 치료가 필요한 부상자 2명 이상, 같은 유해요인으로 직업성 질병자가 1년 이내 3명 이상 (법 제2조제2호)"],
          ]}
        />
      </Info>

      <Info title="처벌">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-[15px] leading-relaxed">
            <thead><tr><th className={th}>결과</th><th className={th}>사업주·경영책임자등</th><th className={th}>법인·기관</th></tr></thead>
            <tbody>
              <tr><td className={td}>사망자 1명 이상</td><td className={td}>1년 이상의 징역 또는 10억 원 이하의 벌금 (함께 부과 가능)</td><td className={td}>50억 원 이하의 벌금</td></tr>
              <tr><td className={td}>부상자 2명 이상, 직업성 질병자 3명 이상</td><td className={td}>7년 이하의 징역 또는 1억 원 이하의 벌금</td><td className={td}>10억 원 이하의 벌금</td></tr>
            </tbody>
          </table>
        </div>
        <ul className={INFO_UL}>
          <li>형이 확정된 뒤 5년 안에 다시 저지르면 2분의 1까지 가중합니다 (법 제6조제3항).</li>
          <li>법인·기관이 상당한 주의와 감독을 게을리하지 않았으면 벌금형을 과하지 않습니다 (법 제7조).</li>
          <li>중대산업재해가 난 법인·기관의 경영책임자등이 안전보건교육을 정당한 사유 없이 받지 않으면 5천만 원 이하의 과태료입니다 (법 제8조).</li>
        </ul>
      </Info>

      <Info title={`반기마다 점검하는 항목 ${HALF.length}가지`}>
        <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed">
          {HALF.map((d) => (
            <li key={d.id}>{d.text} <span className="text-[13px] text-muted">{d.law}</span></li>
          ))}
        </ol>
        <div className={INFO_LINKS}>
          <Link href="/library/sapa-half-year-set/">반기 점검 양식 세트 →</Link>
          <Link href="/reports/2026-12-11-sapa-1-basics/">누구에게 무엇을 요구하는 법인가 →</Link>
          <Link href="/reports/2026-12-11-sapa-2-after-accident/">중대산업재해가 나면 →</Link>
          <Link href="/reports/2026-12-11-sapa-3-contractor/">도급·용역·위탁을 줄 때 →</Link>
          <Link href="/reports/2026-12-11-sapa-4-small-business/">5~49명 사업장 →</Link>
        </div>
      </Info>
    </ToolShell>
  );
}
