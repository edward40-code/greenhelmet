import { SITE, SITE_URL } from "@/lib/site";
import { allReports } from "@/lib/reports";
import { allNews, slugOf } from "@/lib/news";
import { allAccidents } from "@/lib/accidents";
import { allLibrary } from "@/lib/library";

export const dynamic = "force-static";

/** 새 글 알림용 RSS. 네이버 서치어드바이저 'RSS 제출'에 이 주소를 넣으면 새 글을 더 빨리 수집한다.
 *  색인하는 글만 싣는다(요약이 있는 소식·사고속보, 이슈리포트, 자료실). */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (d: string) => new Date(`${d.slice(0, 10)}T09:00:00+09:00`).toUTCString();

export function GET() {
  type It = { path: string; title: string; desc: string; date: string; cat: string };
  const items: It[] = [
    ...allReports().map((r) => ({ path: `/reports/${r.slug}/`, title: r.title, desc: r.summary, date: r.date, cat: "이슈리포트" })),
    ...allNews().filter((x) => x.summary).map((x) => ({ path: `/news/${slugOf(x.id)}/`, title: x.title, desc: x.summary!, date: x.date, cat: "소식" })),
    ...allAccidents().filter((x) => x.summary).map((x) => ({ path: `/accidents/${slugOf(x.id)}/`, title: x.title, desc: x.summary!, date: x.date, cat: "사고속보" })),
    ...allLibrary().filter((x) => x.updated).map((x) => ({ path: `/library/${x.id}/`, title: x.title, desc: x.desc, date: x.updated!, cat: "자료실" })),
  ]
    .filter((x) => /^\d{4}-\d{2}-\d{2}/.test(x.date))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 60);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE_URL}/</link>
<description>${esc(SITE.description)}</description>
<language>ko</language>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items.length ? `<lastBuildDate>${rfc822(items[0].date)}</lastBuildDate>\n` : ""}${items
    .map(
      (x) => `<item>
<title>${esc(x.title)}</title>
<link>${SITE_URL}${x.path}</link>
<guid isPermaLink="true">${SITE_URL}${x.path}</guid>
<description>${esc(x.desc)}</description>
<category>${x.cat}</category>
<pubDate>${rfc822(x.date)}</pubDate>
</item>`,
    )
    .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
