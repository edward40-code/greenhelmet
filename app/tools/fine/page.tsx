import type { Metadata } from "next";
import Link from "next/link";
import ToolShell from "@/components/ToolShell";
import Fine from "./Fine";

export const metadata: Metadata = {
  title: "산업안전보건법 과태료 계산기 (2026년 12월 개정 별표 35 기준)",
  description: "직원 수와 위반 건수를 넣으면 산업안전보건법 예상 과태료가 바로 나옵니다. 교육 미실시, 안전관리자 미선임, MSDS 미게시, 안전검사, 건강진단 등 36가지. 1차·2차·3차 금액과 50명 미만 감경 비율까지 계산합니다.",
  alternates: { canonical: "/tools/fine/" },
};

const th = "border border-line px-3 py-2 text-left font-bold";
const td = "border border-line px-3 py-2";
const H = "m-0 text-[18px] font-extrabold";

const FAQ: [string, string[]][] = [
  ["같은 위반이 두 번째면 얼마나 오르나요?", ["최근 5년 안에 같은 위반으로 과태료를 받은 적이 있으면 2차, 3차 이상 금액을 적용합니다. 근로자 정기교육은 1명당 10만 원, 20만 원, 50만 원입니다 (별표 35 제1호가목, 제4호파목)."]],
  ["중대재해가 나면 계산이 달라지나요?", ["중대재해 원인조사나 그와 관련된 감독에서 적발된 위반은 처음이라도 3차 이상 금액을 적용합니다 (별표 35 제2호)."]],
  ["1명당 금액을 다 더하면 법정 상한을 넘는데요?", ["법은 정기교육 위반을 500만 원 이하, 특별교육 위반을 3천만 원 이하처럼 조문별 상한을 둡니다 (산업안전보건법 제175조). 합계가 상한을 넘으면 계산기가 두 가지 금액을 함께 보여 줍니다. 실제 적용은 관할 지방고용노동관서에 확인하세요."]],
  ["안전난간이나 방호덮개가 없을 때는 왜 없나요?", ["안전조치와 보건조치 위반은 과태료가 아니라 벌칙 대상입니다. 5년 이하의 징역 또는 5천만 원 이하의 벌금입니다 (산업안전보건법 제38조·제39조·제168조)."]],
];

export default function Page() {
  return (
    <ToolShell title="산업안전보건법 과태료 계산기" width={900} desc="직원 수와 위반 건수를 넣으면 예상 금액이 나옵니다">
      <Fine />

      <section className="no-print card flex flex-col gap-3 p-5">
        <h2 className={H}>규모별 비율</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[15px]">
            <thead><tr><th className={th}>상시근로자</th><th className={th}>건설공사 금액</th><th className={th}>적용</th></tr></thead>
            <tbody>
              {[["100명 이상", "40억 원 이상", "100%"], ["50명 이상 100명 미만", "10억 원 이상 40억 원 미만", "90%"], ["10명 이상 50명 미만", "3억 원 이상 10억 원 미만", "80%"], ["10명 미만", "3억 원 미만", "70%"]].map((r) => (
                <tr key={r[0]}>{r.map((c) => <td key={c} className={td}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-[15px] leading-relaxed">100만 원 미만인 과태료는 줄이지 않고, 줄인 금액이 100만 원보다 적으면 100만 원을 부과합니다 (시행령 별표 35 제1호마목·제3호).</p>
      </section>

      <section className="no-print card flex flex-col gap-3 p-5">
        <h2 className={H}>과태료 통지를 받았다면</h2>
        <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-relaxed">
          <li><b>사전통지</b> · 부과하기 전에 10일 이상의 의견 제출 기간을 줍니다. 이미 고쳤거나 사실과 다르면 사진과 서류를 붙여 냅니다 (질서위반행위규제법 제16조).</li>
          <li><b>자진납부</b> · 의견 제출 기한 안에 내면 20% 범위에서 줄여 줄 수 있습니다. 줄인 금액을 내면 절차가 끝나 이의제기를 할 수 없습니다 (같은 법 제18조, 시행령 제3조·제5조).</li>
          <li><b>이의제기</b> · 부과 통지를 받은 날부터 60일 이내에 서면으로 냅니다. 이의를 제기하면 부과처분은 효력을 잃습니다 (같은 법 제20조).</li>
        </ol>
      </section>

      <section className="no-print card flex flex-col gap-3 p-5">
        <h2 className={H}>2027년부터 생기는 위험성평가 과태료</h2>
        <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed">
          <li>위험성평가를 하지 않으면 1천만 원 이하</li>
          <li>근로자를 참여시키지 않거나 결과를 알리지 않으면 500만 원 이하</li>
          <li>기록을 남기거나 보존하지 않으면 300만 원 이하</li>
          <li>상시근로자 50명 이상(건설 공사금액 50억 원 이상)은 2027년 1월 1일, 50명 미만은 2028년 1월 1일부터</li>
        </ul>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-bold">
          <Link href="/reports/2026-11-25-risk-assessment-fine-2027/">위험성평가 과태료 리포트 →</Link>
          <Link href="/library/risk-assessment-set/">정기 위험성평가 세트 →</Link>
        </div>
      </section>

      <section className="no-print card flex flex-col gap-4 p-5">
        <h2 className={H}>자주 묻는 질문</h2>
        {FAQ.map(([q, a]) => (
          <div key={q} className="flex flex-col gap-1 border-t border-line-soft pt-3">
            <h3 className="m-0 text-[16px] font-bold">{q}</h3>
            {a.map((t) => <p key={t} className="m-0 text-[15px] leading-relaxed">{t}</p>)}
          </div>
        ))}
      </section>

      <p className="m-0 text-[13px] leading-relaxed text-muted">산업안전보건법 시행령 별표 35 (2026.12.7. 개정) 기준 · 2026.12.18 확인 · 예상 금액이며 실제 부과액은 지방고용노동관서가 정합니다 · 입력값은 창을 닫으면 삭제</p>
    </ToolShell>
  );
}
