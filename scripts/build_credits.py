#!/usr/bin/env python3
"""Rebuild src/credits.js from Wikipedia. Run it after src/movies.js changes.

    python3 scripts/build_credits.py

It holds who directed each film in src/movies.js and who made its music, for the hints. Both come
from the summary box of the film's page. A film that is missing here simply gets another kind of hint.
"""
import json, os, re, time, urllib.error, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source = open(os.path.join(ROOT, 'src/movies.js')).read()
rows = [l.split('|') for l in re.search(r'`\n(.*?)\n`', source, re.S)[1].split('\n')]
pages = sorted({r[2].replace('_', ' ') for r in rows if not r[2].startswith('List of')})

def ask(titles):
    params = {'action': 'query', 'prop': 'revisions', 'rvprop': 'content', 'rvslots': 'main', 'rvsection': 0,
              'redirects': 1, 'titles': '|'.join(titles), 'format': 'json', 'formatversion': 2}
    request = urllib.request.Request('https://en.wikipedia.org/w/api.php', urllib.parse.urlencode(params).encode(),
                                     {'User-Agent': 'MovieTitleBuilder/1.0'})
    for wait in (5, 20, 0):
        try:
            with urllib.request.urlopen(request, timeout=60) as r:
                return json.load(r)['query']
        except urllib.error.HTTPError as e:
            if e.code != 429 or not wait:
                raise
            time.sleep(wait)

def names(text, field):
    """The people in one line of the summary box, or none when it is not a plain list of names."""
    text = re.sub(r'<!--.*?-->|<ref[^>/]*/>|<ref.*?</ref>', '', text, flags=re.S)
    found = re.search(r'^\s*\|\s*' + field + r'\s*=(.*?)(?=^\s*\|\s*\w+\s*=|^\s*\}\})', text, re.S | re.M)
    if not found:
        return []
    value = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', found[1])
    if re.search(r'score|songs?\b|background|\bBGM\b', value, re.I):  # several people with different jobs
        return []
    value = re.sub(r'\{\{\s*(?:ubl|unbulleted list|plainlist|plain list|hlist|flatlist|nowrap|small)\s*\|?', '\n', value, flags=re.I)
    if '{{' in value.replace('{{!}}', ''):
        return []
    value = re.sub(r"\}\}|'''?|&nbsp;|\([^()]*\)|</?(?:small|span|div)[^>]*>", ' ', value)
    people = [re.sub(r'\s+', ' ', p).strip(' *,') for p in re.split(r'\n|<br\s*/?>|\||\*|, | & | and ', value)]
    people = list(dict.fromkeys(p for p in people if p))
    # Three or more are an anthology or a mix, and too long for a hint.
    good = all(re.fullmatch(r"[A-Z][\w.'’\- –]{1,34}", p) for p in people)
    return people if len(people) < 3 and good else []

lines = []
for i in range(0, len(pages), 50):
    if i:
        time.sleep(1)
    data = ask(pages[i:i + 50])
    asked = {r['to']: r['from'] for r in data.get('redirects', [])}
    for page in data['pages']:
        if 'revisions' not in page:
            continue
        text = page['revisions'][0]['slots']['main']['content']
        named = [' & '.join(names(text, field)) for field in ('director', 'music')]
        title = page['title'] if page['title'] in pages else asked.get(page['title'], page['title'])
        if any(named):
            lines.append('|'.join([title.replace(' ', '_'), *named]))
lines.sort()
assert not any(c in l for l in lines for c in '`\\')
with open(os.path.join(ROOT, 'src/credits.js'), 'w') as f:
    f.write('// Built by scripts/build_credits.py from Wikipedia: page | director | music\n'
            'const text = `\n' + '\n'.join(lines) + '\n`;\n'
            "export const CREDITS = Object.fromEntries(text.trim().split('\\n').map((line) => {\n"
            "  const [wiki, director, music] = line.split('|');\n"
            '  return [wiki, { director, music }];\n}));\n')
print(f'{len(lines)} of {len(rows)} films have credits; '
      f'{sum(bool(l.split("|")[1]) for l in lines)} directors, {sum(bool(l.split("|")[2]) for l in lines)} composers')
