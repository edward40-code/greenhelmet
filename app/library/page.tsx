import type { Metadata } from "next";
import Board from "@/components/Board";
import SiteShell from "@/components/SiteShell";
import { AdSlot } from "@/components/ui";
import { FIELDS } from "@/lib/fields";
import { allLibrary, libraryRows } from "@/lib/library";

export const metadata: Metadata = {
  title: "안전보건환경 자료실 · 법정 점검표, 환경 양식, 교육자료(PPT) 무료",
  description: "지게차·크레인·소화기 등 법령 원문 기반 점검표, TBM 일지·위험성평가표, 폐기물 관리·환경 인허가 관리 같은 환경 양식, 밀폐공간·끼임·폐기물 교육용 파워포인트를 무료로 내려받고, 고용노동부·안전보건공단 공공자료 위치를 한곳에서 찾습니다.",
  alternates: { canonical: "/library/" },
};

const CATS = ["법정 점검표", "서식·양식", "교육자료", "공공자료"];

export default function Page() {
  const all = allLibrary();
  const cats = [...CATS.filter((c) => all.some((x) => x.category === c)), ...[...new Set(all.map((x) => x.category))].filter((c) => !CATS.includes(c))];
  return (
    <SiteShell active="library" title="자료실" desc="점검표 · 양식 · 교육자료 · 공공자료">
      <div className="pt-8">
        <Board
          rows={libraryRows()}
          tabs={[{ key: "pin", name: "추천 자료" }, ...cats.map((c) => ({ key: c, name: c }))]}
          selects={[{ param: "field", name: "분야", options: FIELDS.filter((f) => all.some((x) => x.field === f.key)).map((f) => ({ value: f.key, label: f.name })) }]}
          source
          sourceLabel="형식"
        />
      </div>
      <AdSlot slot="edu_inline" />
    </SiteShell>
  );
}
