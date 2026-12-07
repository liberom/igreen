import re, sys, html
from pathlib import Path

def textify(path, out):
    h = Path(path).read_text(encoding='utf-8')
    h = re.sub(r'<(script|style|noscript|svg|iframe)[^>]*>.*?</\1>', ' ', h, flags=re.S|re.I)
    m = re.search(r'<main[^>]*>(.*)</main>', h, re.S|re.I)
    if m:
        h = m.group(1)
    h = re.sub(r'<br\s*/?>', '\n', h, flags=re.I)
    h = re.sub(r'</(p|div|section|article|li|h[1-6]|tr|ul|ol|table)>', '\n', h, flags=re.I)
    h = re.sub(r'<li[^>]*>', '- ', h, flags=re.I)
    h = re.sub(r'<(h[1-6])[^>]*>', lambda m: '\n' + '#'*int(m.group(1)[1]) + ' ', h, flags=re.I)
    h = re.sub(r'</(h[1-6])>', '\n', h, flags=re.I)
    h = re.sub(r'<a[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>', lambda m: f'[{re.sub(r"<[^>]+>", "", m.group(2)).strip()}]({m.group(1)})', h, flags=re.S|re.I)
    h = re.sub(r'<[^>]+>', ' ', h)
    h = html.unescape(h)
    h = re.sub(r'[ \t]+', ' ', h)
    h = re.sub(r'\n\s*\n+', '\n\n', h)
    h = re.sub(r' *\n', '\n', h)
    Path(out).write_text(h.strip(), encoding='utf-8')
    print(out, len(h), 'chars')

if __name__ == '__main__':
    textify(sys.argv[1], sys.argv[2])
