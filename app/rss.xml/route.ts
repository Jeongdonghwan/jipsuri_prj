// out/rss.xml — 네이버 서치어드바이저 제출용. 열린 시험 글 가운데 50편, description 에 본문 전체, pubDate = 본문 개정일.
// 주소 끝에 / 가 없는 구조라 scripts/rss_posts.py(…/index.html 을 읽음)를 쓰지 않고 여기서 본문을 넣는다.
import { SITE_URL, SITE_NAME, REGIONS, UPDATED } from '../../lib/site';
import { getTestPosts, encPath, Block } from '../../lib/test';
import { OPEN_PAGES, pageEncodedPath, writtenDate } from '../../lib/data';
import { ray } from '../../lib/compose';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const li = (xs: string[]) => xs.map((x) => `<li>${esc(plain(x))}</li>`).join('');
const html = (b: Block) =>
  b.t === 'h2' || b.t === 'h3' ? `<${b.t}>${esc(b.s)}</${b.t}>` : b.t === 'p' ? `<p>${esc(plain(b.s))}</p>`
  : b.t === 'ul' || b.t === 'ol' ? `<${b.t}>${li(b.items)}</${b.t}>`
  : `<p>${esc([b.head, ...b.rows].map((r) => r.map(plain).join(' / ')).join(' · '))}</p>`;
export function GET() {
  const pub = new Date(`${UPDATED}T09:00:00+09:00`).toUTCString();
  // 날짜로 공개된 키워드 글이 먼저(새 날짜 순, pubDate = 공개일에서 1분씩 앞당김), 남는 칸은 시험 글
  const kws = [...OPEN_PAGES].sort((x, y) => writtenDate(y)!.localeCompare(writtenDate(x)!)).slice(0, 50).map((p, i) => { const r = ray(p); const link = `${SITE_URL}${pageEncodedPath(p)}`;
    return `<item><title>${esc(r.title)}</title><link>${link}</link><description><![CDATA[${[`<p>${esc(r.lead)}</p>`, `<p>${esc(r.summary)}</p>`, ...r.sections.map((x: { h: string; p: string }) => `<h2>${esc(x.h)}</h2><p>${esc(x.p.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</p>`), ...r.faq.map((f: { q: string; a: string }) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)].join('')}]]></description><pubDate>${new Date(Date.parse(`${writtenDate(p)}T09:00:00+09:00`) - i * 60000).toUTCString()}</pubDate><guid isPermaLink="true">${link}</guid></item>`; });
  const items = [...getTestPosts()].sort((a, b) => b.wave - a.wave).slice(0, 50 - kws.length).map((p) => { const link = `${SITE_URL}${encPath(p.path)}`;
    return `<item><title>${esc(p.title)}</title><link>${link}</link><description><![CDATA[${p.blocks.map(html).join('')}${p.faq.length ? '<h2>자주 묻는 질문</h2>' + p.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(plain(f.a))}</p>`).join('') : ''}]]></description><pubDate>${pub}</pubDate><guid isPermaLink="true">${link}</guid></item>`; });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/main</link><description>${esc(`${REGIONS} 집수리 부분 수리·원상복구 글`)}</description><language>ko</language>
${[...kws, ...items].join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
