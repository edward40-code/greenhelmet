import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AdSlot, Notice } from "@/components/ui";
import { allLibrary, getLib, guideOf, libraryRows } from "@/lib/library";
import { inventoryOfLibrary } from "@/lib/inventory";
import { marketOfLibrary } from "@/lib/market";
import { fmtDate } from "@/lib/fields";
import { BASE_PATH, OG_IMAGES, SITE, SITE_URL } from "@/lib/site";
import AuthorBox from "@/components/AuthorBox";
import FeedbackLink from "@/components/FeedbackLink";
import Comments from "@/components/Comments";
import { downloadsText, viewsText } from "@/lib/views";
import { FormatBadge } from "../FormatBadge";
import BoardList, { nearRows } from "@/components/BoardList";
import { FieldChip, FormatTile } from "@/components/visual";

export const dynamicParams = false;
export const generateStaticParams = () => allLibrary().map((x) => ({ id: x.id }));

type P = { params: Promise<{ id: string }> };

const thumbOf = (id: string) => (existsSync(path.join(process.cwd(), "public", "library", "thumbs", `${id}.png`)) ? `/library/thumbs/${id}.png` : null);
/** 화면용은 가벼운 webp (공유 썸네일은 png 유지) */
const webpOf = (t: string) => (existsSync(path.join(process.cwd(), "public", t.replace(/\.png$/, ".webp"))) ? t.replace(/\.png$/, ".webp") : t);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const x = getLib((await params).id);
  if (!x) return {};
  const free = x.type === "file" ? " 무료 다운로드" : "";
  const title = x.seoTitle ?? `${x.title}${free}`;
  const t = thumbOf(x.id);
  return {
    title,
    description: x.desc,
    alternates: { canonical: `/library/${x.id}/` },
    openGraph: { type: "website", title, description: x.desc, siteName: SITE.name, locale: "ko_KR", images: t ? [{ url: `${SITE_URL}${t}`, alt: `${x.title} 첫 장` }] : OG_IMAGES },
  };
}

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-2 border-t border-line pt-5">
    <h2 className="m-0 text-[18px] font-extrabold">{title}</h2>
    {children}
  </section>
);
const Bullets = ({ list }: { list: string[] }) => (
  <ul className="m-0 list-disc pl-5 text-[15px] leading-[1.8]">{list.map((t) => <li key={t}>{t}</li>)}</ul>
);
const Steps = ({ rows }: { rows: [string, string][] }) => (
  <ol className="m-0 list-decimal pl-5 text-[15px] leading-[1.8]">{rows.map(([k, v]) => <li key={k}><strong>{k}</strong> · {v}</li>)}</ol>
);

export default async function Page({ params }: P) {
  const x = getLib((await params).id);
  if (!x) notFound();
  const inv = inventoryOfLibrary(x.id);
  const mk = marketOfLibrary(x.id);
  const g = guideOf(x.id);
  const t = thumbOf(x.id);
  const thumb = t ? `${BASE_PATH}${webpOf(t)}` : null;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "자료실", item: `${SITE_URL}/library/` },
          { "@type": "ListItem", position: 2, name: x.title, item: `${SITE_URL}/library/${x.id}/` },
        ],
      },
      {
        "@type": x.type === "file" ? "DigitalDocument" : "WebPage",
        name: x.title,
        description: x.desc,
        dateModified: x.updated,
        inLanguage: "ko",
        url: `${SITE_URL}/library/${x.id}/`,
        ...(x.type === "file" ? { encodingFormat: x.format } : {}),
        ...(t ? { image: `${SITE_URL}${t}` } : {}),
        publisher: { "@type": "Organization", name: SITE.name, url: SITE_URL },
      },
      ...(x.guide?.length
        ? [{
            "@type": "FAQPage",
            mainEntity: x.guide.map((g) => ({
              "@type": "Question",
              name: g.q,
              acceptedAnswer: { "@type": "Answer", text: g.a.join(" ") },
            })),
          }]
        : []),
    ],
  };
  const GENERIC = new Set(["checklist", "edu", "set", "log", "record", "form", "daily", "safety", "work", "all", "start", "moel", "kosha"]);
  const topics = (id: string) => id.split("-").filter((t) => !GENERIC.has(t));
  const mine = new Set(topics(x.id));
  const score = (o: typeof x) =>
    (x.related?.includes(o.id) || o.related?.includes(x.id) ? 100 : 0) +
    topics(o.id).filter((t) => mine.has(t)).length * 10 + (o.field === x.field ? 2 : 0) + (o.category === x.category ? 1 : 0);
  const related = allLibrary()
    .filter((o) => o.id !== x.id)
    .map((o) => ({ o, s: score(o) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 4)
    .map((r) => r.o);
  const here = `/library/${x.id}/`;
  const rows = libraryRows();
  const stat = [viewsText(`/library/${x.id}/`), x.type === "file" ? downloadsText(x.id) : null].filter(Boolean).join(" · ");
  const btn = "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-accent px-6 text-[17px] font-bold text-white hover:text-white hover:no-underline";

  return (
    <>
      <Header active="library" />
      <div className="mx-auto flex max-w-[860px] flex-col gap-4 px-4 pt-6 pb-12 sm:px-5">
        <div className="text-[14px] text-muted">
          <Link href="/library/">자료실</Link> › {x.category}
        </div>
        <article className="card flex flex-col gap-4 p-5 sm:p-7">
          <div className="flex items-start gap-4">
            <FormatTile format={x.format} size={64} />
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <FieldChip field={x.field} />
                <span className="text-muted">{x.category} · {x.source} · {fmtDate(x.updated)}{stat && ` · ${stat}`}</span>
              </div>
              <h1 className="m-0 text-[24px] leading-snug font-extrabold tracking-[-0.5px] sm:text-[28px]">{x.title}</h1>
            </div>
          </div>
          {x.reviewed === false && <Notice><strong>검수 전</strong></Notice>}
          <p className="m-0 text-[16px] leading-[1.8]">{x.desc}</p>

          <div>
            {x.type === "file" ? (
              <a className={btn} href={`${BASE_PATH}/library/${x.file}`} download>
                내려받기 <span className="text-[14px] font-normal opacity-90">{x.format}</span>
              </a>
            ) : (
              <a className={btn} href={x.url} target="_blank" rel="noopener">
                원본 자료 보러 가기 ↗
              </a>
            )}
          </div>

          {thumb && (
            <figure className="m-0 overflow-hidden rounded-md border border-line-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb} alt={`${x.title} 첫 장`} width={760} height={400} loading="lazy" decoding="async" className="block h-auto w-full" />
            </figure>
          )}
          {g && (
            <>
              <Part title="언제 쓰나"><Bullets list={g.when} /></Part>
              <Part title={g.labels?.write ?? "작성 방법"}><Steps rows={g.write} /></Part>
              {g.sample && (
                <Part title={g.sample.title}>
                  <dl className="m-0 border-t border-line text-[15px] leading-[1.7]">
                    {g.sample.rows.map(([k, v]) => (
                      <div key={k} className="grid gap-x-4 border-b border-line-soft py-2 last:border-b-0 sm:grid-cols-[170px_minmax(0,1fr)]">
                        <dt className="font-bold">{k}</dt>
                        <dd className="m-0">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </Part>
              )}
              <Part title={g.labels?.law ?? "작성 근거"}>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] leading-[1.7]">
                  {g.law.map(([k, v]) => (
                    <li key={k}><strong>{k}</strong><br />{v}</li>
                  ))}
                </ul>
              </Part>
              <Part title="활용 방법"><Bullets list={g.use} /></Part>
              <Part title="자주 틀리는 점"><Bullets list={g.miss} /></Part>
            </>
          )}
          {x.basis && !g && (
            <p className="m-0 rounded-md border border-line px-4 py-3 text-[14px] leading-relaxed"><strong>법적 근거</strong> · {x.basis}</p>
          )}
          {x.groups && x.groups.length > 0 && (
            <section className="flex flex-col gap-3 border-t border-line pt-5">
              <h2 className="m-0 text-[18px] font-extrabold">{x.itemsTitle ?? `들어 있는 점검 항목 (${x.groups.reduce((n, g) => n + g.items.length, 0)}개)`}</h2>
              {x.groups.map((gr) => (
                <div key={gr.title}>
                  <h3 className="m-0 mb-1 text-[15px] font-bold">{gr.title}</h3>
                  <ol className="m-0 pl-5 text-[15px] leading-[1.8]">{gr.items.map((h) => <li key={h}>{h}</li>)}</ol>
                </div>
              ))}
            </section>
          )}
          {!x.groups && x.items && x.items.length > 0 && (
            <section className="border-t border-line pt-5">
              <h2 className="m-0 mb-1.5 text-[18px] font-extrabold">{x.itemsTitle ?? `들어 있는 점검 항목 (${x.items.length}개)`}</h2>
              <ol className="m-0 pl-5 text-[15px] leading-[1.8]">{x.items.map((h) => <li key={h}>{h}</li>)}</ol>
            </section>
          )}
          {x.guide && x.guide.length > 0 && (
            <section className="flex flex-col gap-3 border-t border-line pt-5">
              <h2 className="m-0 text-[18px] font-extrabold">{g && (!x.guideTitle || x.guideTitle === "작성 방법") ? "자주 묻는 질문" : x.guideTitle ?? "점검 방법"}</h2>
              {x.guide.map((g) => (
                <div key={g.q} className="border-t border-line-soft pt-3 first:border-t-0 first:pt-0">
                  <h3 className="m-0 mb-1 text-[16px] font-bold">{g.q}</h3>
                  <ul className="m-0 list-disc pl-5 text-[15px] leading-[1.8]">{g.a.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              ))}
            </section>
          )}
          {x.howto && x.howto.length > 0 && (
            <section className="rounded-md bg-accent-soft p-4">
              <h2 className="m-0 mb-1.5 text-[16px] font-extrabold text-accent-ink">참고</h2>
              <ul className="m-0 list-disc pl-5 text-[15px] leading-[1.8]">{x.howto.map((h) => <li key={h}>{h}</li>)}</ul>
            </section>
          )}
          {inv && (
            <Link href={`/inventory/${inv.slug}/`} className="text-[15px] font-bold">{`${inv.title} 지침 인벤토리 →`}</Link>
          )}
          {mk && (
            <Link href={`/market/#${mk.key}`} className="text-[15px] font-bold">{`안전장터: ${mk.name} 보호구·장비 →`}</Link>
          )}
          {x.tool && <Link href={x.tool.href} className="text-[15px] font-bold">{x.tool.label} →</Link>}
          {x.report && (
            <Link href={`/reports/${x.report}/`} className="text-[15px] font-bold">관련 이슈리포트 읽기 →</Link>
          )}
          <FeedbackLink label={`${x.title} (${x.id})`} />
          <Link href="/contact/#request" className="text-[15px] font-bold">필요한 양식 요청하기 →</Link>
          {x.type !== "file" && <p className="m-0 text-[13px] text-muted">저작권 {x.source}</p>}
          {x.source.startsWith(SITE.name) && <AuthorBox label="제작·검수" />}
        </article>

        <AdSlot slot="edu_inline" />

        {related.length > 0 && (
          <section className="card flex flex-col p-5">
            <h2 className="m-0 mb-1 text-[17px] font-extrabold">함께 보는 자료</h2>
            {related.map((o) => (
              <Link key={o.id} href={`/library/${o.id}/`} className="flex items-center gap-2 border-t border-line-soft py-3 text-[15px] first:border-t-0">
                <FormatBadge format={o.format} /> {o.title}
              </Link>
            ))}
          </section>
        )}

        <Comments page={`library/${x.id}`} />

        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="m-0 text-[19px] font-extrabold">자료실</h2>
            <Link href="/library/" className="rounded border border-ink bg-white px-4 py-1.5 text-[14px] font-bold text-ink hover:text-ink">목록</Link>
          </div>
          <BoardList
            pinned={rows.filter((r) => r.pin && r.href !== here).sort((a, b) => a.pin! - b.pin!)}
            rows={nearRows(rows.filter((r) => !r.pin || r.href === here), here)}
            current={here}
            source
            sourceLabel="형식"
          />
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Footer />
    </>
  );
}
