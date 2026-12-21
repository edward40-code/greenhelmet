"use client";

import { useEffect } from "react";
import { BASE_PATH } from "@/lib/site";

/** 내려간 글 주소(사고속보·소식·리포트·자료)로 들어오면 그 목록으로 보낸다.
 *  정적 호스팅이라 서버 리디렉트가 없어 404 화면에서 옮긴다. 목록 주소 자체는 옮기지 않아 되돌이가 없다 */
export default function GoneRedirect() {
  useEffect(() => {
    const p = location.pathname.slice(BASE_PATH.length);
    const m = p.match(/^\/(accidents|news|reports|library|inventory|tools)\/[^/]+/);
    if (m) location.replace(`${BASE_PATH}/${m[1]}/`);
  }, []);
  return null;
}
