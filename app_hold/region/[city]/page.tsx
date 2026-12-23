import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SIDO, openCities, cityOf, cityPages, cityPath, cityEncodedPath, citySlug, pagePath, pageEncodedPath } from '../../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta, CONTACT } from '../../../lib/site';
import { pickPhoto } from '../../../lib/photos';
import regions from '../../../data/regions.json';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => { const cs = openCities(); return cs.length ? cs.map((c) => ({ city: citySlug(c) })) : [{ city: '_none' }]; };

// title: 지역 + 검색되는 말로 40자 안쪽을 채운다(seo-meta). description 은 그 지역 사실(단지·세대 수)이 있으면 넣는다
const WORDS = ['집수리', '싱크대수리', '타일보수', '현관문수리', '부분도배', '방문수리', '원상복구'];
const R = regions as Record<string, { full: string; apts: number; units: number; old20: number; hh: number; dongs: string[] }>;
const meta = (c: string) => {
  let title = `${c} ${WORDS[0]}`;
  for (const w of WORDS.slice(1)) if (`${title}·${w}`.length <= 40) title += `·${w}`;
  const r = R[c];
  const fact = r ? `${r.full} 아파트 ${r.apts.toLocaleString()}단지 가운데 ${r.old20.toLocaleString()}곳이 지은 지 20년이 넘었습니다.` : `${c === '서울' ? '25개 구' : '31개 시·군'} 어디든 사진으로 먼저 확인합니다.`;
  const description = [`${c} 집수리 부분 수리·원상복구. ${fact} 싱크대·방문·현관문·벽·타일. 문자 ${CONTACT.phone}`, `${c} 집수리 부분 수리·원상복구. ${fact} 문자 ${CONTACT.phone}`, `${c} 집수리 부분 수리·원상복구. 싱크대·방문·현관문·벽·타일을 필요한 곳만 고칩니다. 문자 ${CONTACT.phone}`].find((d) => d.length <= 80)!;
  return { title, description };
};

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const c = cityOf(params.city);
  if (!c) return {};
  const url = cityEncodedPath(c);
  return { ...meta(c), alternates: { canonical: url }, ...shareMeta(`area-${citySlug(c)}`, `${c} 집수리 - ${BRAND}`, { ...meta(c), url }) };
}

// 지역 허브 — 열린 페이지 전부로 가는 링크(로봇이 3클릭 안에 닿게). 시·도 허브는 그 아래 시·군 허브도 잇는다
export default function CityPage({ params }: { params: { city: string } }) {
  const c = cityOf(params.city);
  if (!c) notFound();
  const pages = cityPages(c);
  const top = pages.filter((p) => p.place === c);
  const groups = new Map<string, typeof pages>();
  for (const p of pages) if (p.place !== c) (groups.get(p.place) || groups.set(p.place, []).get(p.place)!).push(p);
  const sido = pages[0].sido;
  const below = SIDO.includes(c) ? openCities(c).filter((x) => x !== c) : [];
  const url = cityEncodedPath(c);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '수리 지역', path: '/area/' }, ...(sido !== c ? [{ name: `${sido} 집수리`, path: cityEncodedPath(sido) }] : []), { name: `${c} 집수리`, path: url }]),
        itemListJsonLd(pages.slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${c}`)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/area/" prefetch={false}>수리 지역</Link>{sido !== c && <><span>/</span><Link href={cityPath(sido)} prefetch={false}>{sido}</Link></>}</nav>
        <h1 className="page-title">{c} 집수리 부분 수리·원상복구</h1>
        <p className="page-lead">{c}에서 싱크대 상판과 문짝, 방문, 현관문, 벽, 타일의 파손을 필요한 부분만 고칩니다. 아래에서 수리 종류를 고르면 그 주제로 쓴 글이 나옵니다.</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          {R[c] && <dl className="area-facts" data-reveal>
            <div><dt>아파트 단지</dt><dd>{R[c].apts.toLocaleString()}곳<small>K-apt 등록 단지, 2026년 10월</small></dd></div>
            <div><dt>20년 넘은 단지</dt><dd>{R[c].old20.toLocaleString()}곳<small>2006년 이전 사용승인</small></dd></div>
            <div><dt>주민등록 세대</dt><dd>{R[c].hh.toLocaleString()}<small>행정안전부, 2026년 9월</small></dd></div>
            <div><dt>세대 많은 동</dt><dd style={{ fontSize: 17 }}>{R[c].dongs.slice(0, 3).join(' · ')}</dd></div>
          </dl>}
          {top.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 전체</h2>
            <ul className="area-list">{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>}
          {groups.size > 0 && <div className="area-block">
            <h2 className="area-h">{c} 구별</h2>
            {[...groups.entries()].map(([k, ps]) => (
              <div className="area-sub" key={k}>
                <h3>{k}</h3>
                <ul className="area-list">{ps.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
              </div>
            ))}
          </div>}
          {below.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} {c === '서울' ? '구' : '시·군'}</h2>
            <ul className="area-list">{below.map((x) => <li key={x}><Link href={cityPath(x)} prefetch={false}>{x}</Link></li>)}</ul>
          </div>}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <p><Link className="btn-text" href="/service/" prefetch={false}>수리 종류 보기<IconArrow /></Link></p>
        </div>
      </section>
    </main>
  );
}
