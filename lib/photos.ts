// 사진 — 집수리신선생 블로그(blog.naver.com/shinteather) 작업 글의 수리 전·후 사진 16쌍(public/img/CREDITS.json). 곳·작업은 글에 적힌 그대로.
import credits from '../public/img/CREDITS.json';

export interface Case { id: string; service: string; title: string; place: string; before: string; after: string; post: string; date: string }
export const CASES_PH = credits as Case[];
export const casesOf = (service: string) => CASES_PH.filter((c) => c.service === service);

// 페이지에 실을 사례 — 같은 작업 묶음에서 슬러그 해시로 고른다(없으면 전체에서)
export const pickCase = (seed: string, service?: string, skip = 0): Case => {
  const fit = service ? casesOf(service) : [];
  const pool = fit.length ? fit : CASES_PH;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool[(h + skip) % pool.length];
};

// 페이지 머리 배경 — 맞춤 교체한 싱크대 문짝이 보이는 주방(블로그 작업 글 사진)
export interface Photo { file: string; alt: string; w: number; h: number }
export const HERO: Photo = { file: 'hero.webp', alt: '싱크대 문짝을 부분 교체한 주방', w: 1600, h: 1000 };
// 소개·허브 머리 사진 — 예전 og 배경 이름(p02~p05)을 수리 후 사진으로 잇는다. 정돈 안 된 싱크대 사진(hero.webp)은 화면에 쓰지 않는다
const PAGE_CASE: Record<string, string> = { p02: 'c11', p03: 'c06', p05: 'c17' };
export const photo = (id?: string): Photo => afterPhoto(caseOf(PAGE_CASE[id || ''] || 'c49'));

// 작업 묶음별 대표 사진(수리 후) — 메인 작업 카드·글 머리. 물건이 또렷이 보이는 사진으로 골랐다(2026-12-28 눈으로 확인).
// '집수리'는 묶음에 든 사진이 없어 가장 가까운 것(용인 기흥 방문짝 교체 — 집 안이 같이 보임)을 쓴다.
export const SVC_CASE: Record<string, string> = { 집수리: 'c22', 싱크대: 'c11', '방문·문틀': 'c06', '현관문·방화문': 'c17', '벽·천장': 'c37', '몰딩·바닥': 'c39', '욕실·타일': 'c46', '설치·기타': 'c02' };
export const caseOf = (id: string) => CASES_PH.find((c) => c.id === id)!;
export const afterPhoto = (c: Case): Photo => ({ file: c.after, alt: `${c.place} ${c.title} 수리 후`, w: 900, h: 900 });
export const svcCase = (service?: string) => caseOf(SVC_CASE[service || ''] || SVC_CASE.집수리);
export const svcPhoto = (service?: string) => afterPhoto(svcCase(service));
// 검색 단어 → 작업 묶음. ponytail: 단어 이름으로 가르는 정규식 — 단어가 늘어 틀리기 시작하면 data/site-pages.json 의 service 로 바꾼다
export const wordService = (word: string) =>
  /점검구|건조대/.test(word) ? '설치·기타' : /싱크대|인조대리석/.test(word) ? '싱크대' : /현관문|방화문/.test(word) ? '현관문·방화문'
  : /방문|문짝|문틀|문지방|문고리/.test(word) ? '방문·문틀' : /몰딩|걸레받이/.test(word) ? '몰딩·바닥' : /타일보수|욕실|환풍기|백시멘트|타일깨짐/.test(word) ? '욕실·타일'
  : /벽|석고|도배|천장|아트월/.test(word) ? '벽·천장' : '집수리';
// 글 머리 사진 — 묶음 대표 사진이 그 단어의 작업과 다를 때(환풍기 글에 변기 사진 등)는 단어에 맞는 사진을 먼저 쓴다
const WORD_CASE: [RegExp, string][] = [[/환풍기/, 'c05'], [/점검구/, 'c36'], [/아트월/, 'c14'], [/타일/, 'c09'], [/싱크대(문짝|경첩|리폼)/, 'c44'], [/손잡이|문고리/, 'c32'], [/문지방/, 'c08']];
export const wordPhoto = (word: string) => { const hit = WORD_CASE.find(([re]) => re.test(word)); return hit ? afterPhoto(caseOf(hit[1])) : svcPhoto(wordService(word)); };
// 메인 첫 화면 — 수리 전·후 한 쌍을 크게(남양주 다산동 갈라진 인조대리석 상판 복원). 전·후 차이가 한눈에 보이고 메인의 다른 칸(카드·방식·사례)에 안 나오는 쌍
export const HERO_CASE = caseOf('c48');
export const pickPhoto = (_seed?: string, tag?: string, _skip = 0) => (tag && SVC_CASE[tag] ? svcPhoto(tag) : photo());
