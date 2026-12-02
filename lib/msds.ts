/** 물질안전보건자료(MSDS) 글자에서 위험성평가에 쓸 값만 뽑는다.
 *  표로 된 MSDS는 PDF 글자 순서가 섞여 나오므로 항목 번호로 자르지 않고 글자 모양으로 찾는다.
 *  - H코드: 뒤에 유해·위험문구(한글)가 붙은 것만 (2번 항목 형식. 15번 항목의 외국 분류 목록은 빠진다)
 *  - CAS 번호: 끝자리 검사를 통과한 것, 물(7732-18-5) 제외
 *  - 성상: '성상' 뒤 첫 상태 낱말 / 끓는점: 이름 줄과 바로 다음 줄의 ℃ 값 */

export type MsdsInfo = { product: string; hcodes: string[]; cas: string[]; bp: string; form: "dust" | "vapor" | "" };

/** CAS 번호 끝자리 검사 */
export function casOk(c: string) {
  const m = c.match(/^(\d{2,7})-(\d{2})-(\d)$/);
  if (!m) return false;
  const d = (m[1] + m[2]).split("").reverse();
  return d.reduce((a, x, i) => a + Number(x) * (i + 1), 0) % 10 === Number(m[3]);
}

const DUST = /분말|가루|고체|입자|결정|펠렛|펠릿|파우더|플레이크/;
const VAPOR = /액체|액상|기체|가스|에어로졸|스프레이|페이스트|겔|유상/;

export function parseMsds(raw: string): MsdsInfo {
  const t = raw.replace(/\r/g, "").replace(/[ \t ]+/g, " ");

  const pm = t.match(/제품\s*명\s*[:：]?[ ]*([^\n]{2,60})/);
  let product = pm ? pm[1].replace(/^[:：\s-]+/, "").trim() : "";
  if (/^(및|과|\(|코드)/.test(product)) product = "";

  const hcodes = new Set<string>();
  for (const m of t.matchAll(/(H\d{3}[a-zA-Z]{0,2}(?:\s*\+\s*H\d{3}[a-zA-Z]{0,2})*)\s*[:：]?\s*[-–]?\s*(?=[가-힣(])/g)) {
    for (const h of m[1].match(/H\d{3}/g) ?? []) hcodes.add(h);
  }

  const cas: string[] = [];
  for (const m of t.matchAll(/(?<![\d-])(\d{2,7})\s?-\s?(\d{2})\s?-\s?(\d)(?![\d-])/g)) {
    const c = `${m[1]}-${m[2]}-${m[3]}`;
    if (casOk(c) && c !== "7732-18-5" && !cas.includes(c)) cas.push(c);
  }

  let bp = "";
  const lines = t.split("\n");
  for (let i = 0; i < lines.length && !bp; i++) {
    if (!/(끓는|끊는)\s*점|비\s*점/.test(lines[i])) continue;
    for (const ln of [lines[i].replace(/^.*?(끓는|끊는|비)\s*점[^:：\d-]*[:：]?/, ""), lines[i + 1] ?? ""]) {
      if (/자료\s*없음|해당\s*없음/.test(ln)) break;
      if (/인화|녹는|용해|g\/|mmHg|kPa|hPa|증기압|밀도/.test(ln)) continue;
      const c = ln.match(/(-?\d+(?:\.\d+)?)\s*(?:℃|°C|도(?![가-힣]))/);
      if (c) {
        bp = c[1];
        break;
      }
    }
  }

  let form: MsdsInfo["form"] = "";
  const tf = t.replace(/인화성\s*\([^)]*\)|\(고체,\s*기체\)|고체\s*,\s*기체/g, "");
  const om = tf.match(/(성상|물리적\s*상태)[\s\S]{0,80}/) || tf.match(/외관[\s\S]{0,80}/);
  if (om) {
    const d = om[0].search(DUST), v = om[0].search(VAPOR);
    if (d >= 0 && (v < 0 || d < v)) form = "dust";
    else if (v >= 0) form = "vapor";
  }

  return { product, hcodes: Array.from(hcodes), cas, bp, form };
}

/** 브라우저에서 PDF 글자를 읽는다 (pdf.js, 필요할 때만 불러온다) */
export async function pdfText(file: File, base: string): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `${base}/pdfjs/pdf.worker.min.mjs`;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), cMapUrl: `${base}/pdfjs/cmaps/`, cMapPacked: true }).promise;
  const out: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    const lines: string[] = [];
    let line = "";
    let lastY: number | null = null;
    for (const it of tc.items as { str?: string; transform?: number[]; hasEOL?: boolean }[]) {
      if (typeof it.str !== "string" || !it.transform) continue;
      const y = Math.round(it.transform[5]);
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(line);
        line = "";
      }
      line += (line && !line.endsWith(" ") && it.str ? " " : "") + it.str;
      lastY = y;
      if (it.hasEOL) {
        lines.push(line);
        line = "";
        lastY = null;
      }
    }
    if (line) lines.push(line);
    out.push(lines.join("\n"));
  }
  await doc.destroy();
  return out.join("\n");
}
