import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, REGIONS, shareMeta, CONTACT } from '../../lib/site';
import { photo } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';

const TITLE = `${REGIONS} 집수리·싱크대수리·현관문수리·타일보수·부분도배 종류`;
const DESC = `${REGIONS} 집수리 종류 — 싱크대 상판·문짝, 방문·문틀, 현관문 도색, 벽·석고보드, 몰딩, 타일, 점검구. 필요한 부분만 고칩니다. 문자 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 수리 종류`, { title: TITLE, description: DESC, url: '/service/' }),
};

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '수리 종류', path: '/service/' }]),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={photo('p05')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>수리 종류</span></nav>
        <h1 className="page-title">집수리 부분 수리 종류</h1>
        <p className="page-lead">전체 교체 대신 필요한 부분만 고치는 일을 여덟 갈래로 나눴습니다. 갈래마다 고치는 방법과 문자 보내기 전에 확인할 것을 적었습니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">수리 여덟 갈래</h2>
          <ol className="jobs">
            {SVC_ORDER.map((k, i) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}>
                <span className="jobs-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="jobs-tx"><b>{SVC[k].name}</b><span>{SVC[k].one}</span><small>{SVC[k].gear}</small></span>
                <IconArrow />
              </Link></li>
            ))}
          </ol>
          <Actions />
        </div>
      </section>
    </main>
  );
}
