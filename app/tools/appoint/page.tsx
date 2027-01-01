import type { Metadata } from "next";
import Link from "next/link";
import ToolShell from "@/components/ToolShell";
import { Info, INFO_FOOT, INFO_LINKS, INFO_UL, Rows } from "@/components/ToolInfo";
import { Unverified } from "@/components/ui";
import Appoint from "./Appoint";
import { ALL, BUILD, CHECKED, CHIEF, COMMITTEE, ETC, HEALTH, SAFETY, VERIFIED } from "./data";

export const metadata: Metadata = {
  title: "안전관리자·보건관리자 선임 판정기 (업종·상시근로자 수별 선임 대상과 인원)",
  description: "업종과 상시근로자 수를 넣으면 안전보건관리책임자, 관리감독자, 안전관리자, 보건관리자, 안전보건관리담당자, 산업보건의, 산업안전보건위원회 대상 여부와 인원을 알려 줍니다. 건설업은 공사금액으로 판정합니다. 산업안전보건법 시행령 별표 2·3·5·9 기준.",
  alternates: { canonical: "/tools/appoint/" },
};

const th = "border border-line px-3 py-2 text-left font-bold";
const td = "border border-line px-3 py-2 align-top";
const num = (v: number) => v.toLocaleString("ko-KR");
const names = (field: "c" | "s" | "h" | "k", key: string) =>
  ALL.filter((x) => !x.exempt && x.id !== "etc" && x[field]?.split(":")[0] === key).map((x) => x.name).join(", ");
const bands = (b: { min: number; max?: number; n: number }[]) =>
  b.map((x) => `${num(x.min)}명 이상${x.max ? ` ${num(x.max)}명 미만` : ""} ${x.n}명 이상`).join(" / ");

function Staff({ title, table, field, byl }: { title: string; table: typeof SAFETY; field: "s" | "h"; byl: string }) {
  return (
    <Info title={title}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-[14px] leading-relaxed">
          <thead>
            <tr className="bg-[#f3f5f6]"><th className={th}>업종</th><th className={`${th} w-[38%]`}>상시근로자 수와 인원</th></tr>
          </thead>
          <tbody>
            {Object.entries(table).map(([k, r]) => (
              <tr key={k}>
                <td className={td}>{names(field, k)}<span className="block text-[13px] text-muted">{byl} {r.ref}</span></td>
                <td className={td}>{bands(r.bands)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Info>
  );
}

export default function Page() {
  const B = BUILD;
  return (
    <ToolShell title="선임 판정기" width={900} desc="업종과 상시근로자 수로 안전·보건관리자 선임 대상과 인원 확인">
      <Appoint />

      <Info title="판정하는 일곱 가지">
        <Rows
          rows={[
            ["안전보건관리책임자", `업종에 따라 상시근로자 ${Object.values(CHIEF).map((x) => x.min).sort((a, b) => a - b).join("명, ")}명 이상, 건설업은 공사금액 ${B.chief.min}억 원 이상 (법 제15조, 시행령 별표 2).`],
            ["관리감독자", "근로자 수 기준이 없습니다. 생산과 관련되는 업무와 소속 직원을 직접 지휘·감독하는 직위에 있는 사람이 맡습니다 (법 제16조)."],
            ["안전관리자", "업종과 상시근로자 수에 따라 1명 또는 2명 이상, 건설업은 공사금액에 따라 늘어납니다 (법 제17조, 시행령 별표 3)."],
            ["보건관리자", "업종과 상시근로자 수에 따라 1명 또는 2명 이상 (법 제18조, 시행령 별표 5)."],
            ["안전보건관리담당자", `제조업, 임업, 하수·폐수 및 분뇨 처리업, 폐기물 수집·운반·처리 및 원료 재생업, 환경 정화 및 복원업으로서 상시근로자 ${ETC.officer.min}명 이상 ${ETC.officer.max}명 미만 (법 제19조, 시행령 제24조).`],
            ["산업보건의", `보건관리자를 두어야 하는 사업으로서 상시근로자 ${ETC.doctor.min}명 이상. 의사를 보건관리자로 선임했거나 보건관리전문기관에 위탁했으면 두지 않습니다 (법 제22조, 시행령 제29조).`],
            ["산업안전보건위원회", `업종에 따라 상시근로자 ${Object.values(COMMITTEE).map((x) => x.min).sort((a, b) => a - b).join("명, ")}명 이상, 건설업은 공사금액 ${B.committee.min}억 원(토목공사업 ${B.committee.civil}억 원) 이상 (법 제24조, 시행령 별표 9).`],
          ]}
        />
      </Info>

      <Staff title="안전관리자 기준표 (건설업 외)" table={SAFETY} field="s" byl="별표 3" />
      <Staff title="보건관리자 기준표 (건설업 외)" table={HEALTH} field="h" byl="별표 5" />

      <Info title="건설업 안전관리자 기준표">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-[14px] leading-relaxed">
            <thead>
              <tr className="bg-[#f3f5f6]"><th className={th}>공사금액</th><th className={th}>인원</th><th className={th}>공사기간 중 전·후 15에 해당하는 기간</th></tr>
            </thead>
            <tbody>
              {B.safety.map((r) => (
                <tr key={r.min}>
                  <td className={td}>{num(r.min)}억 원 이상 {num(r.max)}억 원 미만</td>
                  <td className={td}>{r.n}명 이상</td>
                  <td className={td}>{r.side}명 이상</td>
                </tr>
              ))}
              <tr>
                <td className={td}>1조 원 이상</td>
                <td className={td}>{B.safetyTop.n}명 이상, 매 2천억 원(2조 원 이상부터는 매 3천억 원)마다 1명씩 추가</td>
                <td className={td}>선임 대상 인원의 2분의 1(소수점 이하 올림) 이상</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className={INFO_UL}>
          <li>관계수급인은 공사금액 {B.safetyMin.sub}억 원 이상부터 대상입니다.</li>
          <li>공사금액 {B.safetyFull.min}억 원(토목공사업 {B.safetyFull.civil}억 원) 이상이면 안전관리자가 그 업무만 전담해야 합니다 (시행령 제16조제2항).</li>
          <li>철거공사만 이루어지는 기간은 전체 공사기간에는 넣고 전·후 15에 해당하는 기간에는 넣지 않습니다 (별표 3 비고).</li>
          <li>건설업 보건관리자는 공사금액 {B.health.min}억 원(토목공사업에 속하는 공사는 {num(B.health.civil)}억 원) 이상 또는 상시근로자 {B.health.people}명 이상이면 1명 이상이고, {num(B.health.step)}억 원이 늘 때마다 또는 {B.health.peopleStep}명이 늘 때마다 1명씩 추가합니다 (별표 5 제44호).</li>
        </ul>
      </Info>

      <Info title="함께 확인할 것">
        <Rows
          rows={[
            ["전담", `상시근로자 ${ETC.full.min}명 이상 사업장의 안전관리자와 보건관리자는 그 업무만 전담해야 합니다 (시행령 제16조제2항, 제20조제2항).`],
            ["전문기관 위탁", `건설업을 제외한 상시근로자 ${ETC.full.min}명 미만 사업장은 안전관리전문기관, 보건관리전문기관에 업무를 위탁할 수 있습니다 (시행령 제19조제1항, 제23조제2항).`],
            ["공동 선임", `같은 사업주가 경영하는 둘 이상의 사업장이 같은 시·군·구에 있거나 사업장 경계 사이가 15킬로미터 이내이면 1명을 공동으로 둘 수 있습니다. 상시근로자 수 합계가 ${ETC.full.min}명 이내여야 합니다 (시행령 제16조제4항, 제20조제3항).`],
            ["도급 사업", "도급인의 사업장에서 이루어지는 도급사업은 관계수급인의 상시근로자를 도급인의 상시근로자로 봅니다. 관계수급인이 스스로 별표 기준에 해당하면 그렇지 않습니다 (시행령 제16조제3항)."],
            ["선임 신고", "안전관리자, 보건관리자를 선임하거나 위탁한 날부터 14일 이내에 증명 서류를 제출합니다. 해임하거나 위탁을 해지한 때도 14일 이내입니다 (시행령 제16조제6항·제7항)."],
            ["적용 제외", "사무직만 사용하는 사업장, 상시근로자 5명 미만 사업장, 일부 교육 서비스업 등에는 안전보건관리체제 규정을 적용하지 않습니다 (시행령 별표 1)."],
          ]}
        />
        <div className={INFO_LINKS}>
          <Link href="/tools/fine/">미선임 과태료 계산기 →</Link>
          <Link href="/library/safety-manager-log/">안전관리자 업무일지 →</Link>
          <Link href="/library/supervisor-log/">관리감독자 업무일지 →</Link>
          <Link href="/library/committee-set/">산업안전보건위원회 운영 양식 →</Link>
        </div>
      </Info>

      <p className={INFO_FOOT}>
        산업안전보건법 시행령 {CHECKED} 시행본 별표 1·2·3·5·9와 대조{!VERIFIED && <Unverified label="운영자 검증 전" />} · 업종 이름은 별표에 적힌 그대로이며 실제 업종은 한국표준산업분류로 확인 · 입력값은 저장하지 않음
      </p>
    </ToolShell>
  );
}
