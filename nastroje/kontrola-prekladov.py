#!/usr/bin/env python3
"""Kontrola prekladov: každý slovenský text na stránkach web/*.html (aj popisy fotiek
v galériách) musí mať preklad v web/preklady.js. Chýbajúce vypíše ako upozornenie
pre GitHub Actions. Spustenie: python3 nastroje/kontrola-prekladov.py"""
import sys, re, json, glob, os
from html.parser import HTMLParser
SKIP_TAGS={'script','style','svg'}
ATTRS=('alt','aria-label','title','placeholder')
VOID={'meta','img','br','hr','input','link','source','area','base','col','embed','param','track','wbr'}
def norm(s): return re.sub(r'\s+',' ',s).strip()
def worth(s):
    if not re.search(r'[A-Za-zÀ-žÁ-ž]',s): return False
    return True
class P(HTMLParser):
    def __init__(s,f):
        super().__init__(convert_charrefs=True); s.f=f; s.stack=[]; s.out=[]
    def skipping(s):
        return any(t in SKIP_TAGS or a for t,a in s.stack)
    def handle_starttag(s,t,a):
        d=dict(a)
        flag = ('data-t' in d) or ('data-db' in d) or ('data-cena' in d) or ('data-notr' in d)
        if t=='meta' and d.get('name')=='description' and d.get('content'): s.out.append(('meta',norm(d['content'])))
        if not s.skipping() and t not in SKIP_TAGS:
            for k in ATTRS:
                v=d.get(k)
                if v and worth(norm(v)): s.out.append(('attr:'+k,norm(v)))
        if t not in VOID: s.stack.append((t,flag))
    def handle_startendtag(s,t,a):
        s.handle_starttag(t,a)
        if t not in VOID and s.stack: s.stack.pop()
    def handle_endtag(s,t):
        for i in range(len(s.stack)-1,-1,-1):
            if s.stack[i][0]==t: del s.stack[i:]; break
    def handle_data(s,d):
        n=norm(d)
        if n and worth(n) and not s.skipping():
            s.out.append(('text' if not s.stack or s.stack[-1][0]!='title' else 'title',n))

# Vlastné mená, čísla a texty, ktoré sa neprekladajú
BEZ_PREKLADU = {'JAMY HOUSE','Jamy House','Jamy Resort','GABO','Gabko','Wellness','Jamy House Wellness',
  'WhatsApp','WiFi','m²','230 V','Andreja Pavču 476','027 32 Habovka','penzionjamy@gmail.com',
  'Andreja Pavču 476, 027 32 Habovka · +421 911 392 233'}

koren = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
js = open(os.path.join(koren, 'preklady.js'), encoding='utf-8').read()
kluce = set(json.loads('"' + k + '"') for k in re.findall(r'^\s*"((?:[^"\\]|\\.)*)":\s*\[', js, re.M))
chyba = {}
for f in sorted(glob.glob(os.path.join(koren, '*.html'))):
    html = open(f, encoding='utf-8').read()
    p = P(f); p.feed(html)
    texty = [t for _, t in p.out]
    m = re.search(r'var FOTKY = (\[.*?\]);', html, re.S)
    if m:
        texty += [x[1] for x in re.findall(r"""\[\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']""", m.group(1))]
    for t in texty:
        if t in kluce or t in BEZ_PREKLADU or re.fullmatch(r'[\d\s.,+()/–-]*(m²|€)?', t):
            continue
        chyba.setdefault(t, set()).add(os.path.basename(f))
for t, subory in sorted(chyba.items()):
    print('::warning file=web/%s::Chýba preklad (PL/EN) v preklady.js: %s' % (sorted(subory)[0], t))
print('Prekladov: %d, chýbajúcich: %d' % (len(kluce), len(chyba)))
