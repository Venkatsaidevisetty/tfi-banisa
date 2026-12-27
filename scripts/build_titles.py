#!/usr/bin/env python3
"""Rebuild src/titles.js from Wikidata. Run it after src/movies.js changes.

    python3 scripts/build_titles.py

It holds the Telugu-script titles of the films in src/movies.js, and the names of other Telugu
films, so that the game can say "we do not have two cards for that film" instead of "unknown".
"""
import csv, io, os, re, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUERY = '''SELECT ?page ?te WHERE {
  ?film wdt:P364 wd:Q8097; wdt:P577 ?d. FILTER(YEAR(?d) >= 2000)
  ?a schema:about ?film; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?page.
  OPTIONAL { ?film rdfs:label ?te. FILTER(LANG(?te) = "te") } }'''
request = urllib.request.Request('https://query.wikidata.org/sparql', urllib.parse.urlencode({'query': QUERY}).encode(),
                                 {'User-Agent': 'MovieTitleBuilder/1.0', 'Accept': 'text/csv'})
with urllib.request.urlopen(request, timeout=90) as r:
    found = list(csv.DictReader(io.TextIOWrapper(r, 'utf-8')))

plain = lambda t: re.sub(r'\s*\([^()]*\)$', '', t).strip()
source = open(os.path.join(ROOT, 'src/movies.js')).read()
rows = [l.split('|') for l in re.search(r'`\n(.*?)\n`', source, re.S)[1].split('\n')]
ours = {r[2].replace('_', ' ') for r in rows}
telugu, others = {}, set()
for f in found:
    te = plain(f['te'])
    if f['page'] in ours:
        if re.search('[\u0c00-\u0c7f]', te):
            telugu[f['page'].replace(' ', '_')] = te
    else:
        others.add(plain(f['page']))
lines = [f'{p}|{t}' for p, t in sorted(telugu.items())]
others = sorted(others)
assert not any(c in s for s in lines + others for c in '`\\')
with open(os.path.join(ROOT, 'src/titles.js'), 'w') as f:
    f.write('// Built by scripts/build_titles.py from Wikidata.\n'
            '// Telugu-script titles: English Wikipedia page | title\n'
            'const telugu = `\n' + '\n'.join(lines) + '\n`;\n'
            '// Telugu films that have fewer than two of our cards.\n'
            'const others = `\n' + '\n'.join(others) + '\n`;\n'
            "export const TELUGU = Object.fromEntries(telugu.trim().split('\\n').map((line) => line.split('|')));\n"
            "export const OTHER_FILMS = others.trim().split('\\n');\n")
print(f'{len(telugu)} of {len(rows)} films have a Telugu title; {len(others)} other films')
