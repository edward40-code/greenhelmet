import type { Metadata } from "next";
import ToolShell from "@/components/ToolShell";
import Link from "next/link";
import { ToolGrid } from "@/components/Catalog";
import { Info, Rows } from "@/components/ToolInfo";

export const metadata: Metadata = {
  title: "EHS 실무 도구 모음",
  description: "단위환산, 안전계산, 경력 계산, TBM 생성기, 안전 성향 테스트 등 환경·안전·보건 실무자와 수험생이 브라우저에서 바로 쓰는 무료 도구 모음입니다.",
  alternates: { canonical: "/tools/" },
};

export default function Page() {
  return (
    <ToolShell title="도구" desc="회원가입 없이 사용 · 입력값은 이 브라우저 안에서만 계산">
      <section className="card flex flex-col gap-4 p-[18px] sm:px-5">
        <ToolGrid />
      </section>

      <Info title="상황별로 고르기">
        <Rows
          rows={[
            ["노동부 감독을 앞두고", <span key="a" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/fine/">과태료 계산기</Link><Link href="/library/inspection-ready-set/">감독 대비 서류 28가지</Link></span>],
            ["작업 전 안전회의", <span key="b" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/tbm/">TBM 생성기</Link><Link href="/library/tbm-log/">TBM 일지 양식</Link></span>],
            ["위험성평가", <span key="c" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/risk/">위험성평가 작성</Link><Link href="/tools/chem/">화학물질 위험성평가</Link><Link href="/library/risk-assessment-set/">정기 위험성평가 세트</Link></span>],
            ["중대재해처벌법 반기 점검", <span key="d" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/sapa/">중대재해처벌법 점검</Link><Link href="/library/sapa-half-year-set/">반기 점검 양식 세트</Link></span>],
            ["측정값과 재해 통계", <span key="e" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/calc/">단위환산, 안전계산</Link></span>],
            ["법령·지침 찾기", <span key="f" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/inventory/">지침 인벤토리</Link></span>],
            ["자격증 응시, 선임 서류", <span key="g" className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/tools/career/">경력 계산</Link><Link href="/cert/industrial-safety-engineer/">산업안전기사</Link></span>],
          ]}
        />
      </Info>
    </ToolShell>
  );
}
