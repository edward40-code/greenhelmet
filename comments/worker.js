// 그린헬멧기사 댓글 서버 (Cloudflare Workers + D1)
//  GET  /comments?page=library/edu-sapa     공개된 댓글 목록
//  POST /comments                           새 댓글 (승인 대기로 저장)
//  GET  /admin                              운영자 승인 화면
//  GET  /admin/api/list?status=pending      운영자: 목록 (비밀번호 필요)
//  POST /admin/api/act                      운영자: 승인·삭제 (비밀번호 필요)
// 비밀번호는 Cloudflare 비밀값 ADMIN_PASSWORD (운영자가 직접 넣는다)

const PAGE_RE = /^(library|reports)\/[a-z0-9][a-z0-9-]{0,119}$/;
const NAME_MAX = 20;
const BODY_MIN = 2;
const BODY_MAX = 1000;
const PENDING_CAP = 300; // 승인 대기가 이만큼 쌓이면 더 받지 않는다 (도배 대비)

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (!env.ADMIN_PASSWORD) return json({ error: "not_ready" }, 503);
      if (url.pathname === "/comments") return await publicApi(req, env, url);
      if (url.pathname === "/admin" || url.pathname === "/admin/") return adminPage();
      if (url.pathname.startsWith("/admin/api/")) return await adminApi(req, env, url);
      return new Response("Not found", { status: 404 });
    } catch (e) {
      console.error(e);
      return json({ error: "server" }, 500, cors(req, env));
    }
  },
};

// ───────── 공개 ─────────

async function publicApi(req, env, url) {
  const h = cors(req, env);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });

  if (req.method === "GET") {
    const page = url.searchParams.get("page") || "";
    if (!PAGE_RE.test(page)) return json({ error: "page" }, 400, h);
    const { results } = await env.DB.prepare(
      "SELECT id, name, body, created_at FROM comments WHERE page = ? AND status = 'approved' ORDER BY created_at ASC LIMIT 200"
    ).bind(page).all();
    return json({ comments: results }, 200, { ...h, "Cache-Control": "public, max-age=30" });
  }

  if (req.method === "POST") {
    if (!h["Access-Control-Allow-Origin"]) return json({ error: "origin" }, 403);
    let d;
    try { d = await req.json(); } catch { return json({ error: "format" }, 400, h); }
    const page = String(d.page || "");
    const name = clean(d.name, NAME_MAX) || "익명";
    const body = clean(d.body, BODY_MAX + 1);
    if (!PAGE_RE.test(page)) return json({ error: "page" }, 400, h);
    if (body.length < BODY_MIN) return json({ error: "short" }, 400, h);
    if (body.length > BODY_MAX) return json({ error: "long" }, 400, h);
    // 사람이 아닌 것으로 보이면 저장하지 않되, 받은 것처럼 답한다
    if (d.homepage) return json({ ok: true }, 200, h);
    if (!(Number(d.elapsed) >= 3000)) return json({ ok: true }, 200, h);
    if ((body.match(/https?:\/\//gi) || []).length > 2) return json({ error: "links" }, 400, h);

    const now = Math.floor(Date.now() / 1000);
    const key = await ipKey(req, env, "c");
    await env.DB.prepare("DELETE FROM hits WHERE at < ?").bind(now - 86400).run();
    const recent = await count(env, "SELECT COUNT(*) AS n FROM hits WHERE key = ? AND at > ?", key, now - 600);
    const today = await count(env, "SELECT COUNT(*) AS n FROM hits WHERE key = ?", key);
    if (recent >= 3 || today >= 20) return json({ error: "slow" }, 429, h);
    const pending = await count(env, "SELECT COUNT(*) AS n FROM comments WHERE status = 'pending'");
    if (pending >= PENDING_CAP) return json({ error: "busy" }, 503, h);

    await env.DB.batch([
      env.DB.prepare("INSERT INTO hits (key, at) VALUES (?, ?)").bind(key, now),
      env.DB.prepare("INSERT INTO comments (page, name, body, status, created_at) VALUES (?, ?, ?, 'pending', ?)").bind(page, name, body, now),
    ]);
    return json({ ok: true, pending: true }, 200, h);
  }

  return json({ error: "method" }, 405, h);
}

// ───────── 운영자 ─────────

async function adminApi(req, env, url) {
  const now = Math.floor(Date.now() / 1000);
  const key = await ipKey(req, env, "a");
  const fails = await count(env, "SELECT COUNT(*) AS n FROM hits WHERE key = ? AND at > ?", key, now - 3600);
  if (fails >= 10) return json({ error: "locked" }, 429);
  const given = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (!(await same(given, env.ADMIN_PASSWORD))) {
    await env.DB.prepare("INSERT INTO hits (key, at) VALUES (?, ?)").bind(key, now).run();
    return json({ error: "password" }, 401);
  }

  if (url.pathname === "/admin/api/list" && req.method === "GET") {
    const status = url.searchParams.get("status") === "approved" ? "approved" : "pending";
    const { results } = await env.DB.prepare(
      `SELECT id, page, name, body, status, created_at FROM comments WHERE status = ? ORDER BY created_at ${status === "pending" ? "ASC" : "DESC"} LIMIT 200`
    ).bind(status).all();
    const pending = await count(env, "SELECT COUNT(*) AS n FROM comments WHERE status = 'pending'");
    const approved = await count(env, "SELECT COUNT(*) AS n FROM comments WHERE status = 'approved'");
    return json({ comments: results, pending, approved });
  }

  if (url.pathname === "/admin/api/act" && req.method === "POST") {
    let d;
    try { d = await req.json(); } catch { return json({ error: "format" }, 400); }
    const id = Number(d.id);
    if (!Number.isInteger(id)) return json({ error: "id" }, 400);
    if (d.action === "approve") await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
    else if (d.action === "delete") await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
    else return json({ error: "action" }, 400);
    return json({ ok: true });
  }

  return json({ error: "not_found" }, 404);
}

// ───────── 도움 함수 ─────────

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/** 글자 정리: 제어문자 제거, 줄바꿈은 3줄 이상 이어지지 않게, 앞뒤 공백 제거, 길이 제한 */
function clean(v, max) {
  return String(v ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

async function count(env, sql, ...args) {
  const r = await env.DB.prepare(sql).bind(...args).first();
  return Number(r?.n || 0);
}

/** IP를 그대로 두지 않고, 날짜마다 바뀌는 열쇠로 바꾼 값 */
async function ipKey(req, env, kind) {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.ADMIN_PASSWORD), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${kind}|${ip}|${day}`));
  return kind + ":" + [...new Uint8Array(sig)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y) && a.length > 0;
}

// ───────── 운영자 화면 ─────────

function adminPage() {
  return new Response(ADMIN_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "Referrer-Policy": "no-referrer",
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
    },
  });
}

const ADMIN_HTML = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>댓글 관리 · 그린헬멧기사</title>
<style>
body{margin:0;font-family:"Pretendard","Malgun Gothic",sans-serif;background:#f4f6f5;color:#16242b}
main{max-width:760px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:22px;margin:0 0 16px}
.box{background:#fff;border:1px solid #dfe5e2;border-radius:8px;padding:16px;margin-bottom:12px}
input[type=password]{font-size:16px;padding:10px;border:1px solid #c9d2ce;border-radius:6px;width:240px}
button{font-size:15px;font-weight:700;padding:9px 16px;border-radius:6px;border:1px solid #1e6b45;background:#1e6b45;color:#fff;cursor:pointer}
button.ghost{background:#fff;color:#16242b;border-color:#c9d2ce}
button.del{background:#fff;color:#b3261e;border-color:#e6b8b5}
.tabs{display:flex;gap:8px;margin:12px 0}
.tabs button[aria-pressed=false]{background:#fff;color:#16242b;border-color:#c9d2ce}
.meta{font-size:13px;color:#5b6b72;margin-bottom:6px}
.meta a{color:#1f5fa8}
.body{white-space:pre-wrap;font-size:15px;line-height:1.7;margin:0 0 10px}
.row{display:flex;gap:8px}
#msg{font-size:14px;color:#b3261e;margin-top:8px}
</style></head><body><main>
<h1>그린헬멧기사 댓글 관리</h1>
<div class="box" id="login">
  <input type="password" id="pw" placeholder="관리 비밀번호" autocomplete="current-password">
  <button id="go">열기</button>
  <div id="msg"></div>
</div>
<div id="app" hidden>
  <div class="tabs">
    <button id="t-pending" aria-pressed="true">승인 대기 <span id="n-pending"></span></button>
    <button id="t-approved" aria-pressed="false">공개 중 <span id="n-approved"></span></button>
    <button class="ghost" id="reload">새로고침</button>
  </div>
  <div id="list"></div>
</div>
<script>
const SITE = "https://greenhelmet.co.kr/";
let pw = sessionStorage.getItem("gh_pw") || "", tab = "pending";
const $ = (id) => document.getElementById(id);
async function api(path, opt = {}) {
  const r = await fetch(path, { ...opt, headers: { "Content-Type": "application/json", Authorization: "Bearer " + pw } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || r.status);
  return d;
}
function el(tag, props = {}, kids = []) { const e = document.createElement(tag); Object.assign(e, props); kids.forEach((k) => e.append(k)); return e; }
function when(s) { return new Date(s * 1000).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" }); }
async function load() {
  const d = await api("/admin/api/list?status=" + tab);
  $("n-pending").textContent = d.pending; $("n-approved").textContent = d.approved;
  $("t-pending").setAttribute("aria-pressed", tab === "pending"); $("t-approved").setAttribute("aria-pressed", tab === "approved");
  const list = $("list"); list.replaceChildren();
  if (!d.comments.length) list.append(el("div", { className: "box", textContent: tab === "pending" ? "승인을 기다리는 댓글이 없습니다." : "공개 중인 댓글이 없습니다." }));
  for (const c of d.comments) {
    const link = el("a", { href: SITE + c.page + "/", target: "_blank", rel: "noopener", textContent: c.page });
    const btns = el("div", { className: "row" });
    if (c.status === "pending") btns.append(el("button", { textContent: "승인", onclick: () => act(c.id, "approve") }));
    btns.append(el("button", { className: "del", textContent: "삭제", onclick: () => { if (confirm("이 댓글을 지울까요? 되돌릴 수 없습니다.")) act(c.id, "delete"); } }));
    list.append(el("div", { className: "box" }, [
      el("div", { className: "meta" }, [c.name + " · " + when(c.created_at) + " · ", link]),
      el("p", { className: "body", textContent: c.body }),
      btns,
    ]));
  }
}
async function act(id, action) { try { await api("/admin/api/act", { method: "POST", body: JSON.stringify({ id, action }) }); await load(); } catch (e) { alert("실패: " + e.message); } }
async function openApp() {
  try { await load(); sessionStorage.setItem("gh_pw", pw); $("login").hidden = true; $("app").hidden = false; }
  catch (e) { $("msg").textContent = e.message === "password" ? "비밀번호가 맞지 않습니다." : e.message === "locked" ? "잠시 뒤 다시 시도하세요." : "열지 못했습니다: " + e.message; sessionStorage.removeItem("gh_pw"); }
}
$("go").onclick = () => { pw = $("pw").value; openApp(); };
$("pw").onkeydown = (e) => { if (e.key === "Enter") { pw = $("pw").value; openApp(); } };
$("t-pending").onclick = () => { tab = "pending"; load(); };
$("t-approved").onclick = () => { tab = "approved"; load(); };
$("reload").onclick = () => load();
if (pw) openApp();
</script></main></body></html>`;
