// 메인 — 첫 화면(제목 + 수리 전·후 한 쌍) · 작업 종류 8칸(전·후 반씩) · 최근 작업 · 문자 보내는 법(짙은 띠) · 지역 · 질문
// 화면 구성 참고: shinteather.com (2026-12-28 캡처로 확인 — 톤·배치만, 문구·사진은 가져오지 않음). 사실 근거: FACTS.md(집수리신선생 블로그). 가격·보증·후기·건수 없음.
import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER, PREP } from '../lib/svc';
import { ROUTES, ROUTE_NAME, testOf, linkName, encPath, testOg } from '../lib/test';
import { BRAND, CONTACT, REGIONS, shareMeta, sms } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { CASES_PH, HERO_CASE } from '../lib/photos';
import { Actions, BeforeAfter, IconArrow, JsonLd, SectionHead } from './Common';

// title·description: 영업 지역 + 검색되는 말(seo-meta, 네이버 월 검색수 2026-12-22 조회: 집수리·타일보수·싱크대수리·현관문수리·부분도배)
const HOME_TITLE = `${REGIONS} 집수리·싱크대수리·타일보수·현관문수리·부분도배·방문수리`;
const HOME_DESC = `${REGIONS} 집수리 부분 수리·원상복구. 싱크대 상판, 방문, 현관문, 벽 구멍, 타일을 필요한 곳만 고칩니다. 사진을 보고 수리가 되는지부터 답합니다.`;
export const homeMetadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  keywords: [BRAND, '집수리', '싱크대수리', '타일보수', '현관문수리', '부분도배', '원상복구', '방문수리', '싱크대상판수리', '서울', '경기', '송파구', '수원'].join(', '),
  alternates: { canonical: '/main', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} ${REGIONS} 집수리 부분 수리`, { title: HOME_TITLE, description: HOME_DESC, url: '/main' }),
};

// 메인 시안 — HOME_V=a(흰 바탕, 사진이 오른쪽 끝까지) · b(남색 머리에 가운데 제목, 사진이 아래로 걸침). 빌드 때 환경값으로 고른다
const V = process.env.HOME_V === 'b' ? 'b' : 'a';
// 작업 종류 칸 — 무엇을 고쳤는지 보이게 수리 전·후를 반씩 싣는다(2026-12-28 사진을 눈으로 보고 고름)
const SVC_PAIR: Record<string, string> = { 집수리: 'c16', 싱크대: 'c04', '방문·문틀': 'c27', '현관문·방화문': 'c17', '벽·천장': 'c18', '몰딩·바닥': 'c39', '욕실·타일': 'c05', '설치·기타': 'c36' };

const FAQ = [
  { q: '어떤 수리를 맡길 수 있나요?', a: '집수리신선생은 전체 교체가 아닌 부분 수리와 원상복구를 합니다. 싱크대 상판과 문짝, 방문과 문틀, 현관문 도색, 벽과 석고보드, 몰딩과 걸레받이, 욕실 타일과 환풍기, 천장 점검구 설치가 주로 하는 일입니다.' },
  { q: '견적은 어떻게 받나요?', a: `견적은 문자(${CONTACT.phone})로 고칠 곳 사진을 보내 주시면 답해 드립니다. 전체가 보이는 사진 한 장과 가까이 찍은 사진 한 장에 동네 이름을 적어 주세요.` },
  { q: '어느 지역까지 오나요?', a: `작업 지역은 서울 25개 구와 경기 31개 시·군입니다. 문자에 동 이름까지 적어 주시면 방문할 수 있는 날짜를 함께 알려 드립니다.` },
  { q: '교체해야 하는지 수리로 되는지 어떻게 알 수 있나요?', a: '교체와 수리 가운데 어느 쪽이 맞는지는 파손의 크기와 재질을 사진으로 보고 판단합니다. 부분 수리로 어려운 경우에는 맞춤 제작이나 교체가 낫다고 그대로 말씀드립니다.' },
  { q: '이사 전 원상복구도 되나요?', a: '이사 전 원상복구는 방문, 벽, 몰딩, 싱크대처럼 퇴거 확인 때 보는 곳의 파손을 고치는 일입니다. 이사 날짜를 문자에 적어 주시면 그 전에 마칠 수 있는 날을 잡습니다.' },
  { q: '수리한 자리가 티 나지 않나요?', a: '수리한 자리는 기존 색과 무늬에 맞춰 마감합니다. 벽은 조색한 페인트를 두세 번 나눠 칠하고, 문은 같은 계열 필름을 붙이며, 상판은 연마 뒤 광택을 맞춥니다. 재질과 파손 정도에 따라 결과가 다를 수 있어 사진을 보고 미리 말씀드립니다.' },
];

const byId = (id: string) => CASES_PH.find((c) => c.id === id)!;

export function Home() {
  // 세 목록이 같은 동 10곳을 되풀이하지 않게 목록마다 다른 동 10곳을 보여 준다
  const pick = (r: (typeof ROUTES)[number]) => { const a = testOf(r), o = (ROUTES.indexOf(r) * 10) % Math.max(a.length, 1); return [...a.slice(o), ...a.slice(0, o)].slice(0, 10); };
  const top = ROUTES.flatMap(pick);
  const cases = ['c06', 'c12', 'c25', 'c29', 'c32', 'c26'].map(byId);

  return (
    <main className={`home v${V}`}>
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(top.map((p) => ({ name: linkName(p), path: encPath(p.path), image: `/og/${encodeURIComponent(testOg(p))}.jpg` })))]} />

      <section className="hm-hero">
        <div className="hm-hero-tx">
          <p className="eye">{REGIONS.replace(/·/g, ' · ')} 집수리</p>
          <h1><span>교체 말고 부분 수리</span>{' '}<span className="hero-sub">싱크대 · 방문 · 현관문 · 벽 · 타일 원상복구</span></h1>
          <p className="hm-lead">집 안에 깨지거나 상한 곳이 있으면 전체를 뜯지 않고 그 자리만 고칩니다. 고칠 곳 사진을 동네 이름과 함께 문자로 보내 주시면 수리가 되는지부터 답해 드립니다.</p>
          <Actions />
          <p className="hm-area">작업 지역 <b>서울 25개 구 · 경기 31개 시·군</b></p>
        </div>
        <figure className="hm-hero-ph">
          <div><img src={`/img/${HERO_CASE.before}`} alt={`${HERO_CASE.place} ${HERO_CASE.title} 수리 전`} width={900} height={900} /><span>수리 전</span></div>
          <div><img src={`/img/${HERO_CASE.after}`} alt={`${HERO_CASE.place} ${HERO_CASE.title} 수리 후`} width={900} height={900} /><span className="ba-after">수리 후</span></div>
          <figcaption>{HERO_CASE.place} · {HERO_CASE.title}</figcaption>
        </figure>
      </section>

      <nav className="svc8" aria-label="작업 종류">
        <div className="wrap">
          <h2>집 안에서 고치는 곳</h2>
          <ul>
            {SVC_ORDER.map((k) => { const c = byId(SVC_PAIR[k]); return (
              <li key={k}><Link href="/grid" prefetch={false}>
                <span className="sv-ph">
                  <img src={`/img/${c.before}`} alt={`${c.place} ${c.title} 수리 전`} width={900} height={900} />
                  <img src={`/img/${c.after}`} alt={`${c.place} ${c.title} 수리 후`} width={900} height={900} />
                </span>
                <span className="sv-tx"><b>{SVC[k].short}</b><small>{SVC[k].words.slice(0, 3).join(' · ')}</small></span>
                <IconArrow />
              </Link></li>
            ); })}
          </ul>
        </div>
      </nav>

      <section className="sec sec-gray">
        <div className="wrap">
          <SectionHead no="최근 작업" title="수리 전과 후" sub="멀쩡한 곳은 그대로 두고 파손된 자리만 복원합니다. 벽은 지금 벽의 색에 맞춰 칠하고, 문은 기존 문과 가장 가까운 필름을 골라 붙입니다." />
          <div className="cases">
            {cases.map((c) => <BeforeAfter key={c.id} c={c} />)}
          </div>
          <p className="more-line"><a className="btn-text" href={CONTACT.blog} target="_blank" rel="noopener">블로그에서 작업 글 더 보기<IconArrow /></a></p>
        </div>
      </section>

      <section className="prep">
        <div className="wrap prep-in">
          <div data-reveal>
            <h2>견적은 문자로 받습니다</h2>
            <p>아래 네 가지를 보내 주시면 부분 수리가 되는지와 비용을 답해 드립니다.</p>
            <a className="prep-tel" href={sms}>{CONTACT.phone}</a>
          </div>
          <ul className="prep-list reveal-group">
            {PREP.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="작업 지역" title={`${REGIONS} 우리 동네 집수리 찾기`} />
          <div className="routes3">
            {ROUTES.map((r) => (
              <div key={r} data-reveal>
                <h3><Link href={`/${r}`} prefetch={false}>{ROUTE_NAME[r]}</Link></h3>
                <ul>{pick(r).map((p) => <li key={p.path}><Link href={p.path} prefetch={false}><b>{p.dong}</b><span>{p.word}</span></Link></li>)}</ul>
                <Link className="routes3-more" href={`/${r}`} prefetch={false}>{testOf(r).length}개 동 전체 보기</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-gray" id="faq">
        <div className="wrap">
          <SectionHead no="문의 전에" title="자주 묻는 질문" />
          <div className="faq">
            {FAQ.map((f) => <details key={f.q} open><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
        </div>
      </section>
    </main>
  );
}
