#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET
import sys

ROOT = Path(__file__).resolve().parents[1]
PORTAL = ROOT / 'portal'
PUBLIC = ROOT / 'dist' / 'portal'
BASE_URL = 'https://lawstartkz.github.io/Eduzan.github.io/'


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = []
        self.lang_links = []
        self.in_main_menu = False
        self.menu_depth = 0
        self.has_full_menu = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ('href', 'src', 'poster'):
            if a.get(k):
                self.values.append((k, a[k].strip()))
        if tag == 'a' and a.get('hreflang') and a.get('href'):
            self.lang_links.append((a['hreflang'].strip(), a['href'].strip()))
        if tag == 'nav' and a.get('id') == 'main-menu':
            self.in_main_menu = True
            self.menu_depth = 1
        elif self.in_main_menu:
            if tag == 'nav':
                self.menu_depth += 1
            if 'mm-panel' in a.get('class', ''):
                self.has_full_menu = True

    def handle_endtag(self, tag):
        if self.in_main_menu and tag == 'nav':
            self.menu_depth -= 1
            if self.menu_depth <= 0:
                self.in_main_menu = False


def local(v):
    v = v.split('#', 1)[0].split('?', 1)[0]
    if not v or v.startswith(('/', 'http://', 'https://', 'mailto:', 'tel:', 'data:', 'javascript:')):
        return None
    return v


def check_sitemap(pages, errors):
    sm_file = PORTAL / 'sitemap.xml'
    if not sm_file.is_file():
        errors.append('missing portal/sitemap.xml')
        return
    try:
        tree = ET.parse(sm_file)
        ns = {'sm': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        locs = {el.text.strip() for el in tree.findall('.//sm:loc', ns) if el.text}
    except ET.ParseError as exc:
        errors.append(f'invalid sitemap.xml: {exc}')
        return

    for page in pages:
        rel = page.relative_to(PORTAL).as_posix()
        expected_url = BASE_URL if rel == 'index.html' else BASE_URL + rel
        if expected_url not in locs:
            errors.append(f'sitemap.xml missing URL for {rel}: {expected_url}')


def main():
    errors = []
    warnings = []
    pages = sorted(PORTAL.rglob('*.html'))
    if not pages:
        errors.append('No HTML pages in portal/')

    for page in pages:
        rel_page = page.relative_to(ROOT)
        p = Refs()
        p.feed(page.read_text(encoding='utf-8', errors='replace'))

        for attr, value in p.values:
            ref = local(value)
            if ref and not (page.parent / ref).resolve().exists():
                errors.append(f'{rel_page}: missing {attr}={value!r}')

        # Проверка двуязычных ссылок в переключателе языка
        hreflangs = {hl for hl, _ in p.lang_links}
        if hreflangs and not ({'ru-KZ', 'kk-KZ'} <= hreflangs):
            warnings.append(f'{rel_page}: incomplete hreflang pair in language switcher ({sorted(hreflangs)})')

        # Проверка единого мегаменю
        if not p.has_full_menu:
            warnings.append(f'{rel_page}: simplified navigation menu detected (missing .mm-panel dropdowns)')

    for f in (PORTAL / 'index.html', PORTAL / 'robots.txt', PORTAL / 'sitemap.xml', PORTAL / 'data' / 'qa.json'):
        if not f.is_file():
            errors.append(f'missing required Portal file: {f.relative_to(ROOT)}')

    if (PORTAL / 'sitemap.xml').is_file():
        check_sitemap(pages, errors)

    if PUBLIC.exists():
        for f in (PUBLIC / 'index.html', PUBLIC / 'robots.txt', PUBLIC / 'sitemap.xml', PUBLIC / 'data' / 'qa.json'):
            if not f.is_file():
                errors.append(f'missing artifact file: {f.relative_to(ROOT)}')
        for d in ('academy', 'docs', 'scripts', '_archive', '.github'):
            if (PUBLIC / d).exists():
                errors.append(f'forbidden artifact directory: {d}/')

    if warnings:
        print('PORTAL VALIDATION WARNINGS:')
        print('\n'.join('! ' + w for w in warnings))

    if errors:
        print('PORTAL VALIDATION FAILED:')
        print('\n'.join('- ' + x for x in errors))
        return 1

    print(f'PORTAL VALIDATION PASSED: {len(pages)} HTML pages; all references and sitemap entries verified.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
