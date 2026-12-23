"""주소 시험 마무리 — ① 글마다 맞는 작업 사진 배정(frontmatter photo) ② 색인 기록표(research/색인기록_주소시험.xlsx)
사진: public/img/CREDITS.json 의 words 에 그 글의 단어가 있는 것만. 같은 동의 세 글은 서로 다른 사진, 맞는 사진이 없으면 비워 둔다(다른 작업 사진으로 대신하지 않음).
그 동의 실제 작업 사진(place 에 동 이름)이 있으면 먼저, 그다음은 전체에서 덜 쓴 사진부터.
  python -I -X utf8 scripts/test_finish.py
"""
import json, re, sys
from collections import Counter
from pathlib import Path
import openpyxl
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
plan = json.load(open(ROOT / 'data/test-plan.json', encoding='utf-8'))
cred = json.load(open(ROOT / 'public/img/CREDITS.json', encoding='utf-8'))
site = re.search(r"SITE_URL = .*?'(https://[^']+)'", (ROOT / 'lib/site.ts').read_text(encoding='utf-8')).group(1)
used, rows, empty = Counter(), [], 0
for d in plan['dongs']:
    taken = set()
    for route in ('map', 'area', 'grid'):
        x = d['posts'][route]
        f = ROOT / 'content/test' / route / d['sgg'].replace(' ', '-') / f"{d['dong']}.md"
        if not f.exists(): print('글 없음', f); continue
        cand = [c for c in cred if x['word'] in c.get('words', []) and c['id'] not in taken]
        cand.sort(key=lambda c: (d['dong'] not in c['place'], used[c['id']], c['id']))
        pid = cand[0]['id'] if cand else ''
        if pid: taken.add(pid); used[pid] += 1
        else: empty += 1
        s = f.read_text(encoding='utf-8'); fm, body = s.split('---', 2)[1:]
        fm = re.sub(r'\n(photo|date):.*', '', fm).rstrip('\n') + (f'\nphoto: {pid}' if pid else '') + '\n'
        f.write_text(f'---{fm}---{body}', encoding='utf-8', newline='\n')
        rows.append([route, x['bundle'], d['wave'], d['sido'], d['sgg'], d['dong'], x['word'], '실제 작업 동' if x['case'] else '', site + x['path'], '', '', '', '', ''])
wb = openpyxl.Workbook(); ws = wb.active; ws.title = '주소별 기록'
ws.append(['주소', '묶음', '공개 차수', '시도', '시군구', '동', '작업 단어', '비고', 'URL', '공개일', '네이버 수집일', '네이버 색인일', '구글 색인일', '메모'])
for r in sorted(rows, key=lambda r: (r[0], r[1], r[2])): ws.append(r)
ws.freeze_panes = 'A2'; ws.auto_filter.ref = ws.dimensions
w2 = wb.create_sheet('주소×묶음 집계')
w2.append(['주소', '묶음', '글 수', '네이버 색인 수', '구글 색인 수', '첫 색인까지 평균 일수(네이버)', '첫 색인까지 평균 일수(구글)'])
n = Counter((r[0], r[1]) for r in rows)
for i, (k, v) in enumerate(sorted(n.items()), 2):
    cond = f"'주소별 기록'!$A:$A,A{i},'주소별 기록'!$B:$B,B{i}"
    w2.append([k[0], k[1], v, f"=COUNTIFS({cond},'주소별 기록'!$L:$L,\"<>\")", f"=COUNTIFS({cond},'주소별 기록'!$M:$M,\"<>\")", '', ''])
(ROOT / 'research').mkdir(exist_ok=True); out = ROOT / 'research/색인기록_주소시험.xlsx'; wb.save(out)
print('글', len(rows), '· 사진 빈 글', empty, '· 쓴 사진', len(used), '종 ·', out)
print('주소×묶음', dict(sorted(n.items())))
