import { SITE, SITE_URL } from "@/lib/site";

/** 검색엔진용 구조화 데이터(schema.org). 화면에는 보이지 않는다. */
export default function JsonLd({ data }: { data: object }) {
  // </script> 로 태그가 끊기지 않도록 < 를 이스케이프
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const PUBLISHER = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: SITE.name,
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
};

/** 소식·사고속보 상세: 이동 경로 + 기사 정보 */
export function articleLd(o: { section: string; sectionPath: string; path: string; title: string; description: string; date: string; source?: string; sourceUrl?: string }) {
  const url = `${SITE_URL}${o.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: o.section, item: `${SITE_URL}${o.sectionPath}` },
          { "@type": "ListItem", position: 2, name: o.title, item: url },
        ],
      },
      {
        "@type": "Article",
        headline: o.title.slice(0, 110),
        description: o.description,
        datePublished: o.date,
        inLanguage: "ko",
        articleSection: o.section,
        mainEntityOfPage: url,
        author: { "@id": `${SITE_URL}/#org` },
        publisher: PUBLISHER,
        image: `${SITE_URL}/og.png`,
        ...(o.sourceUrl ? { isBasedOn: { "@type": "NewsArticle", url: o.sourceUrl, ...(o.source ? { publisher: { "@type": "Organization", name: o.source } } : {}) } } : {}),
      },
    ],
  };
}
