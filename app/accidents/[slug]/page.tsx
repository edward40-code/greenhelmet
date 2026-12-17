import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import BoardList, { nearRows } from "@/components/BoardList";
import Footer from "@/components/Footer";
import { AdSlot } from "@/components/ui";
import { FieldChip, FormatTile } from "@/components/visual";
import { accidentRows, accKindOf, accLibraryIds, allAccidents, getAccident, sourceUrl } from "@/lib/accidents";
import { slugOf } from "@/lib/news";
import { getLib } from "@/lib/library";
import { allReports } from "@/lib/reports";
import { fmtDate } from "@/lib/fields";
import { viewsText } from "@/lib/views";
import JsonLd, { articleLd } from "@/components/JsonLd";
import { OG_IMAGES, SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => allAccidents().map((x) => ({ slug: slugOf(x.id) }));

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const x = getAccident((await params).slug);
  if (!x) return {};
  const desc = x.summary ?? `${x.source} ${fmtDate(x.date)} 보도. 같은 유형 사고와 예방에 쓰는 점검표·교육자료를 함께 봅니다.`;
  return {
    title: `${x.title} · 사고속보`,
    description: desc,
    // 언론 보도를 줄여 옮긴 페이지라 검색에는 내보내지 않는다 (목록·원문 링크는 그대로)
    robots: { index: false, follow: true },
    alternates: { canonical: `/accidents/${slugOf(x.id)}/` },
    openGraph: { type: "article", url: `/accidents/${slugOf(x.id)}/`, title: x.title, description: desc, publishedTime: x.date, siteName: SITE.name, locale: "ko_KR", images: OG_IMAGES },
  };
}

export default async function Page({ params }: P) {
  const x = getAccident((await params).slug);
  if (!x) notFound();
  const k = accKindOf(x);
  const all = allAccidents();
  const same = all.filter((o) => o.id !== x.id && accKindOf(o).icon === k.icon).slice(0, 5);
  const here = `/accidents/${slugOf(x.id)}/`;
  const libs = accLibraryIds(x).map(getLib).filter((v): v is NonNullable<typeof v> => !!v);
  const reports = allReports().filter((r) => r.field === x.field).slice(0, 2);
  const sameCount = all.filter((o) => accKindOf(o).icon === k.icon).length;
  // 유형을 가리지 못한 보도는 "사고 사고"처럼 겹치지 않게 문구를 따로 쓴다
  const generic = k.icon === "alert";
  const kindName = generic ? "산업재해 보도" : `${k.label} 사고`;

  return (
    <>
      <Header active="accidents" />
      <div className="relative bg-ink text-white">
        <div className="relative mx-auto flex max-w-[860px] flex-col gap-3 px-4 pt-8 pb-14 sm:px-5 sm:pt-10">
          <div className="text-[14px] text-white/75"><Link href="/accidents/" className="text-white/90 hover:text-white">사고속보</Link> › {k.label}</div>
          <span className="self-start text-[14px] font-bold text-[#ffb4a8]">{kindName}</span>
          <h1 className="m-0 text-[25px] leading-[1.35] font-extrabold tracking-[-0.5px] sm:text-[32px]">{x.title}</h1>
          <p className="m-0 text-[15px] text-white/85">{x.source} · {fmtDate(x.date)} 보도{viewsText(`/accidents/${slugOf(x.id)}/`) && ` · ${viewsText(`/accidents/${slugOf(x.id)}/`)}`}</p>
          {x.tags && x.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {x.tags.map((t) => (
                <Link key={t} href={`/accidents/?tag=${encodeURIComponent(t)}`} className="inline-flex min-h-[32px] items-center rounded-full border border-white/30 px-3 text-[14px] text-white hover:bg-white/15 hover:text-white hover:no-underline">#{t}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative mx-auto -mt-8 flex max-w-[860px] flex-col gap-6 px-4 pb-12 sm:px-5">
        <section className="card flex flex-col gap-4 p-5 sm:p-7">
          <h2 className="m-0 text-[18px] font-extrabold">사고 개요</h2>
          {x.summary ? (
            <p className="m-0 text-[17px] leading-[1.85]">{x.summary}</p>
          ) : (
            <p className="m-0 text-[16px] leading-relaxed text-muted">요약 준비 중</p>
          )}
          <p className="m-0 text-[13px] text-muted">{fmtDate(x.date)} {x.source} 보도 기준 · 실명 미게재</p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={sourceUrl(x)} target="_blank" rel="noopener" className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-ink px-5 text-[16px] font-bold text-white hover:text-white hover:no-underline">
              원문 기사 보기 <span className="text-[13px] font-normal opacity-80">{x.source} ↗</span>
            </a>
            {!generic && <span className="text-[14px] text-muted">최근 수집된 {k.label} 사고 보도 <b className="text-danger">{sameCount}건</b></span>}
          </div>
        </section>

        {libs.length > 0 && (
          <section className="flex flex-col gap-3 rounded-md border border-line-soft bg-white p-5 sm:p-6">
            <h2 className="m-0 text-[19px] font-extrabold text-accent-dark">관련 자료</h2>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))" }}>
              {libs.map((l) => (
                <Link key={l.id} href={`/library/${l.id}/`} className="lift flex items-start gap-3 rounded-md bg-white p-3.5 text-ink hover:text-ink hover:no-underline">
                  <FormatTile format={l.format} size={42} />
                  <span className="text-[15px] leading-snug font-bold">{l.title}</span>
                </Link>
              ))}
            </div>
            <Link href="/tools/tbm/" className="inline-flex items-center gap-1.5 self-start text-[15px] font-bold">
              오늘 작업 전 TBM 자료 만들기 →
            </Link>
          </section>
        )}

        <AdSlot slot="post_bottom" />

        {same.length > 0 && (
          <section className="card flex flex-col p-5">
            <h2 className="m-0 mb-1 text-[17px] font-extrabold">{generic ? "그 밖의 산업재해 보도" : `같은 유형(${k.label}) 사고`}</h2>
            {same.map((o) => (
              <Link key={o.id} href={`/accidents/${slugOf(o.id)}/`} className="flex flex-col gap-0.5 border-t border-line-soft py-3 text-ink first:border-t-0 hover:text-accent hover:no-underline">
                <span className="text-[15px] leading-snug font-semibold">{o.title}</span>
                <span className="text-[13px] text-muted">{fmtDate(o.date).slice(5)} · {o.source}</span>
              </Link>
            ))}
          </section>
        )}

        {reports.length > 0 && (
          <section className="card flex flex-col gap-1 p-5">
            <h2 className="m-0 mb-1 text-[17px] font-extrabold">관련 이슈리포트</h2>
            {reports.map((r) => (
              <Link key={r.slug} href={`/reports/${r.slug}/`} className="flex flex-wrap items-center gap-2 border-t border-line-soft py-3 text-[15px] text-ink first:border-t-0 hover:text-accent hover:no-underline">
                <FieldChip field={r.field} />{r.title}
              </Link>
            ))}
          </section>
        )}

        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="m-0 text-[19px] font-extrabold">사고속보</h2>
            <Link href="/accidents/" className="rounded border border-ink bg-white px-4 py-1.5 text-[14px] font-bold text-ink hover:text-ink">목록</Link>
          </div>
          <BoardList rows={nearRows(accidentRows(), here)} current={here} />
        </section>
      </div>
      {x.summary && <JsonLd data={articleLd({ section: "사고속보", sectionPath: "/accidents/", path: here, title: x.title, description: x.summary, date: x.date, source: x.source, sourceUrl: sourceUrl(x) })} />}
      <Footer />
    </>
  );
}
