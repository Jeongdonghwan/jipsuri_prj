// 주소 시험 글 — /map|area|grid/<시군구>/<동>. 같은 동의 글 3개는 본문에서 서로 링크한다(글 안 링크 + 아래 '같은 동의 다른 글').
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ROUTE_NAME, Route, getTest, getTestPosts, linkName, encPath, testOg, Block } from '../../../../lib/test';
import { breadcrumbJsonLd, faqJsonLd } from '../../../../lib/jsonld';
import { BRAND, SITE_URL, UPDATED, shareMeta } from '../../../../lib/site';
import { CASES_PH, svcPhoto, wordService } from '../../../../lib/photos';
import { Actions, BeforeAfter, JsonLd, PhotoTop, Side } from '../../../../components/Common';

export const dynamicParams = false;
export function generateStaticParams() {
  const xs = getTestPosts();
  return xs.length ? xs.map((p) => ({ route: p.route, sgg: p.sggSlug, dong: p.dong })) : [{ route: 'map', sgg: '_none', dong: '_none' }];
}
type P = { params: { route: string; sgg: string; dong: string } };

export function generateMetadata({ params }: P): Metadata {
  const p = getTest(params.route, params.sgg, params.dong);
  if (!p) return {};
  const url = encPath(p.path);
  return { title: p.title, description: p.description, alternates: { canonical: url }, ...shareMeta(testOg(p), `${linkName(p)} - ${BRAND}`, { title: p.title, description: p.description, url }) };
}

const live = () => new Set(getTestPosts().map((p) => p.path));
const Inline = ({ text }: { text: string }) => (
  <>{text.split(/(\[[^\]]+\]\([^)]+\))/g).map((t, i) => {
    const m = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return t;
    return live().has(m[2]) ? <Link key={i} href={m[2]} prefetch={false}>{m[1]}</Link> : m[1];
  })}</>
);
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const Body = ({ b }: { b: Block }) => {
  if (b.t === 'ol') return <ol>{b.items.map((x, i) => <li key={i}><Inline text={x} /></li>)}</ol>;
  if (b.t === 'ul') return <ul>{b.items.map((x, i) => <li key={i}><Inline text={x} /></li>)}</ul>;
  if (b.t === 'h2') return <h2>{b.s}</h2>;
  if (b.t === 'h3') return <h3>{b.s}</h3>;
  if (b.t === 'p') return <p className="prose-p"><Inline text={b.s} /></p>;
  if (b.t === 'table') return <div className="t-table"><table><thead><tr>{b.head.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Inline text={c} /></td>)}</tr>)}</tbody></table></div>;
  return null;
};

export default function TestPage({ params }: P) {
  const p = getTest(params.route, params.sgg, params.dong);
  if (!p) notFound();
  const route = p.route as Route;
  const c = CASES_PH.find((x) => x.id === p.photo);
  const sib = getTestPosts().filter((x) => x.dong === p.dong && x.sgg === p.sgg && x.route !== p.route);
  const [first, ...rest] = p.blocks;
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/main' }, { name: ROUTE_NAME[route], path: `/${route}` }, { name: `${p.sgg} ${p.dong}`, path: encPath(p.path) }]),
        ...(p.faq.length ? [faqJsonLd(p.faq.map((f) => ({ q: f.q, a: plain(f.a) })))] : []),
        { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description, url: `${SITE_URL}${encPath(p.path)}`, dateModified: UPDATED, inLanguage: 'ko',
          author: { '@id': `${SITE_URL}/#business` }, publisher: { '@id': `${SITE_URL}/#business` }, image: `${SITE_URL}/og/${encodeURIComponent(testOg(p))}.jpg` },
      ]} />
      <PhotoTop photo={svcPhoto(wordService(p.word))} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/main" prefetch={false}>홈</Link><span>/</span><Link href={`/${route}`} prefetch={false}>{ROUTE_NAME[route]}</Link><span>/</span><span>{p.sgg} {p.dong}</span></nav>
        <h1 className="page-title">{p.title}</h1>
        <p className="page-lead">{p.sido} {p.sgg} {p.dong} · {p.word}</p>
        <Actions />
      </PhotoTop>
      <div className="wrap content with-side">
        <article className="prose post">
          {first && first.t === 'p' ? <p className="qna-answer first"><Inline text={first.s} /></p> : first && <Body b={first} />}
          {c && <BeforeAfter c={c} kw={linkName(p)} />}
          {rest.map((b, i) => <Body key={i} b={b} />)}
          {p.faq.length > 0 && <>
            <h2>자주 묻는 질문</h2>
            <div className="faq">{p.faq.map((f) => <details key={f.q} open><summary>{f.q}<i /></summary><p><Inline text={f.a} /></p></details>)}</div>
          </>}
          {sib.length > 0 && <>
            <h2>{p.dong} 다른 글 보기</h2>
            <ul>{sib.map((x) => <li key={x.path}><Link href={x.path} prefetch={false}>{linkName(x)}</Link> — {x.title}</li>)}</ul>
          </>}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · {BRAND}</p>
          <Actions />
        </article>
        <Side />
      </div>
    </main>
  );
}
