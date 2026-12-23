"""주소 시험(map/area/grid) 배정표 → data/test-plan.json
동 50곳 = 블로그 작업 글에 동 이름이 적힌 곳 29 + 그 밖의 구·시에서 20년 넘은 아파트 세대가 가장 많은 동 21(K-apt 2026.10).
묶음 3개는 작업 분류 단위(한 단어는 한 묶음), 동마다 돌려 배정: 17곳 map1·area2·grid3, 17곳 map2·area3·grid1, 16곳 map3·area1·grid2.
  python -I -X utf8 scripts/build_test.py
"""
import json, sys, warnings
from collections import defaultdict
from pathlib import Path
import openpyxl
warnings.simplefilter('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
RAW = Path('C:/side_Prj/curtain_prj/data/raw')
BUNDLE = {1: ['집수리'], 2: ['싱크대', '현관문·방화문', '몰딩·바닥'], 3: ['욕실·타일', '벽·천장', '방문·문틀', '설치·기타']}
NAME = {1: '집 전체·이사 원상복구', 2: '주방·현관·바닥', 3: '방 안·벽·욕실'}
# 블로그 작업 글의 동(FACTS.md 사례 표) — (시도, 시군구, 동, 그 글의 작업 단어)
CASES = [('경기', '시흥시', '장현동', '벽구멍메우기'), ('서울', '송파구', '송파동', '벽구멍수리'), ('서울', '노원구', '중계동', '빨래건조대설치'),
 ('경기', '광주시', '탄벌동', '욕실환풍기교체'), ('서울', '강동구', '암사동', '방문짝수리'), ('경기', '남양주시', '별내동', '인조대리석상판수리'),
 ('서울', '은평구', '대조동', '문지방철거'), ('경기', '안성시', '당왕동', '욕실타일보수'), ('경기', '시흥시', '능곡동', '싱크대수리'),
 ('서울', '송파구', '방이동', '현관문도색'), ('경기', '의정부시', '장암동', '벽구멍메우기'), ('경기', '양평군', '양평읍', '아트월타일보수'),
 ('서울', '송파구', '가락동', '싱크대문짝교체'), ('경기', '군포시', '산본동', '현관문도색'), ('서울', '강남구', '삼성동', '방문파손'),
 ('경기', '광주시', '목현동', '싱크대상판복원'), ('경기', '구리시', '수택동', '싱크대경첩수리'), ('경기', '의정부시', '용현동', '인조대리석복원'),
 ('경기', '하남시', '덕풍동', '싱크대문짝수리'), ('경기', '의왕시', '고천동', '문틀보수'), ('경기', '수원시 영통구', '매탄동', '천장점검구'),
 ('경기', '평택시', '죽백동', '벽지보수'), ('경기', '오산시', '수청동', '문지방수리'), ('경기', '광주시', '쌍령동', '방문짝교체'),
 ('경기', '이천시', '중리동', '싱크대문짝교체'), ('경기', '여주시', '홍문동', '현관문수리'), ('경기', '하남시', '신장동', '벽지보수'),
 ('경기', '남양주시', '다산동', '인조대리석수리'), ('경기', '양주시', '덕계동', '싱크대리폼')]

ws = openpyxl.load_workbook('C:/side_Prj/keywords_listup/집수리_수도권_키워드.xlsx', read_only=True).active
vol, grp = defaultdict(int), {}
for r in list(ws.iter_rows(values_only=True))[1:]:
    vol[r[5]] += r[7] if isinstance(r[7], (int, float)) else 0; grp[r[5]] = r[6]
of = {g: b for b, gs in BUNDLE.items() for g in gs}
SKIP = {'마루보수', '마루찍힘보수', '장판보수', '욕실실리콘', '붙박이장수리', '붙박이장문짝수리', '식탁상판수리'}   # 블로그에 작업 글이 없는 단어
words = {b: sorted((w for w in grp if of[grp[w]] == b and w not in SKIP), key=lambda w: -vol[w]) for b in BUNDLE}

ws = openpyxl.load_workbook(RAW / 'kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
num = lambda v: int(float(v)) if v not in (None, '') else 0
sg = lambda s: (s or '').replace(' ', '')
dong = defaultdict(list)   # (시도, K-apt 시군구, 동) → 단지
for r in (dict(zip(head, x)) for x in it):
    if r['시도'] in ('서울특별시', '경기도') and r['단지명']:
        y = str(r['사용승인일'] or '')[:4]
        dong[(r['시도'][:2], sg(r['시군구']), r['동리'] or r['읍면'] or '')].append((num(r['세대수']), int(y) if y.isdigit() else 0, r['단지명']))
kkey = lambda sgg: sg(sgg).replace('시', '', 1) if ' ' in sgg else sg(sgg)   # '수원시 영통구' → '수원영통구'
picked = [(s, g, d, w) for s, g, d, w in CASES]
have = {kkey(g) for _, g, _, _ in picked}
rest = sorted(((sum(u for u, y, _ in v if 0 < y <= 2006), k) for k, v in dong.items() if k[1] not in have and k[2]), reverse=True)
seen = set()
for old, (s, g, d) in rest:
    if len(picked) >= 50: break
    if g in seen: continue
    seen.add(g)
    full = next((p['full'] for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages'] if kkey(p['full']) == g), None)
    if full: picked.append((s, full, d, ''))
assert len(picked) == 50, len(picked)

ROT = [(1, 2, 3)] * 17 + [(2, 3, 1)] * 17 + [(3, 1, 2)] * 16   # (map, area, grid)
# 묶음이 섞이도록 동 순서를 3칸씩 돌려 배정
order = sorted(range(50), key=lambda i: (i % 3, i))
rot = {i: ROT[n] for n, i in enumerate(order)}
plan = []
for i, (s, g, d, cw) in enumerate(picked):
    a = dong.get((s, kkey(g), d), [])
    fact = dict(apts=len(a), units=sum(u for u, _, _ in a), old20=sum(1 for _, y, _ in a if 0 < y <= 2006),
                big=[dict(name=n, units=u, year=y) for u, y, n in sorted(a, reverse=True)[:3]])
    posts = {}
    for route, b in zip(('map', 'area', 'grid'), rot[i]):
        w = cw if cw and of[grp[cw]] == b else words[b][i % len(words[b])]
        posts[route] = dict(bundle=b, word=w, path=f"/{route}/{g.replace(' ', '-')}/{d}", case=bool(cw and w == cw))
    plan.append(dict(n=i + 1, sido=s, sgg=g, dong=d, wave=i * 4 // 50 + 1, fact=fact, posts=posts))
used = defaultdict(set)
for p in plan:
    for x in p['posts'].values(): used[x['word']].add(x['bundle'])
assert all(len(v) == 1 for v in used.values())
out = dict(bundles={b: dict(name=NAME[b], groups=BUNDLE[b], volume=sum(vol[w] for w in words[b]), words=words[b]) for b in BUNDLE}, dongs=plan)
json.dump(out, open(ROOT / 'data/test-plan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for b, v in out['bundles'].items(): print(b, v['name'], v['groups'], '검색수 합', v['volume'], '단어', len(v['words']))
from collections import Counter
print(Counter((r, x['bundle']) for p in plan for r, x in p['posts'].items()))
for p in plan: print(p['n'], p['sido'], p['sgg'], p['dong'], p['wave'], p['fact']['apts'], p['fact']['units'], '|', ' / '.join(f"{r}:{x['bundle']} {x['word']}{'*' if x['case'] else ''}" for r, x in p['posts'].items()))
