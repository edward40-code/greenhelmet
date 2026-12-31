import type { Metadata } from "next";
import Board from "@/components/Board";
import SiteShell from "@/components/SiteShell";
import { AdSlot } from "@/components/ui";
import { FIELDS } from "@/lib/fields";
import { allNews, newsRows } from "@/lib/news";

export const metadata: Metadata = {
  title: "EHS 소식 · 산업안전·보건·환경 입법예고와 정책자료",
  description: "산업안전보건법 입법예고, 고용노동부 정책자료, 환경·화학물질·소방 분야 소식을 분야별로 모아 봅니다. 매일 아침 새 소식을 받아 옵니다.",
  alternates: { canonical: "/news/" },
};

export default function Page() {
  const kinds = [...new Set(allNews().map((x) => x.kind))];
  return (
    <SiteShell
      active="news"
      title="소식"
      desc="정책자료 · 입법·행정예고 · 공지"
    >
      <div className="pt-8">
        <Board
          rows={newsRows()}
          tabs={FIELDS.map((f) => ({ key: f.key, name: f.name }))}
          tabParam="field"
          selects={[{ param: "kind", name: "종류 전체", options: kinds.map((k) => ({ value: k, label: k })) }]}
          source
          views={false}
        />
      </div>
      <p className="m-0 text-[13px] text-muted">제목을 누르면 원문이 새 창으로 열립니다 · 저작권은 각 출처에 있습니다.</p>
      <AdSlot slot="post_bottom" />
    </SiteShell>
  );
}
