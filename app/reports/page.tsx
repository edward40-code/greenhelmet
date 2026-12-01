import type { Metadata } from "next";
import Board from "@/components/Board";
import SiteShell from "@/components/SiteShell";
import { FIELDS } from "@/lib/fields";
import { allReports, reportRows } from "@/lib/reports";

export const metadata: Metadata = {
  title: "이슈리포트 · EHS 법령 개정·통계·업계 동향 해설",
  description: "산업안전·보건·환경 법령 개정, 사고·통계 발표, 업계 동향을 현직 EHS 컨설턴트가 실무 관점으로 풀어 씁니다.",
  alternates: { canonical: "/reports/" },
};

export default function Page() {
  const all = allReports();
  const series = [...new Set(all.flatMap((r) => (r.series ? [r.series.replace(/ \d+$/, "")] : [])))];
  return (
    <SiteShell active="reports" title="이슈리포트" desc="법령 개정, 통계, 업계 동향">
      <div className="pt-8">
        <Board
          rows={reportRows()}
          tabs={[
            { key: "pin", name: "추천글" },
            ...FIELDS.filter((f) => all.some((r) => r.field === f.key)).map((f) => ({ key: f.key, name: f.name })),
            ...series.map((x) => ({ key: x, name: x })),
          ]}
        />
      </div>
    </SiteShell>
  );
}
