import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_PAGES, SIDO, openCities, cityPath, cityEncodedPath } from '../../lib/data';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, REGIONS, UPDATED, shareMeta, CONTACT } from '../../lib/site';
import { photo } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';

const TITLE = `${REGIONS} 집수리·싱크대수리·타일보수·현관문수리·부분도배 구·시·군별`;
const DESC = `서울 25개 구와 경기 31개 시·군의 집수리·싱크대수리·타일보수·현관문수리. 지역별 수리 글을 모았습니다. 문자 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/region' },
  ...(openCities().length ? {} : { robots: { index: false } }),   // 공개된 글이 없을 때는 빈 목록이라 검색에서 뺀다
  ...shareMeta('area', `${BRAND} 수리 지역`, { title: TITLE, description: DESC, url: '/region' }),
};

export default function AreaIndex() {
  const cities = openCities();
  const list = cities.map((c) => ({ name: `${c} 집수리`, path: cityEncodedPath(c) }));
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/main' }, { name: '수리 지역', path: '/region' }]),
        itemListJsonLd(list),
      ]} />
      <PhotoTop photo={photo('p05')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/main" prefetch={false}>홈</Link><span>/</span><span>수리 지역</span></nav>
        <h1 className="page-title">{REGIONS} 집수리 지역</h1>
        <p className="page-lead">서울 25개 구와 경기 31개 시·군에서 부분 수리와 원상복구를 합니다. 지역을 고르면 그 지역의 수리 종류별 페이지가 나옵니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {SIDO.map((s) => {
            const cs = openCities(s);
            return (
              <div className="area-block" key={s}>
                <h2 className="area-h">{cs.includes(s) ? <Link href={cityPath(s)} prefetch={false}>{s}<IconArrow /></Link> : s}</h2>
                <ul className="area-list">
                  {cs.filter((c) => c !== s).map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{c} <small>{OPEN_PAGES.filter((p) => p.city === c).length}쪽</small></Link></li>)}
                </ul>
              </div>
            );
          })}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
