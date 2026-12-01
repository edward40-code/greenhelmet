import type { Metadata } from "next";
import Board from "@/components/Board";
import SiteShell from "@/components/SiteShell";
import { AdSlot } from "@/components/ui";
import { accidentRows, accKindOf, accTagCounts, allAccidents, INDUSTRY, weekAccidents } from "@/lib/accidents";
import { FIELDS } from "@/lib/fields";
import { viewCount } from "@/lib/views";

export const metadata: Metadata = {
  title: "사고속보 · 산업현장 추락·끼임·화재·누출 사고 보도 모음",
  description: "건설현장 추락, 공장 끼임, 화재·폭발, 화학물질 누출 등 산업현장 사고 보도를 매일 모으고, 사고 유형별 예방 점검표를 함께 보여 줍니다.",
  alternates: { canonical: "/accidents/" },
};

export default function Page() {
  const all = allAccidents();
  const week = weekAccidents();
  const count: Record<string, { name: string; n: number }> = {};
  all.forEach((x) => {
    const k = accKindOf(x);
    count[k.icon] = { name: k.label || "기타", n: (count[k.icon]?.n ?? 0) + 1 };
  });
  // 많은 유형부터, 기타는 맨 뒤
  const tabs = Object.entries(count).sort(([a, x], [b, y]) => Number(a === "alert") - Number(b === "alert") || y.n - x.n).map(([key, v]) => ({ key, name: v.name }));
  const tags = accTagCounts(all);
  const opt = ([t, n]: [string, number]) => ({ value: t, label: `${t} (${n})` });
  return (
    <SiteShell
      active="accidents"
      title="사고속보"
      desc="산업현장 사고 보도"
    >
      <div className="pt-8">
        <Board
          rows={accidentRows()}
          tabs={tabs}
          tabParam="type"
          selects={[
            { param: "field", name: "분야 전체", options: FIELDS.filter((f) => all.some((x) => x.field === f.key)).map((f) => ({ value: f.key, label: f.name })) },
            { param: "industry", name: "업종 전체", options: tags.filter(([t]) => INDUSTRY.includes(t)).map(opt) },
            // 사고 상세·이번 주 사고의 #태그 링크(?tag=)에는 업종도 있어 함께 둔다
            { param: "tag", name: "태그 전체", options: tags.map(opt) },
          ]}
          fixed={[{ href: "/accidents/week/", no: 0, title: `이번 주 사고 · 최근 7일 보도 ${week.items.length}건`, cat: "주간 정리", date: week.end, views: viewCount("/accidents/week/"), badge: "고정" }]}
          source
        />
      </div>
      <p className="m-0 text-[13px] text-muted">보도된 사실만 정리 · 실명 미게재 · 기사 저작권은 각 언론사</p>
      <AdSlot slot="post_bottom" />
    </SiteShell>
  );
}
