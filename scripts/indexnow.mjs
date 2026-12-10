// 배포가 끝나면 최근 이틀 안에 바뀐 주소를 IndexNow로 알린다 (네이버·빙 등이 함께 받는다).
// 키 파일: public/f89f058773910f9e4b701cb45d75aaa5.txt  (사이트 소유 확인용 공개 파일, 비밀번호 아님)
// 실패해도 배포에는 영향이 없다.
const KEY = "f89f058773910f9e4b701cb45d75aaa5";
const SITE = (process.argv[2] || "https://greenhelmet.co.kr").replace(/\/$/, "");
const host = new URL(SITE).host;

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const since = Date.now() - 2 * 24 * 3600 * 1000;
const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map((m) => ({ loc: m[1].match(/<loc>(.*?)<\/loc>/)?.[1], mod: m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1] }))
  .filter((u) => u.loc && u.mod && Date.parse(u.mod) >= since)
  .map((u) => u.loc)
  .slice(0, 1000);

if (urls.length === 0) {
  console.log("알릴 새 주소 없음");
} else {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
  });
  console.log("IndexNow", res.status, urls.length, "개 주소");
}
