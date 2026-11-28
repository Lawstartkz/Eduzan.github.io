#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
PORTAL=ROOT/'portal'
PUBLIC=ROOT/'dist'/'portal'
class Refs(HTMLParser):
    def __init__(self): super().__init__(); self.values=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        for k in ('href','src','poster'):
            if a.get(k): self.values.append((k,a[k].strip()))
def local(v):
    v=v.split('#',1)[0].split('?',1)[0]
    if not v or v.startswith(('/', 'http://','https://','mailto:','tel:','data:','javascript:')): return None
    return v
def main():
    errors=[]; pages=sorted(PORTAL.rglob('*.html'))
    if not pages: errors.append('No HTML pages in portal/')
    for page in pages:
        p=Refs(); p.feed(page.read_text(encoding='utf-8',errors='replace'))
        for attr,value in p.values:
            ref=local(value)
            if ref and not (page.parent/ref).resolve().exists(): errors.append(f'{page.relative_to(ROOT)}: missing {attr}={value!r}')
    for f in (PORTAL/'index.html',PORTAL/'robots.txt',PORTAL/'data'/'qa.json'):
        if not f.is_file(): errors.append(f'missing required Portal file: {f.relative_to(ROOT)}')
    if PUBLIC.exists():
        for f in (PUBLIC/'index.html',PUBLIC/'robots.txt',PUBLIC/'data'/'qa.json'):
            if not f.is_file(): errors.append(f'missing artifact file: {f.relative_to(ROOT)}')
        for d in ('academy','docs','scripts','_archive','.github'):
            if (PUBLIC/d).exists(): errors.append(f'forbidden artifact directory: {d}/')
    if errors:
        print('PORTAL VALIDATION FAILED'); print('\n'.join('- '+x for x in errors)); return 1
    print(f'PORTAL VALIDATION PASSED: {len(pages)} HTML pages; all checked relative references resolve.'); return 0
if __name__=='__main__': sys.exit(main())
