import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AdSlot } from "@/components/ui";
import Link from "next/link";
import { Info, INFO_UL, Rows } from "@/components/ToolInfo";
import { QUESTIONS, TYPES } from "@/lib/safetyTest";
import SafetyTest from "./SafetyTest";

export const metadata: Metadata = {
  title: "안전 성향 테스트 · 나는 어떤 그린헬멧기사일까",
  description: "여섯 문항에 답하면 법대로 하는 사람, 현장부터 가는 사람, 숫자부터 보는 사람, 사람부터 챙기는 사람 중 나의 안전 성향 유형을 알려 줍니다. 1분이면 끝납니다.",
  alternates: { canonical: "/tools/test/" },
};

export default function Page() {
  return (
    <>
      <Header active="tools" />
      <div className="mx-auto flex max-w-[760px] flex-col gap-5 px-4 pt-8 pb-12 sm:px-5">
        <SafetyTest />
        <p className="m-0 text-center text-[14px] text-muted">재미로 보는 테스트</p>

        <Info title="네 가지 유형">
          <Rows
            rows={Object.values(TYPES).map((t) => [
              <Link key={t.slug} href={`/tools/test/result/${t.slug}/`}>{t.name}</Link>,
              <>
                {t.desc}
                <span className="block text-[14px] text-muted">잘 맞는 동료 {t.mate} · 추천 자격증 {t.cert}</span>
              </>,
            ])}
          />
        </Info>

        <Info title="테스트 방법">
          <ul className={INFO_UL}>
            <li>문항은 {QUESTIONS.length}개이고, 문항마다 보기 4개 중 하나를 고릅니다.</li>
            <li>가장 많이 고른 보기의 유형이 결과로 나옵니다.</li>
            <li>현장 순회, 감독 점검, 신규 직원 교육, 아차사고 보고 같은 장면에서 먼저 하는 행동을 묻습니다.</li>
          </ul>
        </Info>
        <AdSlot slot="tool_bottom" />
      </div>
      <Footer />
    </>
  );
}
