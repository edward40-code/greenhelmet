import site from "@/content/site.json";

export const SITE = site as {
  name: string;
  tagline: string;
  description: string;
  operator: string | null;
  contactEmail: string | null;
  /** 카카오톡 채널 홈 주소(예: https://pf.kakao.com/_xxxx). 비어 있으면 알림 받기 상자를 숨긴다 */
  kakaoChannel: string | null;
  /** 구글 애드센스. client: 게시자 ID(ca-pub-…) → 사이트 확인 meta 태그. serve: 승인 뒤 광고 스크립트를 싣는다.
   *  policyFrom: 개인정보처리방침 광고 쿠키 항목 시행일(방침 7항: 7일 전 공지), noticeDate: 공지일 */
  adsense: { client: string | null; serve: boolean; policyFrom: string; noticeDate: string };
  /** 구글 설문지 '미리 채워진 링크'(…/viewform?usp=pp_url&entry.N=…). 비어 있으면 의견 보내기 링크를 숨긴다 */
  feedbackForm: string | null;
  /** 댓글(comments/ 의 Cloudflare 서버). api: 서버 주소(비우면 댓글 상자 숨김), from: 시작일(이용약관·개인정보처리방침 7일 전 공지), noticeDate: 공지일 */
  comments: { api: string | null; from: string; noticeDate: string };
  policyEffectiveDate: string;
  verification: { google: string | null; naver: string | null };
  /** gaId: GA4 측정 ID(G-...), gaProperty: 숫자 속성 ID(조회수 수집용), since: 집계 시작일 */
  analytics: { gaId: string | null; gaProperty: string | null; since: string };
};

/** GitHub Pages 하위 경로(예: /greenhelmet). 로컬에서는 빈 값 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** 배포 주소. 배포할 때 NEXT_PUBLIC_SITE_URL 환경변수로 정한다. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** 공유 썸네일(og:image). scripts/make_og.py 로 만든 public/og.png. 하위 경로 배포라 전체 주소로 적는다.
 *  페이지에서 openGraph를 따로 쓰면 상위 값이 통째로 바뀌므로 images: OG_IMAGES 를 함께 넣는다. */
export const OG_IMAGES = [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: `${site.name}, ${site.tagline}` }];
