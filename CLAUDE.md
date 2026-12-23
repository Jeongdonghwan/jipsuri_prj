# 집수리신선생 사이트 — 프로젝트 규칙

집수리(부분 수리·원상복구) 업체의 SEO 사이트(Next.js 14 정적 빌드). 개요·검수 기록은 `SITE.md`, 글에 쓸 수 있는 사실은 `FACTS.md`.
틀은 포크레인 사이트(`C:\side_Prj\poclain_prj`)에서 가져왔다(2026-12-22). 두 사이트의 내용은 섞지 않는다.

## 업체 조건
- 상호 **집수리신선생**, 문자·전화 **010-2249-3196**(블로그 소개글). 도메인은 `lib/site.ts` 의 `SITE_URL` 한 곳(`data/drip.json` 의 siteUrl 도 같이) — 2026-12-23 coolhouse.co.kr 로 정해짐.
- 영업 지역 서울 25개 구 + 경기 31개 시·군(사용자 지정). 인천은 넣지 않는다.
- 하는 일: 전체 교체가 아닌 **부분 수리·원상복구** — 싱크대 상판·문짝, 방문·문틀, 현관문 도색, 벽·석고보드, 몰딩·걸레받이, 욕실 타일·환풍기, 점검구 설치.
- 문의 방식: 지역 이름 + 사진 2장(전체 1장, 가까이 1장)을 문자로.

## 쓰지 않는 것
- 가격 숫자, 보증 기간, 당일·24시, 경력·건수·만족도, 후기 인용(블로그의 고객 후기 문구도 옮기지 않는다), 사업자 정보(받은 것 없음).
- `FACTS.md` 에 없는 업체 사실. 지역 사실은 `data/regions.json`(K-apt 2026.10, 행안부 세대 2026.09) 숫자만.
- "가르는·갈립니다" 같은 말(사용자 지적 2026-12-18), 글쓴이 메모, 이모지.

## 구조
- 키워드 5,500개: `keywords/집수리_수도권_키워드.xlsx`(검색수 많은 순) → `python -I scripts/build_pages.py` → `data/site-pages.json`. 지역 76곳(서울 25구·경기 31시군·일반구 20) × 단어 72 + 서울·경기 28.
- 지역 사실: `python -I scripts/build_regions.py` → `data/regions.json`(원본은 curtain_prj/data/raw).
- 본문은 전부 조합기: `lib/combo.ts`(묶음별 문단·지역 절·FAQ) + `lib/words.ts`(단어 72개의 수식어·설명·첫 절). 작업 묶음 8개는 `lib/svc.ts`.
- 나눠 열기(사용자 결정 2026-12-22): 첫날 30쪽, 그 뒤 하루 100쪽 — 묶음 56개, `data/drip.json`(launch·everyDays 1·maxWave 56). 전체 점검 빌드는 `OPEN_WAVE=56`.
- 사진: 블로그 작업 글의 수리 전·후 16쌍(`public/img/c*.webp`, 목록 `CREDITS.json`), 머리 배경 `hero.webp`, og 배경 `p01~p05.jpg`.
- 형식 규칙은 스킬 그대로: `programmatic-seo`(composer-patterns §5), `site-launch`, `seo-meta`, `web-design`.

## 주소 시험 (2026-12-23~, 지금 열려 있는 구조)
- 도메인 **coolhouse.co.kr**(낙장 도메인, 예전 주소 /main·/map·/grid·/intro 를 살림). 지금 빌드에 나오는 것은 `/main`(= `/`, canonical 은 /main)·`/map`·`/area`·`/grid`·`/intro` 와 시험 글 150개(`/map|area|grid/<시군구>/<동>`)뿐이다.
- 키워드 5,500쪽과 예전 허브(지역·작업·질문·소개)는 `app_hold/` 에 옮겨 두었다(지역 허브는 `app_hold/region` — 다시 열 때 /region 으로). **시험이 끝날 때까지 열지 않는다. 지우지 않는다.** `data/drip.json` hold.
- 주소 끝에 `/` 없음(`trailingSlash: false`). `/` 붙은 주소의 301 과 없는 주소 404 는 nginx 에서: `rewrite ^/(.+)/$ /$1 permanent;` + `try_files $uri $uri.html =404;` + `error_page 404 /404.html;` + `location ~ /\.(lastmod|ops)\.json$ { return 404; }`
- 배정 `data/test-plan.json`(`scripts/build_test.py` — 다시 돌리면 배정이 바뀌므로 확정 뒤에는 돌리지 않는다), 글 `content/test/`, 로더 `lib/test.ts`, 공개 차수 `TEST_WAVE`(1~4, 같은 동 3편은 같은 차수).
- 사진·색인 기록표: `python -I -X utf8 scripts/test_finish.py`(맞는 작업 사진만, 없으면 비움 → `research/색인기록_주소시험.xlsx`). 점검: `python -I -X utf8 scripts/x_test.py`.
- 예전 사이트 이름 '내집처럼'과 빌라 매물 내용은 쓰지 않는다.
- 빌드: `TEST_WAVE=4 npx next build && python -I -X utf8 scripts/postbuild.py out`, 로컬 보기 `npx serve out -l 8137`.

## 점검 명령 (키워드 5,500쪽 — app_hold 를 되돌린 뒤에 쓰는 것)
```bash
npx tsx scripts/x_combo.ts                   # 조합기 5,500쪽: 구성·글자 수·같은 문장
OPEN_WAVE=56 npx tsx scripts/x_check.ts      # title·description·문단 규칙
OPEN_WAVE=2 python -I scripts/make_og.py     # og 이미지(없는 것만)
OPEN_WAVE=2 BUILD_DATE=2026-12-24 npm run build
rm -rf out/_none out/area/_none out/blog/_none out/qna/_none && python -I scripts/postbuild.py out
cd .. && python C:/Users/jdhwa/.claude/skills/site-launch/scripts/check_all.py jipsuri_prj
```
배포는 GitHub Actions(`.github/workflows/deploy.yml`, main 푸시 + 매일 06:00 KST)가 `scripts/deploy.sh` 로 deploy 브랜치에 올린다. 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
