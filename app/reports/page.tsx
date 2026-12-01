import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { reportRows } from "@/lib/reports";
import ReportBoard from "./ReportBoard";

export const metadata: Metadata = {
  title: "이슈리포트 · EHS 법령 개정·통계·업계 동향 해설",
  description: "산업안전·보건·환경 법령 개정, 사고·통계 발표, 업계 동향을 현직 EHS 컨설턴트가 실무 관점으로 풀어 씁니다.",
  alternates: { canonical: "/reports/" },
};

export default function Page() {
  return (
    <SiteShell active="reports" title="이슈리포트" desc="법령 개정, 통계, 업계 동향">
      <div className="pt-8"><ReportBoard rows={reportRows()} /></div>
    </SiteShell>
  );
}
