import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GoneRedirect from "@/components/GoneRedirect";

const GO: [string, string][] = [
  ["/library/", "자료실"],
  ["/accidents/", "사고속보"],
  ["/reports/", "이슈리포트"],
  ["/tools/", "도구"],
];

export default function NotFound() {
  return (
    <>
      <Header />
      <GoneRedirect />
      <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 px-4 py-20 text-center">
        <h1 className="m-0 text-[26px] font-extrabold">페이지를 찾을 수 없습니다</h1>
        <p className="m-0 text-[15px] text-muted">주소가 바뀌었거나 내려간 글입니다</p>
        <nav aria-label="다른 곳으로" className="flex flex-wrap justify-center gap-2">
          <Link href="/" className="flex min-h-[48px] items-center rounded-md bg-accent px-5 font-bold text-white hover:text-white hover:no-underline">처음으로</Link>
          {GO.map(([href, label]) => (
            <Link key={href} href={href} className="flex min-h-[48px] items-center rounded-md border border-line bg-white px-5 font-bold text-ink hover:border-ink hover:no-underline">{label}</Link>
          ))}
        </nav>
      </div>
      <Footer />
    </>
  );
}
