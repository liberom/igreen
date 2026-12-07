import re, sys, html
from html.parser import HTMLParser
from pathlib import Path

class Extractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_main = 0
        self.skip = 0
        self.parts = []
        self.heading = None
        self.list_item = None
        self.list_stack = []
        self.link_href = None
        self.link_text = []
        self.strong = 0
        self.em = 0
        self.buf = []
        self.in_p = False
        self.in_li = False
        self.in_h = False
        self.h_level = 0

    def out(self, s):
        if s:
            self.parts.append(s)

    def flush_para(self):
        text = re.sub(r'\s+', ' ', ''.join(self.buf)).strip()
        if text:
            if self.heading:
                self.out(f'\n{"#" * self.h_level} {text}\n')
                self.heading = None
            elif self.list_item is not None:
                self.out(f'- {text}\n')
            else:
                self.out(f'\n{text}\n')
        self.buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'main':
            self.in_main += 1
            return
        if self.in_main == 0:
            return
        if tag in ('script','style','svg','iframe','noscript','template'):
            self.skip += 1
            return
        if self.skip:
            return
        if tag in ('h1','h2','h3','h4','h5','h6'):
            self.flush_para()
            self.heading = ''
            self.h_level = int(tag[1])
            self.in_h = True
        elif tag == 'p':
            self.flush_para()
            self.in_p = True
            self.buf = []
        elif tag == 'li':
            self.flush_para()
            self.in_li = True
            self.buf = []
        elif tag == 'br':
            self.buf.append('\n')
        elif tag == 'a':
            self.link_href = a.get('href','')
            self.link_text = []
        elif tag in ('strong','b'):
            self.strong += 1
        elif tag in ('em','i'):
            self.em += 1
        elif tag == 'img':
            alt = a.get('alt','')
            if alt:
                self.buf.append(f'[imagem: {alt}]')
        elif tag in ('div','section','article','header','footer','table','tr'):
            self.flush_para()
        elif tag == 'ul':
            self.list_stack.append('ul')
        elif tag == 'ol':
            self.list_stack.append('ol')
        elif tag == 'tr':
            self.buf = []
        elif tag in ('td','th'):
            self.buf.append(' | ')

    def handle_endtag(self, tag):
        if tag == 'main':
            self.in_main -= 1
            return
        if self.in_main == 0:
            return
        if tag in ('script','style','svg','iframe','noscript','template'):
            self.skip = max(0, self.skip - 1)
            return
        if self.skip:
            return
        if tag in ('h1','h2','h3','h4','h5','h6'):
            self.flush_para()
            self.in_h = False
        elif tag == 'p':
            self.flush_para()
            self.in_p = False
        elif tag == 'li':
            self.flush_para()
            self.in_li = False
        elif tag == 'a':
            text = re.sub(r'\s+', ' ', ''.join(self.link_text)).strip()
            if text and self.link_href:
                self.buf.append(f'[{text}]({self.link_href})')
            self.link_href = None
            self.link_text = []
        elif tag in ('strong','b'):
            self.strong = max(0, self.strong - 1)
        elif tag in ('em','i'):
            self.em = max(0, self.em - 1)
        elif tag in ('ul','ol','div','section','article','header','footer','table','tr'):
            self.flush_para()
            if tag in ('ul','ol'):
                self.list_stack.pop()
            self.list_stack.pop()
            self.out('\n')

    def handle_data(self, data):
        if self.skip:
            return
        if self.link_href is not None:
            self.link_text.append(data)
        if self.in_h or self.in_p or self.in_li:
            self.buf.append(data)
        else:
            self.buf.append(data)

def extract(html_text):
    p = Extractor()
    p.feed(html_text)
    text = ''.join(p.parts)
    text = re.sub(r'\n[ \t]*\n[ \t]*\n+', '\n\n', text)
    text = re.sub(r'[ \t]+\n', '\n', text)
    return text.strip()

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    html_text = Path(src).read_text(encoding='utf-8')
    text = extract(html_text)
    Path(dst).write_text(text, encoding='utf-8')
    print(dst, len(text), 'chars')
