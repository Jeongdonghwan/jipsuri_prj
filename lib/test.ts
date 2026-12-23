// 주소 시험(2026-12-23) — /map·/area·/grid 아래 동 50곳 × 글 3개. 배정은 data/test-plan.json(scripts/build_test.py),
// 글은 content/test/<route>/<시군구>/<동>.md. 공개는 4번(plan 의 wave): env TEST_WAVE(1~4, 기본 1) 이하만 빌드에 나온다.
import fs from 'node:fs';
import path from 'node:path';
import plan from '../data/test-plan.json';
import { parse } from './blog';

export const ROUTES = ['map', 'area', 'grid'] as const;
export type Route = (typeof ROUTES)[number];
export const ROUTE_NAME: Record<Route, string> = { map: '지역 찾기', area: '동네별 집수리', grid: '작업별 보기' };
export const TEST_WAVE = Math.min(4, Math.max(1, Number(process.env.TEST_WAVE) || 1));

export type Block = { t: 'h2'; s: string } | { t: 'h3'; s: string } | { t: 'p'; s: string } | { t: 'ol'; items: string[] } | { t: 'ul'; items: string[] } | { t: 'table'; head: string[]; rows: string[][] };
export interface TestPost {
  route: Route; sido: string; sgg: string; sggSlug: string; dong: string; word: string; bundle: number; wave: number;
  title: string; description: string; path: string; photo: string; blocks: Block[]; faq: { q: string; a: string }[];
}

const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
function toBlocks(body: string): Block[] {
  const out: Block[] = [];
  for (const raw of body.split(/\r?\n/)) {
    const l = raw.trim();
    const last = out[out.length - 1];
    if (!l) continue;
    const h = l.match(/^(#{2,3})\s+(.*)$/);
    const li = l.match(/^(?:([-*])|\d+\.)\s+(.*)$/);
    if (h) out.push(h[1].length === 2 ? { t: 'h2', s: h[2] } : { t: 'h3', s: h[2] });
    else if (l.startsWith('|')) {
      if (/^\|[\s:|-]+\|$/.test(l)) continue;
      if (last && last.t === 'table') last.rows.push(cells(l)); else out.push({ t: 'table', head: cells(l), rows: [] });
    } else if (li) {
      if (last && (last.t === 'ul' || last.t === 'ol') && (last.t === 'ul') === !!li[1]) last.items.push(li[2]);
      else out.push(li[1] ? { t: 'ul', items: [li[2]] } : { t: 'ol', items: [li[2]] });
    } else out.push({ t: 'p', s: l });
  }
  return out;
}

let cache: TestPost[] | null = null;
export function getTestPosts(): TestPost[] {
  if (cache) return cache;
  const out: TestPost[] = [];
  for (const d of plan.dongs) {
    if (d.wave > TEST_WAVE) continue;
    const sggSlug = d.sgg.replace(/ /g, '-');
    for (const route of ROUTES) {
      const x = d.posts[route];
      const file = path.join(process.cwd(), 'content', 'test', route, sggSlug, `${d.dong}.md`);
      if (!fs.existsSync(file)) continue;
      const r = parse(fs.readFileSync(file, 'utf-8'));
      if (!r) continue;
      const all = toBlocks(r.body);
      const at = all.findIndex((b) => b.t === 'h2' && b.s === '자주 묻는 질문');
      const faq: { q: string; a: string }[] = [];
      if (at >= 0) for (const b of all.slice(at + 1)) {
        if (b.t === 'h3') faq.push({ q: b.s, a: '' });
        else if (b.t === 'p' && faq.length) faq[faq.length - 1].a += (faq[faq.length - 1].a ? ' ' : '') + b.s;
      }
      out.push({ route, sido: d.sido, sgg: d.sgg, sggSlug, dong: d.dong, word: x.word, bundle: x.bundle, wave: d.wave,
        title: r.meta.title, description: r.meta.description, path: x.path, photo: r.meta.photo || '', blocks: at >= 0 ? all.slice(0, at) : all, faq });
    }
  }
  return (cache = out);
}
export const testOf = (route: Route) => getTestPosts().filter((p) => p.route === route);
export const getTest = (route: string, sgg: string, dong: string) => {
  const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
  return getTestPosts().find((p) => p.route === route && p.sggSlug === dec(sgg) && p.dong === dec(dong));
};
export const encPath = (p: string) => p.split('/').map(encodeURIComponent).join('/');
export const testOg = (p: TestPost) => `t-${p.route}-${p.sggSlug}-${p.dong}`;
export const linkName = (p: TestPost) => `${p.dong} ${p.word}`;   // 목록 링크: 동 이름 + 작업 이름
