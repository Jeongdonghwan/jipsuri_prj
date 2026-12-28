// 공통 UI — 이모지 없이 선 아이콘. 사진은 public/img 의 블로그 작업 사진(목록 CREDITS.json)만 쓴다.
// 참고: shinteather.com(2026-12-28 캡처) — 흰 머리말 + 남색·파랑, 사진 가득한 첫 화면, 작업 사진 카드 8칸. 문구·사진·코드는 가져오지 않음. 문의는 문자(사진)가 먼저, 전화가 다음.
import Link from 'next/link';
import { BRAND, CONTACT, REGIONS, UPDATED, tel, sms } from '../lib/site';
import { SVC, SVC_ORDER, PREP } from '../lib/svc';
import { Case, Photo } from '../lib/photos';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '<') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconMsg = () => <Svg d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.7 8.7 0 0 1-3.8-.9L3 20.5l1.7-4.9a8.1 8.1 0 0 1-.7-3.3A8.4 8.4 0 0 1 12.5 4 8.4 8.4 0 0 1 21 11.5zM8.5 10.5h8M8.5 14h5" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;

// 작업 묶음 아이콘(선 그림) — 메인 바로가기 줄
const SVC_ICON: Record<string, string> = {
  집수리: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5',
  싱크대: 'M3 9h18v3H3zM5 12v8h14v-8M12 12v8M9 5.5a3 3 0 0 1 6 0V9',
  '방문·문틀': 'M6 21V3h12v18M4 21h16M14.5 12.5h.01',
  '현관문·방화문': 'M5 21V3h14v18M3 21h18M9 7h6M9 10h6M15 14.5h.01',
  '벽·천장': 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M9 15v4',
  '몰딩·바닥': 'M3 18h18M3 14h18v4H3zM6 14V6h12v8',
  '욕실·타일': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  '설치·기타': 'M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.5-8.5zM4 4l4 4',
};
export const SvcIcon = ({ k, size = 30 }: { k: string; size?: number }) => <Svg d={SVC_ICON[k] || SVC_ICON.집수리} size={size} />;

// 주 행동: 문자로 사진 보내기. 보조: 전화
export const Call = ({ label = '문자로 견적 문의' }: { label?: string }) => (
  <a className="btn-call" href={sms}><IconMsg /><span><small>{label}</small><b>{CONTACT.phone}</b></span></a>
);
export const Actions = ({ children }: { children?: React.ReactNode }) => (
  <div className="actions"><Call /><a className="btn-ghost" href={tel}><IconPhone />전화 상담</a>{children}</div>
);

export const Shot = ({ p, lazy = true, kw }: { p: Photo; lazy?: boolean; kw?: string }) => (
  <img src={`/img/${p.file}`} alt={`${kw ? `${kw} ` : ''}${p.alt}`} width={p.w} height={p.h} loading={lazy ? 'lazy' : undefined} />
);
// 페이지 머리 — 남색 바탕, 오른쪽에 그 글의 작업 사진(휴대폰에서는 사진이 제목 위)
export const PhotoTop = ({ photo, children, className = '' }: { photo: Photo; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    <div className="ptop-bg"><Shot p={photo} lazy={false} /></div>
    <div className="wrap ptop-in">{children}</div>
  </section>
);

// 수리 전·후 한 쌍 — 블로그 작업 글의 사진. 곳과 작업은 글에 적힌 그대로
export const BeforeAfter = ({ c, kw, link = true }: { c: Case; kw?: string; link?: boolean }) => (
  <figure className="ba" data-reveal>
    <div className="ba-pair">
      <div><img src={`/img/${c.before}`} alt={`${kw ? `${kw} ` : ''}${c.place} ${c.title} 수리 전`} width={900} height={900} loading="lazy" /><span>수리 전</span></div>
      <div><img src={`/img/${c.after}`} alt={`${kw ? `${kw} ` : ''}${c.place} ${c.title} 수리 후`} width={900} height={900} loading="lazy" /><span className="ba-after">수리 후</span></div>
    </div>
    <figcaption><b>{c.title}</b><span>{c.place} · {SVC[c.service]?.short || c.service}</span>
      {link && <a href={`${CONTACT.blog}/${c.post}`} target="_blank" rel="noopener">작업 글 보기<IconArrow /></a>}
    </figcaption>
  </figure>
);

// 섹션 머리: 작은 파란 라벨 + 제목
export const SectionHead = ({ no, title, sub }: { no: string; title: React.ReactNode; sub?: string }) => (
  <header className="sh" data-reveal>
    <span className="sh-no">{no}</span>
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

// 로고 표식: 파란 바탕에 집
export const LogoMark = () => (
  <svg className="logo-img" width="36" height="36" viewBox="0 0 64 64" role="img" aria-label={`${BRAND} 로고`}>
    <rect width="64" height="64" rx="6" fill="#1f5fc4" />
    <path d="M29.2 10.2a4.5 4.5 0 0 1 5.6 0L52.5 24.6a4.5 4.5 0 0 1 1.5 3.4V48a5.5 5.5 0 0 1-5.5 5.5h-33A5.5 5.5 0 0 1 10 48V28a4.5 4.5 0 0 1 1.5-3.4z" fill="#fff" />
    <g transform="rotate(38 32 34)"><circle cx="32" cy="26" r="8.5" fill="#1f5fc4" /><path d="M29 16h6v9.5h-6z" fill="#fff" /><path d="M28.5 31h7v14.5a3.5 3.5 0 0 1-7 0z" fill="#1f5fc4" /></g>
  </svg>
);

// 상단 메뉴: 작업 묶음 이름 + 질문형 칸. m = 모바일 줄의 짧은 이름. 가리키는 페이지는 실제로 있는 것만.
type Nav = { t: string; m: string; h: string; sub?: [string, string][] };
// 주소 시험(2026-12-23): 메뉴 네 칸 — 예전 도메인 주소 그대로
const NAV: Nav[] = [
  { t: '지역 찾기', m: '지역 찾기', h: '/map' },
  { t: '동네별 집수리', m: '동네별', h: '/area' },
  { t: '작업별 보기', m: '작업별', h: '/grid' },
  { t: '업체 소개', m: '소개', h: '/intro' },
];

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/main" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>부분 수리 · 원상복구</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map((n) => !n.sub ? <Link key={n.h} href={n.h} className="hide-m" prefetch={false}>{n.t}</Link> : (
          <div key={n.h} className="nav-dd hide-m">
            <Link href={n.h} prefetch={false}>{n.t}</Link>
            <div className="nav-sub">
              {n.sub.map(([t, h]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
            </div>
          </div>
        ))}
        <a href={sms} className="nav-call" aria-label={`문자 ${CONTACT.phone}`}><IconMsg /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map((n) => <Link key={n.h} href={n.h} prefetch={false}>{n.m}</Link>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>싱크대 상판·문짝 · 방문·문틀 · 현관문 도색 · 벽·석고보드 · 몰딩 · 타일<br />깨지거나 상한 곳만 골라 그 자리를 고칩니다.</p>
      </div>
      <dl className="foot-info">
        <div><dt>문자·전화</dt><dd><a href={sms}>{CONTACT.phone}</a></dd></div>
        <div><dt>지역</dt><dd>{REGIONS} · <Link href="/map" prefetch={false}>지역 찾기</Link></dd></div>
        <div><dt>작업</dt><dd>{SVC_ORDER.map((k) => SVC[k].short).join(' · ')}</dd></div>
        <div><dt>메뉴</dt><dd><Link href="/area" prefetch={false}>동네별 집수리</Link> · <Link href="/grid" prefetch={false}>작업별 보기</Link> · <Link href="/intro" prefetch={false}>업체 소개</Link> · <a href={CONTACT.blog} target="_blank" rel="noopener">네이버 블로그</a> · <a href="/rss.xml">RSS</a></dd></div>
      </dl>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></div>
  </footer>
);

// 하단 고정 바 — 문자와 전화
export const StickyBar = () => (
  <div className="sticky-bar"><Call label="수리할 곳 사진을 문자로 보내 주세요" /><a className="btn-ghost" href={tel} aria-label={`전화 ${CONTACT.phone}`}><IconPhone />전화</a></div>
);

// 글·소개 본문 옆 칸 — 문자로 보낼 것(메인 '문자 보내는 법'과 같은 항목)
export const Side = ({ p }: { p?: Photo }) => (
  <aside className="side">
    {p && <Shot p={p} />}
    <b>문자로 보내 주실 것</b>
    <ol>{PREP.map(([t]) => <li key={t}>{t}</li>)}</ol>
    <a className="side-tel" href={sms}>{CONTACT.phone}</a>
  </aside>
);
