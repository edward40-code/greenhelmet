import type { Metadata } from "next";
import DocShell from "@/components/DocShell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: `${SITE.name} 개인정보처리방침입니다.`,
  alternates: { canonical: "/privacy/" },
};

export default function Page() {
  const who = SITE.operator ?? "사이트 운영자";
  const ad = SITE.adsense;
  const today = new Date().toISOString().slice(0, 10);
  const pending = today < ad.policyFrom;
  const cm = SITE.comments;
  const cmPending = today < cm.from;
  const dot = (d: string) => d.split("-").map(Number).join(". ") + ".";
  const effective = [SITE.policyEffectiveDate, ad.policyFrom, cm.from].filter((d) => d <= today).sort().pop() ?? SITE.policyEffectiveDate;
  const cmFrom = cmPending ? <strong>({dot(cm.from)}부터) </strong> : null;
  return (
    <DocShell title="개인정보처리방침">
      <p className="text-[14px] text-muted">시행일: {effective}</p>
      {pending && (
        <p className="rounded-md border border-line px-4 py-3 text-[15px]">
          <strong>변경 예정 안내</strong> (공지일 {dot(ad.noticeDate)}) · {dot(ad.policyFrom)}부터 3항에 Google 애드센스 광고 쿠키 안내가 추가됩니다.
        </p>
      )}
      {cmPending && (
        <p className="rounded-md border border-line px-4 py-3 text-[15px]">
          <strong>변경 예정 안내</strong> (공지일 {dot(cm.noticeDate)}) · {dot(cm.from)}부터 댓글 기능을 열면서 1항에 댓글로 받는 정보, 5항에 댓글 저장을 맡기는 업체(Cloudflare)와 국외 이전 내용이 추가됩니다.
        </p>
      )}
      <p>{who}(이하 ‘운영자’)는 「개인정보 보호법」에 따라 이용자의 개인정보를 보호하고 관련 고충을 처리하기 위해 이 방침을 둡니다.</p>

      <h2>1. 수집하는 개인정보</h2>
      <p>현재 {SITE.name}는 회원가입, 로그인, 문의 양식을 운영하지 않으며, 이용자에게 연락처 등 개인정보를 입력받지 않습니다.</p>
      <p>{cmFrom}<strong>댓글</strong> · 자료실과 이슈리포트에 댓글을 남기면 이용자가 적은 이름(선택, 비우면 ‘익명’), 댓글 내용, 작성 일시를 저장합니다. 이용 목적은 댓글 게시이며, 이용자가 삭제를 요청하거나 운영자가 이용약관 제5조의2에 따라 지울 때까지 보관합니다. 도배를 막기 위해 접속 IP 주소를 날마다 바뀌는 열쇠로 바꾼 값(원래 IP 주소로 되돌릴 수 없음)만 24시간 보관한 뒤 지웁니다. 이메일·연락처는 받지 않으니 댓글에 개인정보를 적지 말아 주세요.</p>
      <p>중대재해처벌법 점검, 계산기, 경력 계산, TBM 생성기, 안전 성향 테스트에 입력한 값은 이용자의 브라우저 안에서만 처리되며 운영자의 서버로 전송·저장되지 않습니다. 중대재해처벌법 점검의 입력값은 브라우저 창을 닫으면 지워집니다.</p>

      <h2>2. 자동으로 생성되는 정보</h2>
      <p>사이트를 제공하는 호스팅 서비스(GitHub Pages)와 글꼴을 내려받는 서비스(jsDelivr)는 보안과 장애 대응을 위해 접속 IP 주소, 접속 일시, 브라우저 정보 등 접속 기록을 자동으로 남길 수 있습니다. 이 기록은 각 사업자의 정책에 따라 보관·파기되며 운영자는 받아 보지 않습니다.</p>

      <h2>3. 쿠키와 방문 통계</h2>
      {SITE.analytics.gaId ? (
        <>
          <p>사이트는 방문 통계와 페이지별 조회수·자료별 내려받기 수 표시를 위해 Google LLC의 Google 애널리틱스를 씁니다. Google 애널리틱스는 쿠키로 방문한 페이지, 머문 시간, 내려받은 파일, 기기·브라우저 종류, 대략적인 지역 같은 이용 정보를 모읍니다. 이 정보는 Google의 서버(국외 포함)에 저장되며, 운영자는 개인을 알아볼 수 없는 통계로만 봅니다. 보관 기간은 14개월입니다.</p>
          <p>이용자는 브라우저 설정에서 쿠키를 거부하거나 Google 애널리틱스 차단 부가기능(tools.google.com/dlpage/gaoptout)을 설치해 수집을 막을 수 있으며, 그래도 사이트 이용에는 지장이 없습니다.</p>
        </>
      ) : (
        <p>현재 사이트는 광고·분석용 쿠키를 쓰지 않습니다.</p>
      )}
      <p>{pending && <strong>({dot(ad.policyFrom)}부터) </strong>}사이트는 Google LLC의 Google 애드센스로 광고를 게재합니다. Google을 비롯한 제3자 광고 사업자는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 게재합니다. Google은 광고 쿠키로 이용자에게 맞춤 광고를 보여 줄 수 있으며, 이 정보는 Google의 정책에 따라 처리되고 운영자는 받아 보지 않습니다.</p>
      <p>이용자는 Google 광고 설정(adssettings.google.com)에서 맞춤 광고를 끄거나, www.aboutads.info에서 제3자 광고 사업자의 맞춤 광고 쿠키를 거부할 수 있습니다. 브라우저 설정에서 쿠키를 거부해도 사이트 이용에는 지장이 없습니다.</p>
      <p>안전장터의 제휴 링크(쿠팡 파트너스)를 누르면 쿠팡 사이트로 이동하며, 이때 수수료 정산을 위한 쿠키는 쿠팡이 자기 정책에 따라 설정합니다.</p>

      {SITE.kakaoChannel && (
        <p>법 개정 알림은 주식회사 카카오의 카카오톡 채널로 보냅니다. 채널 추가와 수신 거부(채널 차단)는 카카오톡 안에서 하며, 이 과정의 정보는 카카오가 자기 정책에 따라 처리합니다. 운영자는 채널 친구 수만 보고, 이용자가 1:1 채팅을 보낸 경우에 한해 카카오톡 프로필 이름과 채팅 내용을 답변에만 씁니다.</p>
      )}

      <h2>4. 회원 기능 도입 시</h2>
      <p>회원 기능(소셜 로그인, 게시판)을 열 때에는 수집 항목, 이용 목적, 보관 기간, 익명 게시판 작성자 정보의 내부 보관 목적(신고 처리) 등을 이 방침에 명시하고 시행 전에 공지합니다.</p>

      <h2>5. 개인정보의 제3자 제공과 처리 위탁</h2>
      <p>운영자는 이용자의 개인정보를 제3자에게 제공하지 않습니다.</p>
      <p>{cmFrom}댓글의 저장과 전송은 Cloudflare, Inc.의 Workers·D1 서비스에 맡깁니다. 이에 따라 댓글 정보가 국외로 이전됩니다.</p>
      <ul>
        <li>이전받는 자: Cloudflare, Inc. (미국, 연락처: privacyquestions@cloudflare.com)</li>
        <li>이전 국가: 미국 등 Cloudflare 데이터센터가 있는 국가</li>
        <li>이전 항목: 이름(선택), 댓글 내용, 작성 일시, 변환된 IP 값</li>
        <li>이전 시기와 방법: 댓글을 등록할 때 네트워크로 전송</li>
        <li>이용 목적과 보유 기간: 댓글 저장·게시, 1항에 적은 기간</li>
      </ul>
      <p>댓글 정보의 국외 이전을 원하지 않으면 댓글을 남기지 않으면 되며, 그래도 사이트의 다른 기능은 모두 이용할 수 있습니다.</p>

      <h2>6. 개인정보 보호책임자와 문의</h2>
      {SITE.contactEmail ? (
        <p>개인정보 관련 문의는 <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>로 보내 주세요.</p>
      ) : (
        <p>개인정보 보호책임자 연락처는 사이트 정식 공개 시 이 자리에 게시합니다.</p>
      )}
      <p>개인정보 침해에 대한 신고나 상담은 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118), 개인정보분쟁조정위원회(www.kopico.go.kr, 1833-6972)에 문의할 수 있습니다.</p>

      <h2>7. 방침의 변경</h2>
      <p>이 방침을 바꿀 때에는 시행일과 변경 내용을 시행 7일 전부터 사이트에 공지합니다.</p>
    </DocShell>
  );
}
