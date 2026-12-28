// 키워드 페이지 글 — 조합기를 쓰지 않는다. 쪽마다 새로 쓴 글(content/pages/<slug>.json, composer-patterns §5-7)을 읽어
//   레이 구조(분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 + 정보 칸 4 → 번호 절 7~8 → FAQ 5 → 관련 링크)에 싣고 title·description 만 조립한다.
// 글 파일이 없는 쪽은 열지 않으므로(lib/data.ts OPEN_PAGES) 여기까지 오지 않는다.
import fs from 'fs';
import path from 'path';
import { Page, writtenDate } from './data';
import { CONTACT, kwTitle } from './site';
import { SVC } from './svc';
import { composed } from './combo';

export { SVC, SVC_ORDER } from './svc';

interface Written { v?: number; desc?: string; h1sub: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter(Boolean);
const UNIT: Record<string, string> = { '시·도': '시·도', '시·군': '시·군', 구: '구', 일반구: '구' };

// h1 수식어 앞의 지역 이름은 뗀다 — 키워드에 이미 있다(§5-1)
const subOf = (p: Page, s: string) => {
  const names = new Set([...p.kw.split(' '), ...p.place.split(' '), p.city, p.label]);
  const a = s.split(' ');
  while (a.length > 1 && names.has(a[0])) a.shift();
  return a.join(' ');
};

// description 45~80자(§5-3): 키워드 → 같은 작업 묶음의 다른 검색어 2~3개 → 이 쪽 사실(h1 수식어) → 수리 방식 한마디
function describe(p: Page, sub: string): string {
  const skip = (x: string) => p.kw.includes(x) || p.word.includes(x) || x.includes(p.word);
  let rels = SVC[p.service].words.filter((x) => !skip(x));
  if (rels.length < 2) rels = [...rels, ...['집수리', '부분수리', '원상복구'].filter((x) => !skip(x) && !rels.includes(x))];
  // 전화번호는 적지 않는다(2026-12-28, seo-meta). 남는 자리는 이 쪽 사실 뒤에 수리 방식 한마디로 채운다
  let best = `${p.kw} — ${sub}.`;
  for (let k = 0; k <= Math.min(3, rels.length); k++) for (const mid of ['', ' 필요한 부분만 고칩니다.', ' 사진 두 장으로 먼저 확인합니다.', ' 사진 두 장으로 먼저 확인하고 필요한 부분만 고칩니다.']) {
    const d = `${p.kw} — ${k ? `${rels.slice(0, k).join('·')}도 함께 봅니다. ` : ''}${sub}.${mid}`;
    if (d.length <= 80 && d.length > best.length) best = d;
  }
  return best;
}

const cache = new Map<string, ReturnType<typeof build>>();
function build(p: Page) {
  const w: Written = !writtenDate(p) ? composed(p) : JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'pages', `${p.slug}.json`), 'utf8'));
  const svc = SVC[p.service];
  const facts: [string, string][] = [
    ['작업', svc.one],
    ['지역', p.unit === '시·도' ? (p.sido === '서울' ? '서울 25개 구' : '경기 31개 시·군') : `${p.sido} ${p.full}`],
    ['방법', svc.gear],
    ['문의', `문자 ${CONTACT.phone} → 지역 이름·사진 2장 → 수리 가능 여부·견적`],
  ];
  const h1sub = subOf(p, w.h1sub);
  return { ...w, h1sub, title: kwTitle(p.kw, h1sub, w.v === 3 ? ', ' : ' '), cat: `${p.sido} · ${UNIT[p.unit]} · ${svc.short}`, facts, svc, description: w.desc || describe(p, h1sub) };
}
export function ray(p: Page) {
  let r = cache.get(p.slug);
  if (!r) cache.set(p.slug, (r = build(p)));
  return r;
}
