"""지역 사실 → data/regions.json (키 = 키워드의 지역 표기: '강남', '경기 광주', '수원 영통')
출처: K-apt 단지 기본정보 2026.10.26 추출(k-apt.go.kr 자료실), 행정안전부 행정동별 주민등록 세대수 2026.09.30(data.go.kr/data/15097974).
원본은 C:/side_Prj/curtain_prj/data/raw 것을 읽는다(용량이 커서 복사하지 않음).
  python -I scripts/build_regions.py
"""
import csv, json, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl
warnings.simplefilter('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
RAW = Path('C:/side_Prj/curtain_prj/data/raw')
pages = json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']
regs = {p['place']: p['full'] for p in pages if p['unit'] != '시·도'}
ws = openpyxl.load_workbook(RAW / 'kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
apts = [r for r in (dict(zip(head, x)) for x in it) if r['시도'] in ('서울특별시', '경기도') and r['단지명']]
hh = [r for r in csv.DictReader(open(RAW / 'mois_households_20260930.csv', encoding='cp949')) if r['시도명'] in ('서울특별시', '경기도') and r['읍면동명']]
num = lambda v: int(float(v)) if v not in (None, '') else 0
out = {}
for place, full in regs.items():
    sg = lambda s: (s or '').replace(' ', '')
    key = full.replace(' ', '')
    k2 = key.replace('시', '', 1) if ' ' in full else key   # K-apt 는 '수원영통구', 시 전체는 '수원'으로 시작하는 구를 모두
    a = [r for r in apts if sg(r['시군구']) in (key, k2) or (full.endswith('시') and sg(r['시군구']).startswith(full[:-1]) and sg(r['시군구']).endswith('구'))]
    h = [r for r in hh if sg(r['시군구명']) == key or (sg(r['시군구명']).startswith(key) and not full.endswith('구'))]
    yrs = [int(str(r['사용승인일'])[:4]) for r in a if str(r['사용승인일'] or '')[:4].isdigit()]
    cor = Counter((r['복도유형'] or '').strip() for r in a)
    big = sorted(a, key=lambda r: -num(r['세대수']))[:4]
    dongs = sorted(h, key=lambda r: -int(r['전체세대수']))
    out[place] = dict(full=full, apts=len(a), units=sum(num(r['세대수']) for r in a),
        old20=sum(1 for y in yrs if y <= 2006), old30=sum(1 for y in yrs if y <= 1996), new10=sum(1 for y in yrs if y >= 2017),
        corridor=cor.get('복도식', 0), stair=cor.get('계단식', 0),
        big=[dict(name=r['단지명'], units=num(r['세대수']), year=int(str(r['사용승인일'])[:4]) if str(r['사용승인일'] or '')[:4].isdigit() else 0, dong=r['동리'] or r['읍면'] or '') for r in big],
        hh=sum(int(r['전체세대수']) for r in h), one=sum(int(r['1인세대']) for r in h),
        dongs=[r['읍면동명'] for r in dongs[:8]], ndong=len(h))
json.dump(out, open(ROOT / 'data/regions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), '곳 / 단지 0인 곳', [k for k, v in out.items() if not v['apts']], '/ 세대 0', [k for k, v in out.items() if not v['hh']])
for k in ('강남', '경기 광주', '수원', '수원 영통', '고양 일산동구', '연천', '서울 중구'): print(k, json.dumps(out[k], ensure_ascii=False)[:420])
