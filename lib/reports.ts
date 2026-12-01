import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { BASE_PATH } from "./site";
import { viewCount } from "./views";
import { fieldName } from "./fields";
import type { BoardRow } from "@/components/BoardList";

export type Report = {
  slug: string;
  title: string;
  series?: string; // 연재명 (예: 감사관의 눈 1)
  date: string;
  field: string;
  summary: string;
  sources: string[];
  reviewed: boolean;
  pin: number; // 추천글 순서. 1부터, 0이면 추천글 아님
  related: string[]; // 함께 받을 자료 id: 머리말 related(" | "로 나눔, "없음"이면 안 보임), 없으면 본문에 건 /library/{id}/ 링크 순서대로
  html: string;
};

const DIR = path.join(process.cwd(), "content", "reports");

/** 맨 위 --- 사이의 "키: 값" 줄을 읽는다. sources는 " | "로 나눈다. */
function parse(file: string): Report {
  const raw = readFileSync(path.join(DIR, file), "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: 머리말(---)이 없습니다`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return {
    slug: file.replace(/\.md$/, ""),
    title: meta.title ?? file,
    series: meta.series || undefined,
    date: meta.date ?? "",
    field: meta.field ?? "common",
    summary: meta.summary ?? "",
    sources: meta.sources ? meta.sources.split(" | ") : [],
    reviewed: meta.reviewed === "true",
    pin: Number(meta.pin) || 0,
    related: meta.related
      ? meta.related === "없음" ? ["-"] : meta.related.split(" | ").map((s) => s.trim()).filter(Boolean)
      : [...new Set([...m[2].matchAll(/\]\(\/library\/([a-z0-9-]+)\/?\)/g)].map((x) => x[1]))],
    html: (marked.parse(m[2], { async: false }) as string)
      // 사이트 안 링크(/tools/...)에 배포 하위 경로를 붙이고, 바깥 링크는 새 창으로
      .replace(/href="\/(?!\/)/g, `href="${BASE_PATH}/`)
      .replace(/<a href="(https?:\/\/)/g, '<a target="_blank" rel="noopener" href="$1'),
  };
}

export function allReports(): Report[] {
  let files: string[] = [];
  try {
    files = readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  } catch {}
  return files.map(parse).sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}

/** 게시판 목록에 쓰는 줄. 번호는 오래된 글이 1번 */
export function reportRows(): BoardRow[] {
  const all = allReports();
  return all.map((r, i) => {
    const series = r.series?.replace(/ \d+$/, "");
    return {
      href: `/reports/${r.slug}/`,
      no: all.length - i,
      title: r.title,
      cat: series ?? fieldName(r.field),
      date: r.date,
      views: viewCount(`/reports/${r.slug}/`),
      keys: [`tab:${r.field}`, ...(series ? [`tab:${series}`] : [])],
      pin: r.pin,
      note: r.reviewed ? undefined : "검수 전",
    };
  });
}

export const getReport = (slug: string) => allReports().find((r) => r.slug === slug);
