import type { Metadata } from "next";
import ToolShell from "@/components/ToolShell";
import Risk from "./Risk";
import Guide from "./Guide";
import { riskCases } from "@/lib/riskCases";

export const metadata: Metadata = {
  title: "위험성평가 작성 도구 (위험성평가표 엑셀 내려받기)",
  description:
    "건설·제조·물류·식품·청소·조선 업종별로 고소작업, 비계, 굴착, 프레스, 연삭기, 지게차, 화물 하역, 폭염 등 작업을 고르면 유해·위험요인과 안전보건규칙 근거가 달린 개선대책이 채워집니다. 빈도·강도법 또는 3단계 판단법으로 위험성을 정하고 엑셀로 내려받거나 저장 파일로 남겨 다음 평가 때 불러옵니다.",
  alternates: { canonical: "/tools/risk/" },
};

export default function Page() {
  return (
    <ToolShell title="위험성평가 작성" desc="업종·작업 선택 → 위험성 결정 → 개선대책 → 엑셀·인쇄 · 입력값은 이 브라우저 탭 안에만 보관, 저장 파일로 이어 쓰기">
      <Risk cases={riskCases()} />
      <Guide />
    </ToolShell>
  );
}
