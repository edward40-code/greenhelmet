import { SITE } from "@/lib/site";

/** 구글 설문지 미리 채워진 링크의 첫 entry 칸에 label을 넣은 주소. 설정이 없으면 null */
export function feedbackHref(label: string) {
  if (!SITE.feedbackForm) return null;
  const u = new URL(SITE.feedbackForm);
  const key = [...u.searchParams.keys()].find((k) => k.startsWith("entry."));
  if (!key) return null;
  u.searchParams.set("usp", "pp_url");
  u.searchParams.set(key, label);
  return u.toString().replaceAll("+", "%20");
}

export default function FeedbackLink({ label }: { label: string }) {
  const href = feedbackHref(label);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener" className="text-[15px] font-bold">
      이 자료에 의견 보내기 ↗
    </a>
  );
}
