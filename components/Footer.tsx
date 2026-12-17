import Link from "next/link";
import { SITE } from "@/lib/site";
import { HelmetLogo } from "./Header";

const COLS: { h: string; links: [string, string][] }[] = [
  { h: "자료와 도구", links: [["/library/", "자료실"], ["/market/", "안전장터"], ["/tools/fine/", "과태료 계산기"], ["/tools/sapa/", "중대재해처벌법 점검"], ["/tools/tbm/", "TBM 생성기"], ["/tools/calc/", "단위환산, 안전계산"], ["/tools/test/", "안전 성향 테스트"]] },
  { h: "읽을거리", links: [["/reports/", "이슈리포트"], ["/news/", "소식"], ["/accidents/", "사고속보"]] },
  { h: "자격증", links: [["/cert/industrial-safety-engineer/", "산업안전기사"]] },
  { h: "사이트", links: [["/about/", "소개"], ["/contact/", "문의"], ["/terms/", "이용약관"], ["/privacy/", "개인정보처리방침"]] },
];

export default function Footer() {
  return (
    <footer className="no-print mt-6 bg-ink text-[#b8c4ca]">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-8 gap-y-8 px-4 pt-10 pb-8 sm:grid-cols-3 sm:px-5 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-3 lg:col-span-1">
          <span className="flex items-center gap-2 text-[20px] font-extrabold text-white"><HelmetLogo size={26} />{SITE.name}</span>
          <p className="m-0 max-w-[360px] text-[14px] leading-relaxed">{SITE.tagline}</p>
          <Link href="/contact/" className="text-[14px] text-[#6fd08c]">문의하기</Link>
          {SITE.kakaoChannel && <a href={`${SITE.kakaoChannel}/friend`} target="_blank" rel="noopener" className="text-[14px] text-[#6fd08c]">법 개정 알림 받기 (카카오톡)</a>}
        </div>
        {COLS.map((c) => (
          <div key={c.h} className="flex flex-col gap-2 text-[14px]">
            <span className="font-bold text-white">{c.h}</span>
            {c.links.map(([href, label]) => (
              <Link key={href} href={href} className={`text-[#b8c4ca] hover:text-white ${label === "개인정보처리방침" ? "font-bold" : ""}`}>{label}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto m-0 max-w-[1240px] px-4 py-4 text-[13px] text-[#8b9aa2] sm:px-5">
          © {new Date().getFullYear()} {!SITE.operator ? SITE.name : SITE.operator.startsWith(SITE.name) ? SITE.operator : `${SITE.name} · ${SITE.operator}`}. 법령은 국가법령정보센터 현행 원문으로 확인해 주세요.
        </p>
      </div>
    </footer>
  );
}
