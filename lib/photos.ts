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
export const pickPhoto = (_seed?: string, _tag?: string, _skip = 0) => HERO;
