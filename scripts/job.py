"""쓸 쪽 목록 — python -I scripts/job.py <시작 순번> <개수>
순번 = data/site-pages.json 의 n(네이버 월 검색수 큰 순). 이미 글 파일이 있는 쪽은 빠진다."""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
ANGLES = ['문자로 사진을 보내기 전에 확인할 것을 줄기로 삼는다', '그 파손이 왜 생기고 겉만 메우면 왜 다시 벌어지는지를 줄기로 삼는다', '작업 순서(보양부터 마감까지)를 줄기로 삼는다',
          '이사 전 원상복구로 맡기는 경우를 줄기로 삼는다(범위는 계약·집주인 확인)', '전체 교체와 부분 수리 가운데 고르는 기준을 줄기로 삼는다', '색과 무늬를 맞추는 일(조색·필름)을 줄기로 삼는다',
          '직접 해 볼 수 있는 것과 맡길 일의 경계를 줄기로 삼는다', '비용이 달라지는 조건을 줄기로 삼는다(숫자 없이)', '오래된 아파트와 새 아파트에서 달라지는 점을 줄기로 삼는다',
          '작업하는 날 집에서 준비할 것을 줄기로 삼는다', '수리한 뒤 관리와 다시 상하지 않게 쓰는 법을 줄기로 삼는다', '미리 실측·제작이 필요한 경우를 줄기로 삼는다']
def queue():
    ps = json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']
    ps = sorted(ps, key=lambda p: p['n'])
    for p in ps: p['seq'] = p['n']; p['h1max'] = 40 - len(p['kw']) - 1; p['angle'] = ANGLES[p['n'] % len(ANGLES)]
    return ps
if __name__ == '__main__':
    a, c = int(sys.argv[1]), int(sys.argv[2])
    R = json.load(open(ROOT / 'data/regions.json', encoding='utf-8'))
    for p in queue():
        if a <= p['seq'] < a + c and not (ROOT / f"content/pages/{p['slug']}.json").exists():
            r = R.get(p['place']) or R.get(p['city'])
            reg = None if not r else {'이름': r['full'], 'K-apt 단지 수(2026-10)': r.get('apts'), '단지 세대수 합': r.get('units'), '사용승인 20년 넘은 단지': r.get('old20'), '30년 넘은 단지': r.get('old30'), '10년 안 된 단지': r.get('new10'),
                                      '복도식 단지': r.get('corridor'), '계단식 단지': r.get('stair'), '세대수 큰 단지': [f"{b['name']}({b['dong']}, {b['year']}년, {b['units']}세대)" for b in (r.get('big') or [])[:4]],
                                      '주민등록 세대수(행정안전부 2026-09)': r.get('hh'), '행정동 수': r.get('ndong'), '세대 많은 동': (r.get('dongs') or [])[:5]}
            print(json.dumps({**{k: p[k] for k in ('seq', 'kw', 'slug', 'place', 'full', 'sido', 'unit', 'word', 'service', 'h1max', 'angle')}, '지역 사실': reg}, ensure_ascii=False))
