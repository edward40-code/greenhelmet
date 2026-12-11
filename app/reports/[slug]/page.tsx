import type { Metadata } from "next";
import { OG_IMAGES, SITE, SITE_URL } from "@/lib/site";
import { AUTHOR } from "@/lib/author";
import AuthorBox from "@/components/AuthorBox";
import BoardList, { nearRows } from "@/components/BoardList";
import AlertBox from "@/components/AlertBox";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AdSlot, Notice } from "@/components/ui";
import { allReports, getReport, reportRows } from "@/lib/reports";
import { fieldName, fmtDate, readMinutes } from "@/lib/fields";
import { viewsText } from "@/lib/views";
import { allLibrary } from "@/lib/library";
import { FormatTile } from "@/components/visual";
import ReadProgress from "@/components/ReadProgress";
import Comments from "@/components/Comments";

export const dynamicParams = false;
export const generateStaticParams = () => allReports().map((r) => ({ slug: r.slug }));

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = getReport((await params).slug);
  if (!r) return {};
  return {
    title: r.title,
    description: r.summary,
    alternates: { canonical: `/reports/${r.slug}/` },
    authors: [{ name: AUTHOR.name, url: `${SITE_URL}/about/#operator` }],
    openGraph: { type: "article", url: `/reports/${r.slug}/`, title: r.title, description: r.summary, publishedTime: r.date, siteName: SITE.name, locale: "ko_KR", images: OG_IMAGES },
  };
}

export default async function Page({ params }: P) {
  const r = getReport((await params).slug);
  if (!r) notFound();
  const all = allReports();
  const idx = all.findIndex((x) => x.slug === r.slug);
  // 글 아래 목록: 추천글 + 지금 글 앞뒤로 10개
  const rows = reportRows();
  const href = `/reports/${r.slug}/`;
  const near = nearRows(rows.filter((x) => !x.pin || x.href === href), href);
  const files = allLibrary().filter((x) => x.type === "file");
  // 글이 고른 자료(머리말 related 또는 본문 속 자료실 링크)가 있으면 그것만, 없으면 같은 분야 자료
  const picked = r.related.map((id) => files.find((x) => x.id === id)).filter((x) => x !== undefined);
  const related = (r.related.length > 0 ? picked : files.filter((x) => x.field === r.field)).slice(0, 3);
  const newer = idx > 0 ? all[idx - 1] : null;
  const older = idx < all.length - 1 ? all[idx + 1] : null;

  return (
    <>
      <ReadProgress color="#1b6b3a" />
      <Header active="reports" />
      <div className="relative bg-ink text-white">
        <div className="relative mx-auto flex max-w-[820px] flex-col gap-3 px-4 pt-8 pb-16 sm:px-5 sm:pt-12">
          <div className="text-[14px] text-white/75">
            <Link href="/reports/" className="text-white/90 hover:text-white">이슈리포트</Link> › {r.series ?? fieldName(r.field)}
          </div>
          <h1 className="m-0 text-[27px] leading-[1.3] font-extrabold tracking-[-0.6px] sm:text-[36px]">{r.title}</h1>
          {r.summary && <p className="m-0 max-w-[680px] text-[16px] leading-relaxed text-white/85">{r.summary}</p>}
          <p className="m-0 flex flex-wrap items-center gap-3 text-[14px] text-white/80">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-bold text-white">{fieldName(r.field)}</span>
            <span>{fmtDate(r.date)}</span>
            <span className="inline-flex items-center gap-1">{readMinutes(r.html)}분 읽기</span>
            {viewsText(`/reports/${r.slug}/`) && <span>{viewsText(`/reports/${r.slug}/`)}</span>}
            {r.reviewed && <span className="inline-flex items-center gap-1">법령 원문 대조 완료</span>}
          </p>
        </div>
      </div>

      <div className="relative mx-auto -mt-10 flex max-w-[820px] flex-col gap-6 px-4 pb-12 sm:px-5">
        <article className="card p-5 sm:p-9">
          {!r.reviewed && (
            <div className="mb-4">
              <Notice><strong>검수 전</strong></Notice>
            </div>
          )}
          <div className="prose-doc" dangerouslySetInnerHTML={{ __html: r.html }} />
          {r.sources.length > 0 && (
            <div className="mt-8 rounded-md bg-[#f4f7f5] p-4 text-[14px] leading-relaxed text-muted">
              <strong className="text-ink">출처</strong>
              <ul className="m-0 mt-1 list-disc pl-5">{r.sources.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
          <div className="mt-4">
            <AuthorBox label={r.reviewed ? "글·검수" : "글"} />
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      { "@type": "ListItem", position: 1, name: "이슈리포트", item: `${SITE_URL}/reports/` },
                      { "@type": "ListItem", position: 2, name: r.title, item: `${SITE_URL}/reports/${r.slug}/` },
                    ],
                  },
                  {
                "@type": "Article",
                headline: r.title,
                description: r.summary,
                datePublished: r.date,
                inLanguage: "ko",
                mainEntityOfPage: `${SITE_URL}/reports/${r.slug}/`,
                author: { "@type": "Person", name: AUTHOR.name, jobTitle: "EHS 컨설턴트", url: `${SITE_URL}/about/#operator`, sameAs: [AUTHOR.company] },
                publisher: { "@type": "Organization", name: SITE.name, url: `${SITE_URL}/`, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
                image: `${SITE_URL}/og.png`,
                  },
                ],
              }).replace(/</g, "\\u003c"),
            }}
          />
        </article>

        {related.length > 0 && (
          <section className="flex flex-col gap-3 rounded-md border border-line-soft bg-white p-5 sm:p-6">
            <h2 className="m-0 text-[18px] font-extrabold">이 글과 함께 받아 가면 좋은 서식</h2>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))" }}>
              {related.map((x) => (
                <Link key={x.id} href={`/library/${x.id}/`} className="lift flex items-start gap-3 rounded-md bg-white p-3.5 text-ink hover:text-ink hover:no-underline">
                  <FormatTile format={x.format} size={40} />
                  <span className="text-[14px] leading-snug font-bold">{x.title}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <Comments page={`reports/${r.slug}`} />

        <AlertBox />

        <AdSlot slot="post_bottom" />

        {(newer || older) && (
          <nav aria-label="이전·다음 리포트" className="grid gap-3 sm:grid-cols-2">
            {older ? (
              <Link href={`/reports/${older.slug}/`} className="card lift flex flex-col gap-1 p-4 text-ink hover:text-ink hover:no-underline">
                <span className="text-[13px] font-bold text-muted">← 이전 리포트</span>
                <span className="text-[15px] leading-snug font-bold">{older.title}</span>
              </Link>
            ) : <span />}
            {newer && (
              <Link href={`/reports/${newer.slug}/`} className="card lift flex flex-col gap-1 p-4 text-right text-ink hover:text-ink hover:no-underline">
                <span className="text-[13px] font-bold text-muted">다음 리포트 →</span>
                <span className="text-[15px] leading-snug font-bold">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}

        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="m-0 text-[19px] font-extrabold">이슈리포트</h2>
            <Link href="/reports/" className="rounded border border-ink bg-white px-4 py-1.5 text-[14px] font-bold text-ink hover:text-ink">목록</Link>
          </div>
          <BoardList pinned={rows.filter((x) => x.pin && x.href !== href).sort((x, y) => x.pin! - y.pin!)} rows={near} current={href} />
        </section>
      </div>
      <Footer />
    </>
  );
}
