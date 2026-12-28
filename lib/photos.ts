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
export const photo = (_id?: string) => HERO;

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
// 메인 첫 화면 띠 — 수리 뒤 사진 넷
export const HERO_STRIP = ['c06', 'c11', 'c17', 'c49'].map(caseOf);
export const pickPhoto = (_seed?: string, tag?: string, _skip = 0) => (tag && SVC_CASE[tag] ? svcPhoto(tag) : HERO);
