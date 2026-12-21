import type { Metadata } from "next";
import Link from "next/link";
import ToolShell from "@/components/ToolShell";
import { Info, INFO_FOOT, INFO_LINKS, Rows } from "@/components/ToolInfo";
import guides from "@/content/library-guide.json";
import Tbm from "./Tbm";

export const metadata: Metadata = {
  title: "TBM 생성기 (작업 전 안전회의 회의록 양식)",
  description: "고소작업, 화기작업, 밀폐공간, 중량물, 전기작업, 유해물질 취급 중 작업 종류를 고르면 위험요인·안전대책·점검표가 들어간 TBM 회의록을 만들고 A4로 인쇄합니다.",
  alternates: { canonical: "/tools/tbm/" },
};

const LAW = (guides as unknown as Record<string, { law: [string, string][] }>)["tbm-log"].law;

export default function Page() {
  return (
    <ToolShell title="TBM 생성기" desc="작업 종류별 작업 전 안전회의 자료">
      <Tbm />

      <Info title="쓰는 순서">
        <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-relaxed">
          <li>작업 종류를 고르면 위험요인, 안전대책, 작업 전 확인 항목이 채워집니다.</li>
          <li>일시, 작업 장소, 작업 내용, 진행자를 적습니다.</li>
          <li>인쇄·PDF로 뽑아 현장에서 읽고 참석자 서명을 받습니다.</li>
          <li>위험성평가 작성 도구에서 넘어오면 그 평가의 위험요인과 대책이 들어오고, 오늘 작업에 해당하는 줄만 골라 남깁니다.</li>
        </ol>
        <div className={INFO_LINKS}>
          <Link href="/tools/risk/">위험성평가 작성 →</Link>
          <Link href="/library/tbm-log/">TBM 일지 양식 (엑셀) →</Link>
        </div>
      </Info>

      <Info title="근거">
        <Rows rows={LAW} />
      </Info>

      <p className={INFO_FOOT}>기본 문구는 예시이며 현장 위험성평가 결과에 맞게 고쳐 씁니다 · 입력값은 저장하지 않음</p>
    </ToolShell>
  );
}
