"""Dependency-free preflight: run from repository root with python _tests/check.py."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re
import sys
root=Path(__file__).resolve().parents[1]
docs=root
errors=[]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(convert_charrefs=True);self.path=path;self.ids=[];self.refs=[];self.meta={};self.scripts=0;self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if any(k.startswith('on') or k=='style' for k in a):errors.append(f'{self.path}: inline event/style')
        if tag=='script' and not a.get('src'):errors.append(f'{self.path}: inline script')
        if tag=='input' and not (a.get('type')=='checkbox' and a.get('id')=='theme' and 'name' not in a):errors.append(f'{self.path}: unexpected input')
        if tag in ('iframe','object','embed'):errors.append(f'{self.path}: forbidden {tag}')
        if tag=='meta':self.meta[a.get('name',a.get('http-equiv','')).lower()]=a.get('content','')
        for k in ('src','href'):
            if k in a:self.refs.append((tag,k,a[k],a))
        if tag=='img' and 'alt' not in a:errors.append(f'{self.path}: missing alt')
        if a.get('target')=='_blank' and not {'noopener','noreferrer'}.issubset(set(a.get('rel','').split())):errors.append(f'{self.path}: unsafe target')
for path in sorted(docs.glob('*.html')):
    page=Page(path)
    if len(set(page.ids))!=len(page.ids):errors.append(f'{path}: duplicate id')
    for k in ('content-security-policy','robots','referrer'):
        if k not in page.meta:errors.append(f'{path}: missing {k}')
    if "default-src 'none'" not in page.meta.get('content-security-policy',''):errors.append(f'{path}: weak CSP')
    if path.name == 'index.html':
        for bot in ('robots','googlebot'):
            if page.meta.get(bot) != 'index, follow':errors.append('Homepage search setting changed')
    elif 'noindex' not in page.meta.get('robots',''):errors.append(f'{path}: indexing enabled')
    if page.meta.get('referrer')!='no-referrer':errors.append(f'{path}: weak referrer policy')
    for tag,k,v,a in page.refs:
        u=urlsplit(v)
        if u.scheme in ('https','mailto'):
            if tag=='link' and a.get('rel')=='canonical' and v=='https://advmansiagarwal1004-cmyk.github.io/Mansi_Curriculum_Vitae/':continue
            if tag!='a':errors.append(f'{path}: external loaded asset {v}')
            continue
        if u.scheme or u.netloc:errors.append(f'{path}: disallowed URL {v}');continue
        if u.path.startswith('/'): # production 404 link
            if path.name!='404.html' or u.path!='/Mansi_Curriculum_Vitae/':errors.append(f'{path}: absolute URL {v}')
            continue
        if not u.path:
            if u.fragment and u.fragment not in page.ids:errors.append(f'{path}: unknown id {u.fragment}')
            continue
        target=(path.parent/unquote(u.path)).resolve()
        if not target.is_relative_to(docs) or not target.exists():errors.append(f'{path}: missing/unsafe file {v}')
        if target.suffix=='.pdf' and not target.read_bytes().startswith(b'%PDF'):errors.append(f'{target}: not PDF')
css=(docs/'assets/site.css').read_text()
for v in re.findall(r'url\(([^)]+)\)',css):
    v=v.strip(chr(34)+chr(39))
    if not (docs/'assets'/v).is_file():errors.append(f'CSS missing/nonlocal url {v}')
js='\n'.join(p.read_text() for p in (docs/'assets').glob('*.js'))
for banned in ('innerHTML','outerHTML','document.write','eval(','new Function','fetch(','XMLHttpRequest','sendBeacon'):
    if banned in js:errors.append(f'JS forbidden sink/network API: {banned}')
for p in [*docs.glob('*.html'),*(docs/'assets').rglob('*')]:
    if p.is_file() and p.suffix in ('.html','.js','.css'):
        s=p.read_text()
        if re.search(r'gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{25,}|AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----',s):errors.append(f'{p}: possible secret')
        if 'base64,' in s:errors.append(f'{p}: embedded payload')
if (docs/'index.html').stat().st_size>120_000:errors.append('HTML exceeds 120KB budget')
if sum(p.stat().st_size for p in [*docs.glob('*.html'),*(docs/'assets').rglob('*')] if p.is_file())>3_000_000:errors.append('Total published asset budget exceeded')
import hashlib
if hashlib.sha256((docs/'assets/Mansi_Agarwal_CV.pdf').read_bytes()).hexdigest()!='c9f32810a9f0bb0ac50bc03c41385afe448769a9f7e95a87ab4bdc6c3cc42c35':errors.append('Check original CV before updating its approved checksum')
assert (root/'_config.yml').is_file()
if errors:
    print('\n'.join(errors));sys.exit(1)
print('PASS: HTML IDs/links, asset references, strict policy, no inline executable code, PDF headers, secret patterns, and size budgets.')
