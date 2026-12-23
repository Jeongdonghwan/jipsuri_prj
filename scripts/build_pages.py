"""keywords/집수리_수도권_키워드.xlsx(첫 시트 5,500행, 검색수 많은 순) → data/site-pages.json
  python -I scripts/build_pages.py
오픈 묶음(wave): 1번 = 첫 30쪽, 그 뒤 100쪽씩(사용자 결정 2026-12-22: 첫 오픈 30, 하루 100). data/drip.json everyDays=1.
service = 엑셀 '분류'(lib/svc.ts SVC 키 = /service/<키>/). city = 지역 허브(/area/<city>/): 서울·경기, 구·시·군. 일반구(수원 영통 등)는 그 시 허브에 든다.
전부 조합기 글(mode='compose', lib/combo.ts).
"""
import json, sys
from collections import Counter
from pathlib import Path
from openpyxl import load_workbook
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
rows = list(load_workbook(ROOT / 'keywords/집수리_수도권_키워드.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
pages, seen, cities = [], set(), {'서울': ['서울'], '경기': ['경기']}
for i, (no, kw, sido, full, unit, word, group, _vol) in enumerate(rows, 1):
    place = kw[: -len(word)].strip()
    slug = kw.replace(' ', '-')
    assert slug not in seen and place, kw; seen.add(slug)
    u = {'광역': '시·도', '구': '구', '시군': '시·군', '일반구': '일반구'}[unit]
    city = place if u != '일반구' else ('경기 광주' if place.startswith('경기 광주') else place.split(' ')[0])
    parent = '' if u == '시·도' else sido if u != '일반구' else city
    pages.append(dict(n=i, no=no, kw=kw, slug=slug, label=place, place=place, full=full, city=city, word=word, service=group, mod='', unit=u, prio=1,
                      wave=1 if i <= 30 else 2 + (i - 31) // 100, parent=parent, sido=sido, mode='compose'))
for p in pages:
    if p['city'] not in cities[p['sido']]: cities[p['sido']].append(p['city'])
for s in cities: cities[s] = [s] + sorted(cities[s][1:])
json.dump({'pages': pages, 'sido': ['서울', '경기'], 'cities': cities}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('페이지', len(pages), '묶음 수', max(p['wave'] for p in pages), '단위', dict(Counter(p['unit'] for p in pages)))
print('분류', dict(Counter(p['service'] for p in pages)), '허브', {k: len(v) for k, v in cities.items()})
print('첫 30', [p['kw'] for p in pages[:30]])
