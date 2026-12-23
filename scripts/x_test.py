"""주소 시험 글 점검 — 글자 수(공백 제외 1,300+), title·description 길이, 같은 동 세 글 둘씩 겹침 30% 이하·서로 링크·사진 다름,
다른 동 글끼리 같은 문장·같은 소제목 30% 이하.
  python -I -X utf8 scripts/x_test.py
"""
import glob, itertools, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(p):
    s = open(p, encoding='utf-8').read(); fm, body = s.split('---', 2)[1:]
    meta = dict(l.split(': ', 1) for l in fm.strip().splitlines() if ': ' in l)
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', body)
    sents = {re.sub(r'\s+', '', x) for x in re.split(r'(?<=[.?!])\s+|\n', text) if len(x.strip()) > 8 and not x.startswith(('#', '|'))}
    heads = set(re.findall(r'^#{2,3} (.+)$', body, re.M)) - {'자주 묻는 질문'}
    txt = re.sub(r'\s+', '', body); bi = {txt[i:i + 2] for i in range(len(txt) - 1)}
    return dict(meta=meta, sents=sents, heads=heads, bi=bi, links=set(re.findall(r'\]\((/[^)]+)\)', body)), n=len(txt))
ov = lambda a, b: len(a & b) / max(1, min(len(a), len(b)))
bad, P, ns, mx_same, mx_other, nophoto = [], {}, [], 0, 0, 0
dongs = sorted({'/'.join(p.replace('\\', '/').split('/')[-2:]) for p in glob.glob(ROOT + '/content/test/*/*/*.md')})
for d in dongs:
    posts = {r: load(f'{ROOT}/content/test/{r}/{d}') for r in ('map', 'area', 'grid') if os.path.exists(f'{ROOT}/content/test/{r}/{d}')}
    if len(posts) < 3: bad.append(f'{d}: 글 {len(posts)}개'); continue
    ph = [p['meta'].get('photo') for p in posts.values() if p['meta'].get('photo')]
    nophoto += 3 - len(ph)
    if len({p['meta']['title'] for p in posts.values()}) < 3 or len(set(ph)) < len(ph): bad.append(f'{d}: 제목·사진 겹침')
    for r, p in posts.items():
        P[(d, r)] = p; ns.append(p['n']); m = p['meta']
        if p['n'] < 1300: bad.append(f"{d} {r}: {p['n']}자")
        if len(m['title']) > 40 or not 45 <= len(m['description']) <= 80: bad.append(f"{d} {r}: title {len(m['title'])} desc {len(m['description'])}")
        if not {f'/{o}/{d[:-3]}' for o in posts if o != r} <= p['links']: bad.append(f'{d} {r}: 같은 동 링크 빠짐')
    for a, b in itertools.combinations(posts, 2):
        v = max(ov(posts[a]['sents'], posts[b]['sents']), ov(posts[a]['heads'], posts[b]['heads']), len(posts[a]['bi'] & posts[b]['bi']) / len(posts[a]['bi'] | posts[b]['bi']))
        mx_same = max(mx_same, v)
        if v > .30: bad.append(f'{d} {a}-{b}: 같은 동 겹침 {v:.0%}')
for (ka, A), (kb, B) in itertools.combinations(P.items(), 2):
    if ka[0] == kb[0]: continue
    v = max(ov(A['sents'], B['sents']), ov(A['heads'], B['heads']))
    mx_other = max(mx_other, v)
    if v > .30: bad.append(f'{ka} ~ {kb}: 다른 동 겹침 {v:.0%}')
print(f'글 {len(P)} · 글자 수 {min(ns)}~{max(ns)} · 같은 동 겹침 최대 {mx_same:.0%} · 다른 동 겹침 최대 {mx_other:.0%} · 사진 빈 글 {nophoto}')
for b in bad[:40]: print(' 미달', b)
print('미달', len(bad)); sys.exit(bad and 1 or 0)
