# 집수리신선생 — 사이트 기록

## 업체
- 상호 집수리신선생, 문자·전화 010-2249-3196, 블로그 blog.naver.com/shinteather. 영업 지역 서울·경기(사용자 지정 2026-12-22).
- 부분 수리·원상복구. 글에 쓸 수 있는 사실은 `FACTS.md`.

## 키워드·페이지 (2026-12-22)
- 5,500개: 지역 76곳 × 단어 72개 = 5,472 + 서울·경기 × 대표 단어 14 = 28. 네이버 월 검색수 전부 조회 — 10 넘는 것 127개, 가장 큰 것 '평택 집수리' 190.
- 묶음 8개: 집수리 624 · 싱크대 1,076 · 방문·문틀 1,216 · 현관문·방화문 380 · 벽·천장 836 · 몰딩·바닥 456 · 욕실·타일 532 · 설치·기타 380.
- 오픈: 첫날 30쪽(검색수 상위 30), 그 뒤 하루 100쪽, 56일째 전부. `data/drip.json` launch 는 실제 배포일로 고친다.
- 허브: `/area/`(서울·경기 + 구·시·군 56곳), `/service/<묶음>/` 8곳, `/qna/` 12편, `/about/`, `/blog/`.
- 경로(빵부스러기): 홈 › 서울(경기) › 구·시·군 › 키워드.

## 디자인 (2026-12-22)
참고: homeco.kr — 데스크톱 화면을 캡처해 보고 가져온 것: 짙은 히어로(사진 오른쪽), 히어로 아래 작업 아이콘 줄, "고민 → 방식(번호 01~03 카드)" 흐름, 사례 카드, 짙은 띠, 파란 강조색, 따뜻한 밝은 회색 면, 둥근 카드.
바꾼 것: 알약 버튼 대신 모서리 12px 버튼, 후기·추천 점수·보증·투자 유치 칸은 근거가 없어 넣지 않음, 견적 양식 대신 문자 보내는 법.
사진: 블로그 작업 글의 수리 전·후 사진 16쌍. 곳과 작업 이름은 글에 적힌 그대로.

## 확인 필요 (사용자·업체)
- 도메인(임시 jipsurisin.kr), GitHub 저장소, 오픈일, 서치어드바이저·서치콘솔 코드.
- 블로그 사진을 사이트에 써도 되는지, 전화번호를 그대로 써도 되는지, 사업자 정보.
- 인천을 넣을지(블로그는 서울·인천·경기 전 지역이라고 적음).

## 주소 시험 (2026-12-23, 사용자 결정)
- 도메인 coolhouse.co.kr 로 map·area·grid 글 150개(동 50곳 × 3)만 먼저 연다. 키워드 5,500쪽은 시험이 끝난 뒤에 연다 — 그때까지 빌드·사이트맵·RSS·메뉴에 내지 않고 파일은 그대로 둔다(`data/drip.json` hold).
- 배정표 `data/test-plan.json`(`scripts/build_test.py`), 글 `content/test/<map|area|grid>/<시군구>/<동>.md`, 겹침 점검 `scripts/x_test.py`.

## 배포 준비 (2026-12-23) — 아직 안 한 것: 원격 저장소 만들기·push·서버·DNS
- 저장소 이름: `jipsuri_prj` (GitHub Jeongdonghwan 계정에 같은 이름 없음 확인). 로컬 커밋까지 됨, 브랜치 main.
- 순서: GitHub 에 빈 저장소 → `git remote add origin <주소>` → `git push -u origin main` → Actions 가 빌드해 deploy 브랜치 갱신 → 서버에서 clone → `scripts/nginx-site.conf` → certbot.
- 저장소에 안 넣는 것(.gitignore): 점검 보고서(CHECK-REPORT-DATA·CROSS-CHECK), `*_rows.json`, 빌드 폴더, og 이미지(Actions 가 만듦), `research/`.
- 배포 뒤 확인: ① `https://coolhouse.co.kr/main` 200, www·http·끝 `/` 는 301 ② `/sitemap.xml`·`/rss.xml`·`/robots.txt` ③ `/favicon.ico`·`/icon.png` ④ 없는 주소 404 ⑤ `live_check.py`. 공개 차수는 저장소 변수 TEST_WAVE, `data/drip.json` 의 hold·launch 는 공개일이 정해지면 고친다.
