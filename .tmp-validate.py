from pathlib import Path
import re
import sys
from urllib.parse import unquote

root = Path('dist')
checks = []
errors = []

def check(name, condition, detail=''):
    checks.append((name, bool(condition), detail))
    if not condition:
        errors.append(f'{name}: {detail}')

def read(rel):
    p = root / rel
    return p.read_text(encoding='utf-8') if p.exists() else ''

def has(rel, needle, count=None):
    text = read(rel)
    if not text:
        return False
    if count is None:
        return needle in text
    return text.count(needle) == count

# Home
home = 'index.html'
check('home has consent banner', has(home, 'data-consent-banner'))
check('home has cookie settings button', has(home, 'data-cookie-settings'))
check('home footer privacy link', has(home, 'href="/politica-de-privacidade"'))
check('home no external Meta script', not re.search(r'<script[^>]+src=["\'][^"\']*connect\.facebook\.net', read(home), re.I))
check('home no old WhatsApp', not has(home, '553192012846'))
check('home has new WhatsApp', has(home, '552173040623'))
check('home no no-collection claim', not has(home, 'não realiza coleta de dados de clientes'))

# Privacy draft
priv = 'politica-de-privacidade/index.html'
check('privacy noindex', has(priv, 'name="robots" content="noindex, follow"'))
check('privacy draft banner', has(priv, 'Rascunho interno — não publicar'))
check('privacy pending list', has(priv, 'Pendências de publicação'))
check('privacy no JSON-LD', not has(priv, 'application/ld+json'))
check('privacy no Meta Pixel', not has(priv, 'connect.facebook.net'))
check('privacy no old WhatsApp', not has(priv, '553192012846'))
check('privacy has new WhatsApp', has(priv, '552173040623'))
check('privacy no no-collection claim', not has(priv, 'não realiza coleta de dados de clientes'))

# Thank-you /obrigado/
obrig = 'obrigado/index.html'
check('obrigado noindex', has(obrig, 'name="robots" content="noindex, follow"'))
check('obrigado minimal header', has(obrig, 'thank-you-header'))
check('obrigado minimal footer', has(obrig, 'thank-you-footer'))
check('obrigado no consent banner', not has(obrig, 'consent-banner'))
check('obrigado no cookie settings', not has(obrig, 'data-cookie-settings'))
check('obrigado no Meta Pixel', not has(obrig, 'connect.facebook.net'))
check('obrigado no JSON-LD', not has(obrig, 'application/ld+json'))
check('obrigado no old WhatsApp', not has(obrig, '553192012846'))
check('obrigado has new WhatsApp', has(obrig, '552173040623'))
check('obrigado exact h1', has(obrig, 'Obrigado pelo seu interesse!'))
obrig_html = read(obrig)
wa_match = re.search(r'href="(https://wa\.me/552173040623\?text=[^"]+)"', obrig_html)
check('obrigado WhatsApp message', bool(wa_match) and 'Preenchi o formulário sobre energia por assinatura' in unquote(wa_match.group(1)))
check('obrigado secondary energy link', has(obrig, 'href="/energia-por-assinatura/"'))
check('obrigado no no-collection claim', not has(obrig, 'não realiza coleta de dados de clientes'))

# Thank-you /obrigado-pelo-interesse/
interesse = 'obrigado-pelo-interesse/index.html'
check('interesse noindex', has(interesse, 'name="robots" content="noindex, follow"'))
check('interesse minimal header', has(interesse, 'thank-you-header'))
check('interesse minimal footer', has(interesse, 'thank-you-footer'))
check('interesse no consent banner', not has(interesse, 'consent-banner'))
check('interesse no cookie settings', not has(interesse, 'data-cookie-settings'))
check('interesse no Meta Pixel', not has(interesse, 'connect.facebook.net'))
check('interesse no JSON-LD', not has(interesse, 'application/ld+json'))
check('interesse no old WhatsApp', not has(interesse, '553192012846'))
check('interesse no WhatsApp link', not has(interesse, 'wa.me/'))
check('interesse exact h1', has(interesse, 'Obrigado pelo seu interesse!'))
check('interesse primary energy link', has(interesse, 'href="/energia-por-assinatura/"'))
check('interesse secondary FAQ link', has(interesse, 'href="/faq/"'))
check('interesse no no-collection claim', not has(interesse, 'não realiza coleta de dados de clientes'))

# Sitemap
sitemap = read('sitemap.xml')
urls = re.findall(r'<loc>([^<]+)</loc>', sitemap)
check('sitemap 8 URLs', len(urls) == 8, f'got {len(urls)}')
check('sitemap excludes privacy', not any('politica-de-privacidade' in u for u in urls))
check('sitemap excludes obrigado', not any('obrigado' in u for u in urls))
check('sitemap has home', 'https://economizenaconta.com.br/' in urls)

# llms
llms = read('llms.txt')
check('llms excludes privacy draft', 'https://economizenaconta.com.br/politica-de-privacidade/' not in llms)
check('llms excludes obrigado', 'obrigado' not in llms)

# humans
humans = read('humans.txt')
check('humans new WhatsApp', '552173040623' in humans)
check('humans no old WhatsApp', '553192012846' not in humans)

# Footer claim absent sitewide (excluding draft page and thank-you footers)
for rel in ['index.html', 'energia-por-assinatura/index.html', 'faq/index.html']:
    check(f'no no-collection claim: {rel}', not has(rel, 'não realiza coleta de dados de clientes'))

print(f'Checks: {len(checks)}')
print(f'Passed: {sum(1 for _, ok, _ in checks if ok)}')
print(f'Failed: {len(errors)}')
for name, ok, detail in checks:
    if not ok:
        print(f'FAIL {name} {detail}')
if errors:
    sys.exit(1)