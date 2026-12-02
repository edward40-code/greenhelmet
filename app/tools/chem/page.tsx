import type { Metadata } from "next";
import ToolShell from "@/components/ToolShell";
import Chem from "./Chem";

export const metadata: Metadata = {
  title: "화학물질 위험성평가 (노출수준 × 유해성, CHARM 곱셈법)",
  description:
    "CAS 번호를 넣으면 노출기준 고시 별표 1의 노출기준·CMR 분류와 화학물질 분류표시 목록의 유해·위험문구(H코드)를 채우고, MSDS PDF를 올리면 성분·유해·위험문구·끓는점·성상을 뽑아 바로 평가합니다. 하루 취급량, 비산성·휘발성, 밀폐·환기 상태, 작업환경측정결과로 노출수준을 정하고 CMR 여부, 노출기준, MSDS 유해·위험문구(H코드)로 유해성을 정해 화학물질 위험성을 계산합니다. 한국산업안전보건공단 위험성평가 지침 해설서의 곱셈법 예시를 따르고 엑셀로 내려받습니다.",
  alternates: { canonical: "/tools/chem/" },
};

export default function Page() {
  return (
    <ToolShell title="화학물질 위험성평가" desc="CAS 번호·MSDS PDF로 자동 채움 · 노출수준 × 유해성 → 위험성 등급 · 엑셀·인쇄 · PDF와 입력값은 이 브라우저 안에서만 처리">
      <Chem />
    </ToolShell>
  );
}
