// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: FACTS.md (집수리신선생 블로그 blog.naver.com/shinteather). 사업자 정보·주소는 받은 것이 없어 싣지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://coolhouse.co.kr'; // 임시 — 도메인 정해지면 여기와 data/drip.json siteUrl
export const BRAND = '집수리신선생';
export const SITE_NAME = `${BRAND} | 서울·경기 집수리 부분 수리·원상복구`;
export const REGIONS = '서울·경기';

export const CONTACT = { phone: '010-2249-3196', blog: 'https://blog.naver.com/shinteather' };

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 첫날 30쪽, 그 뒤 하루 100쪽 — 묶음 56개)
import drip from '../data/drip.json';
export const BUILD_DATE = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(BUILD_DATE) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-23'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const sms = `sms:${CONTACT.phone.replace(/[^0-9]/g, '')}`;   // 문의는 문자(지역 이름 + 사진 2장)가 먼저다

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string, sep = ' ') => {   // sep ', ' = 풀린 형식(v 3): '키워드, 질문? 답'
  const h = sub && `${kw}${sep}${sub}`.length <= 40 ? `${kw}${sep}${sub}` : kw;
  return !h.includes(BRAND) && `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h; // 상호가 검색어와 같아 앞에 이미 있으면 붙이지 않는다(seo-meta: 같은 낱말 두 번 금지)
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = 'c85979e8900828f9f5e105795248eda35ca1701f';
export const GOOGLE_VERIFY = '6BKWMlJg069sv2mtflg0USnCmcgYlSin5TrFr3POge4';
