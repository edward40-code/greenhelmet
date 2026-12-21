import type { Metadata } from "next";
import Link from "next/link";
import DocShell from "@/components/DocShell";
import { SITE } from "@/lib/site";
import { AUTHOR } from "@/lib/author";

export const metadata: Metadata = {
  title: "문의",
  description: `${SITE.name} 문의 안내. 자료 요청, 자료·법령 내용 정정, 사고속보 정정·삭제 요청, 저작권 문의를 받습니다.`,
  alternates: { canonical: "/contact/" },
};

export default function Page() {
  return (
    <DocShell title="문의">
      {SITE.contactEmail && (
        <>
          <h2>이메일</h2>
          <p><a href={`mailto:${SITE.contactEmail}`}><strong>{SITE.contactEmail}</strong></a></p>
        </>
      )}

      <h2>받는 문의</h2>
      <ul>
        <li id="request"><strong>자료 요청</strong>: 자료실에 없는 양식, 점검표, 교육자료. 업종과 쓰는 곳을 함께 적어 주세요</li>
        <li><strong>자료·법령 내용 정정</strong>: 점검표 항목, 조문 번호, 계산식, 시험 정보가 원문과 다를 때</li>
        <li><strong>사고속보 정정·삭제</strong>: 보도 내용이 바뀌었거나 사실과 다를 때, 당사자·관계자의 게재 중단 요청</li>
        <li><strong>저작권</strong>: 이 사이트에 안내된 자료나 인용에 대한 권리자 문의</li>
        <li><strong>개인정보</strong>: 댓글 등 이 사이트가 받은 정보의 열람·삭제 요청 (<Link href="/privacy/">개인정보처리방침</Link>)</li>
      </ul>

      <h2>보낼 때 적어 주세요</h2>
      <ul>
        <li>해당 페이지 주소</li>
        <li>고칠 부분과 근거 (법령 조문, 공고문, 원문 기사 주소)</li>
        <li>답장 받을 이메일</li>
      </ul>

      <h2>정정 처리</h2>
      <p>
        보내 주신 근거를 국가법령정보센터 현행 원문, 한국산업인력공단 공고, 원문 기사와 대조해 확인한 뒤 고칩니다. 사고속보는 보도 범위를 넘는 실명·추정 내용을 싣지 않으며, 정정·삭제 요청이 확인되면 해당 내용을 내리거나 고칩니다.
      </p>
      {SITE.feedbackForm && (
        <p>
          자료실 자료에 대한 짧은 의견은 각 자료 페이지의 <strong>이 자료에 의견 보내기</strong>로도 보낼 수 있습니다.
        </p>
      )}

      <h2>운영</h2>
      <p>
        {SITE.operator ?? SITE.name} · 운영자 {AUTHOR.name} ({AUTHOR.role}). 자세한 소개는 <Link href="/about/#operator">소개</Link>에 있습니다.
      </p>
    </DocShell>
  );
}
