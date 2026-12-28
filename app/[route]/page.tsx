// 목록 3개 — /map(지역 찾기)·/area(동네별 집수리)·/grid(작업별 보기). 메뉴에서 한 번에 열리고, 링크마다 동 이름 + 작업 이름.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ROUTES, ROUTE_NAME, Route, testOf, linkName, encPath, testOg, TestPost } from '../../lib/test';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, REGIONS, shareMeta } from '../../lib/site';
import { CASES_PH, svcPhoto } from '../../lib/photos';
import { Actions, BeforeAfter, JsonLd, PhotoTop } from '../../components/Common';
// 키워드 쪽(/<키워드>)도 이 자리에서 낸다 — 화면은 app_hold/[slug]/page.tsx 그대로(2026-12-24)
import KeywordPage, { generateMetadata as keywordMeta } from '../../app_hold/[slug]/page';
import { OPEN_PAGES } from '../../lib/data';

export const dynamicParams = false;
export const generateStaticParams = () => [...ROUTES.map((route) => ({ route: route as string })), ...OPEN_PAGES.map((p) => ({ route: p.slug }))];

const META: Record<Route, { title: string; desc: string; h1: string; lead: string }> = {
  map: { title: `${REGIONS} 집수리 지역 찾기 | 집수리업체·싱크대수리·타일보수·현관문수리`, desc: `${REGIONS} 집수리 글을 시·구·동으로 찾습니다. 집수리, 싱크대수리, 현관문수리, 타일보수 글이 동마다 있습니다. 문자 ${CONTACT.phone}`,
    h1: `${REGIONS} 집수리 지역 찾기`, lead: '' },
  area: { title: `${REGIONS} 동네별 집수리·싱크대수리·현관문수리·타일보수·부분도배·방문수리`, desc: `${REGIONS} 동네별 집수리 글 목록. 싱크대수리, 방문수리, 현관문도색, 벽 구멍 수리를 동 이름으로 찾아보세요. 문자 ${CONTACT.phone}`,
    h1: `${REGIONS} 동네별 집수리`, lead: '' },
  grid: { title: `${REGIONS} 집수리 작업별 보기 | 싱크대수리·현관문도색·방문수리·타일보수`, desc: `${REGIONS} 집수리를 작업별로 모았습니다. 싱크대수리, 현관문도색, 방문수리, 타일보수를 수리 전후 사진과 봅니다. 문자 ${CONTACT.phone}`,
    h1: `${REGIONS} 집수리 작업별 보기`, lead: '' },
};

export function generateMetadata({ params }: { params: { route: Route } }): Metadata {
  const m = META[params.route];
  if (!m) return keywordMeta({ params: { slug: params.route } });
  return { title: m.title, description: m.desc, alternates: { canonical: `/${params.route}` }, ...shareMeta(params.route, m.h1, { title: m.title, description: m.desc, url: `/${params.route}` }) };
}

const A = ({ p }: { p: TestPost }) => <Link href={p.path} prefetch={false}>{linkName(p)}</Link>;
const groupBy = <T,>(xs: T[], f: (x: T) => string) => xs.reduce<[string, T[]][]>((acc, x) => { const k = f(x); const g = acc.find((a) => a[0] === k); if (g) g[1].push(x); else acc.push([k, [x]]); return acc; }, []);

export default function List({ params }: { params: { route: Route } }) {
  const route = params.route;
  if (!ROUTES.includes(route)) return <KeywordPage params={{ slug: route }} />;
  const m = META[route];
  const posts = testOf(route);
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd([{ name: '홈', path: '/main' }, { name: ROUTE_NAME[route], path: `/${route}` }]),
        itemListJsonLd(posts.map((p) => ({ name: linkName(p), path: encPath(p.path), image: `/og/${encodeURIComponent(testOg(p))}.jpg` })))]} />
      <PhotoTop photo={svcPhoto({ map: '현관문·방화문', area: '방문·문틀', grid: '싱크대' }[route])} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/main" prefetch={false}>홈</Link><span>/</span><span>{ROUTE_NAME[route]}</span></nav>
        <h1 className="page-title">{m.h1}</h1>
        <p className="page-lead">{groupBy(posts, (p) => p.sido).map(([sido, xs]) => `${sido} ${xs.length}개 동`).join(' · ')}</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {route === 'map' && groupBy(posts, (p) => p.sido).map(([sido, xs]) => (
            <div className="sido" key={sido}>
              <h2 className="t-h2">{sido}</h2>
              <div className="sido-rows">
                {groupBy([...xs].sort((a, b) => a.sgg.localeCompare(b.sgg, 'ko')), (p) => p.sgg).map(([sgg, ys]) => (
                  <div className="t-sgg" key={sgg}><h3>{sgg}</h3><ul>{ys.map((p) => <li key={p.path}><Link href={p.path} prefetch={false}><b>{p.dong}</b><span>{p.word}</span></Link></li>)}</ul></div>
                ))}
              </div>
            </div>
          ))}
          {route === 'area' && <>
            <div className="cases area-cases">{['c06', 'c12', 'c39'].map((id) => CASES_PH.find((c) => c.id === id)!).map((c) => <BeforeAfter key={c.id} c={c} />)}</div>
            <h2 className="t-h2">동 이름 가나다순</h2>
            <ul className="t-list">
              {[...posts].sort((a, b) => a.dong.localeCompare(b.dong, 'ko')).map((p) => <li key={p.path}><A p={p} /><span>{p.sido} {p.sgg}</span></li>)}
            </ul>
          </>}
          {route === 'grid' && (() => {
            const sorted = [...posts].sort((a, b) => a.word.localeCompare(b.word, 'ko'));
            const pic = (p: TestPost) => CASES_PH.find((x) => x.id === p.photo);
            return <>
              <h2 className="t-h2">사진으로 보는 작업</h2>
              <ul className="t-grid">
                {groupBy(sorted.filter(pic), (p) => p.photo).map(([id, ps]) => { const c = pic(ps[0])!; return (
                  <li key={id}>
                    <Link href={ps[0].path} prefetch={false} tabIndex={-1} aria-hidden="true"><img src={`/img/${c.after}`} alt={`${c.place} ${c.title} 수리 후`} width={900} height={900} loading="lazy" /></Link>
                    {ps.map((p) => <b key={p.path}><A p={p} /> <small>{p.sgg}</small></b>)}
                    <span>사진: {c.place} {c.title}</span>
                  </li>
                ); })}
              </ul>
              <h2 className="t-h2">그 밖의 작업</h2>
              <ul className="t-list">
                {sorted.filter((p) => !pic(p)).map((p) => <li key={p.path}><A p={p} /><span>{p.sido} {p.sgg}</span></li>)}
              </ul>
            </>;
          })()}
          <Actions />
        </div>
      </section>
    </main>
  );
}
