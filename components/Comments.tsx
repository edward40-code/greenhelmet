"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";

type C = { id: number; name: string; body: string; created_at: number };

/** 댓글 상자. page 예: "library/edu-sapa". site.json comments.api 가 비어 있거나 시작일 전이면 보이지 않는다 */
export default function Comments({ page }: { page: string }) {
  const api = SITE.comments.api;
  const open = !!api && new Date().toISOString().slice(0, 10) >= SITE.comments.from;
  const [list, setList] = useState<C[] | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"" | "sending" | "done" | "error">("");
  const [err, setErr] = useState("");
  const shown = useRef(0);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open || !box.current) return;
    shown.current = Date.now();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch(`${api}/comments?page=${encodeURIComponent(page)}`)
        .then((r) => (r.ok ? r.json() : { comments: [] }))
        .then((d) => setList(d.comments ?? []))
        .catch(() => setList([]));
    }, { rootMargin: "400px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [open, api, page]);

  if (!open) return null;

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const hp = (e.currentTarget.elements.namedItem("homepage") as HTMLInputElement).value;
    if (body.trim().length < 2) { setState("error"); setErr("댓글을 두 글자 이상 적어 주세요."); return; }
    setState("sending");
    try {
      const r = await fetch(`${api}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page, name, body, homepage: hp, elapsed: Date.now() - shown.current }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || String(r.status));
      setState("done"); setBody("");
    } catch (x) {
      const code = x instanceof Error ? x.message : "";
      setState("error");
      setErr(
        code === "slow" ? "잠시 뒤에 다시 등록해 주세요." :
        code === "long" ? "댓글은 1,000자까지 쓸 수 있습니다." :
        code === "links" ? "링크는 두 개까지만 넣을 수 있습니다." :
        "등록하지 못했습니다. 잠시 뒤에 다시 시도해 주세요."
      );
    }
  }

  const date = (s: number) => {
    const d = new Date(s * 1000);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <section ref={box} id="comments" className="card flex flex-col gap-4 p-5 sm:p-6">
      <h2 className="m-0 text-[18px] font-extrabold">댓글{list && list.length > 0 ? ` ${list.length}` : ""}</h2>

      {list && list.length > 0 && (
        <ul className="m-0 flex list-none flex-col p-0">
          {list.map((c) => (
            <li key={c.id} className="border-t border-line-soft py-3 first:border-t-0 first:pt-0">
              <div className="mb-1 text-[13px] text-muted"><strong className="text-ink">{c.name}</strong> · {date(c.created_at)}</div>
              <p className="m-0 text-[15px] leading-[1.75] break-words whitespace-pre-wrap">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      {state === "done" ? (
        <p className="m-0 rounded-md bg-accent-soft px-4 py-3 text-[15px] font-bold text-accent-ink">
          등록했습니다. 운영자 확인 뒤에 보입니다.{" "}
          <button type="button" className="font-bold text-accent underline" onClick={() => setState("")}>하나 더 쓰기</button>
        </p>
      ) : (
        <form onSubmit={send} className="flex flex-col gap-2.5">
          <input className="field sm:max-w-[240px]" name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="이름 (비우면 익명)" aria-label="이름" autoComplete="nickname" />
          <textarea className="field min-h-[110px] py-2.5 leading-relaxed" name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} placeholder="자료를 써 보신 경험, 궁금한 점, 틀린 곳을 남겨 주세요" aria-label="댓글" required />
          {/* 사람에게는 보이지 않는 칸. 자동 등록 프로그램이 채우면 저장하지 않는다 */}
          <input type="text" name="homepage" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-px w-px opacity-0" />
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={state === "sending"} className="min-h-[44px] rounded-md bg-accent px-5 text-[15px] font-bold text-white disabled:opacity-60">
              {state === "sending" ? "등록 중" : "댓글 등록"}
            </button>
            <span className="text-[13px] text-muted">
              운영자 확인 뒤 공개 · <Link href="/terms/#comments">댓글 운영 기준</Link>
            </span>
          </div>
          {state === "error" && <p className="m-0 text-[14px] font-bold text-danger">{err}</p>}
        </form>
      )}
    </section>
  );
}
