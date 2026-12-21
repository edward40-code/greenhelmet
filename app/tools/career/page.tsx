import type { Metadata } from "next";
import Link from "next/link";
import ToolShell from "@/components/ToolShell";
import { Info, INFO_FOOT, INFO_LINKS, INFO_UL, Rows } from "@/components/ToolInfo";
import Career from "./Career";

export const metadata: Metadata = {
  title: "경력 계산기 (입사·퇴사일로 총 경력 연·월·일 합산)",
  description: "근무처별 입사일과 퇴사일을 넣으면 총 경력을 연·월·일로 합산하고 겹치는 기간을 알려 줍니다. 자격증 응시자격, 선임 자격 증빙 전에 확인하세요.",
  alternates: { canonical: "/tools/career/" },
};

export default function Page() {
  return (
    <ToolShell title="경력 계산" width={1000} desc="근무 기간을 연·월·일로 합산">
      <Career />

      <Info title="계산 기준">
        <ul className={INFO_UL}>
          <li>입사일과 퇴사일을 모두 넣어 셉니다. 2024년 3월 1일부터 2025년 2월 28일까지는 1년 0개월 0일입니다.</li>
          <li>근무처마다 연·월·일을 구해 더하고, 30일은 1개월로, 12개월은 1년으로 올립니다.</li>
          <li>일수 합계는 근무처별 달력 날짜 수를 더한 값입니다.</li>
          <li>근무 기간이 겹치면 알려 줍니다. 겹친 날은 합계에서 빠지지 않으니 한쪽 날짜를 고쳐 넣으세요.</li>
        </ul>
      </Info>

      <Info title="경력을 따지는 곳">
        <Rows
          rows={[
            ["국가기술자격 응시", "기술·기능 분야 응시자격은 국가기술자격법 시행령 제14조제7항과 별표 4의2에 있습니다."],
            ["안전관리자 선임", "자격은 산업안전보건법 시행령 제17조와 별표 4에 있습니다."],
            ["보건관리자 선임", "자격은 산업안전보건법 시행령 제21조와 별표 6에 있습니다."],
            ["날짜 적기", "경력증명서에 적힌 입사일과 퇴사일을 그대로 옮겨 적습니다 (현장 권장)."],
          ]}
        />
        <div className={INFO_LINKS}>
          <Link href="/cert/industrial-safety-engineer/">산업안전기사 시험 정보 →</Link>
          <Link href="/library/safety-manager-log/">안전관리자 업무일지 →</Link>
        </div>
      </Info>

      <p className={INFO_FOOT}>법령 조문 2026.12.22 확인 · 입력값은 저장하지 않음</p>
    </ToolShell>
  );
}
