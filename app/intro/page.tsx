import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, REGIONS, UPDATED, shareMeta, tel } from '../../lib/site';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { photo } from '../../lib/photos';
import { Actions, JsonLd, PhotoTop, Side } from '../../components/Common';

const TITLE = `${BRAND} 소개 | ${REGIONS} 집수리업체 부분 수리·이사 원상복구`;
const DESC = `${BRAND}은 ${REGIONS}에서 싱크대·방문·현관문·벽·타일의 파손을 필요한 부분만 고치는 집수리 업체입니다. 문자 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/intro' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/intro' }),
};

// 근거: FACTS.md (집수리신선생 블로그의 상호·연락처·하는 일)
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/main' }, { name: '소개', path: '/intro' }])} />
      <PhotoTop photo={photo('p04')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/main" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">집 안의 깨지거나 상한 곳을 전체를 뜯지 않고 그 자리만 고칩니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap with-side"><div className="prose">
          <h2>하는 일</h2>
          <p className="prose-p">싱크대 상판과 문짝, 방문과 문틀, 현관문, 벽과 석고보드, 몰딩, 욕실 타일처럼 한 곳이 깨지거나 변색됐을 때 전체를 바꾸지 않고 그 자리만 수리·복원합니다. 이사 전 원상복구도 같은 방식으로 합니다.</p>
          <ul className="about-list">
            {SVC_ORDER.map((k) => <li key={k}><b>{SVC[k].name}</b> — {SVC[k].one}</li>)}
          </ul>
          <h2>지역과 연락처</h2>
          <dl className="info">
            <div><dt>상호</dt><dd>{BRAND}</dd></div>
            <div><dt>문자·전화</dt><dd><a href={tel}>{CONTACT.phone}</a> — 고칠 곳 사진을 동네 이름과 함께 문자로 보내 주세요</dd></div>
            <div><dt>블로그</dt><dd><a href={CONTACT.blog} target="_blank" rel="noopener">blog.naver.com/shinteather</a> (작업 글)</dd></div>
            <div><dt>작업 지역</dt><dd>서울 25개 구 · 경기 31개 시·군 · <Link href="/map" prefetch={false}>지역 찾기</Link></dd></div>
          </dl>
          <h2>이 사이트의 글과 사진</h2>
          <p className="prose-p">작업 방법과 사진은 집수리신선생 네이버 블로그에 올린 작업 글을 바탕으로 했습니다. 지역별 아파트 단지와 세대 수는 K-apt 공동주택관리정보시스템(2026년 10월)과 행정안전부 주민등록 세대 통계(2026년 9월)에서 가져왔습니다. 가격은 현장마다 달라 적지 않았습니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div><Side p={photo('p02')} /></div>
      </section>
    </main>
  );
}
