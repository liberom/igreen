import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import {
  encodeWhatsAppText,
  whatsappUrl,
  whatsappMessages,
  links,
} from '../src/data/site.ts';

// Lê o fonte para conferir as constantes de contato (site.ts é importável no node
// porque `base` usa import.meta.env?.BASE_URL com fallback).
const siteTs = readFileSync('src/data/site.ts', 'utf8');

const valor = (nome) => {
  const m = siteTs.match(new RegExp(`export const ${nome} = '([^']*)'`));
  assert.ok(m, `constante ${nome} não encontrada em src/data/site.ts`);
  return m[1];
};

// Telefone do licenciado: (31) 97304-0623 (com o nono dígito).
// REGRA: exibição e links tel: usam o número com o 9; só o link wa.me usa sem o 9.
const E164_WA = '55' + '31' + '7304' + '0623';
const E164_COM9 = '55' + '31' + '9' + '7304' + '0623';
const DISPLAY = '(31) 9' + '7304-0623';
const TEL = '+' + E164_COM9;

test('link wa.me usa o número SEM o nono dígito (é o que o WhatsApp resolve)', () => {
  const numero = valor('CONTACT_WHATSAPP_E164');
  assert.equal(numero, E164_WA);
  assert.match(numero, /^55\d{10}$/, 'precisa ser 55 + DDD + 8 dígitos');
});

test('telefone exibido e link tel: usam o número COM o nono dígito', () => {
  assert.equal(valor('CONTACT_PHONE_DISPLAY'), DISPLAY);
  assert.equal(valor('CONTACT_PHONE_TEL'), TEL);
  assert.doesNotMatch(valor('CONTACT_PHONE_TEL'), /\*/, 'placeholders mascarados não podem voltar');
});

test('nenhum wa.me escrito à mão fora de src/data/site.ts', () => {
  const arquivos = [];
  const anda = (dir) => {
    for (const nome of readdirSync(dir)) {
      const caminho = join(dir, nome);
      if (statSync(caminho).isDirectory()) anda(caminho);
      else if (/\.(astro|ts|tsx|js|mjs)$/.test(nome)) arquivos.push(caminho);
    }
  };
  anda('src');
  const infratores = arquivos
    .filter((f) => !f.endsWith(join('src', 'data', 'site.ts')))
    .filter((f) => /wa\.me\//.test(readFileSync(f, 'utf8')));
  assert.deepEqual(infratores, []);
});

test('nenhuma página/link usa wa.me com o nono dígito (ou com DDD 21)', () => {
  const arquivos = [];
  const anda = (dir) => {
    for (const nome of readdirSync(dir)) {
      const caminho = join(dir, nome);
      if (statSync(caminho).isDirectory()) anda(caminho);
      else if (/\.(astro|ts|md|txt|xml|html|json)$/.test(nome)) arquivos.push(caminho);
    }
  };
  anda('src');
  anda('public');
  const proibidos = [`wa.me/${E164_COM9}`, `wa.me/55${'21'}7304${'0623'}`];
  const infratores = arquivos.filter((f) => {
    const texto = readFileSync(f, 'utf8');
    return proibidos.some((p) => texto.includes(p));
  });
  assert.deepEqual(infratores, []);
});

test('a exibição textual do número tem o nono dígito', () => {
  assert.match(valor('CONTACT_PHONE_DISPLAY'), /\(31\) 9\d{4}-\d{4}/);
});

test('encodeWhatsAppText: espaço vira %20 e pontuação comum fica literal', () => {
  const enc = encodeWhatsAppText('Olá, Vinícius! (teste) 100%');
  assert.equal(enc, 'Ol%C3%A1,%20Vin%C3%ADcius!%20(teste)%20100%25');
  assert.ok(!enc.includes('%2C'), 'vírgula não pode virar %2C');
  assert.ok(!enc.includes('%21'), 'exclamação não pode virar %21');
  assert.doesNotMatch(enc, / /, 'espaço cru não pode existir');
  assert.ok(enc.includes('%20'), 'espaço deve ser %20');
  assert.equal(decodeURIComponent(enc), 'Olá, Vinícius! (teste) 100%');
});

test('encodeWhatsAppText: & # ? = + quebrariam a query e continuam escapados', () => {
  const enc = encodeWhatsAppText('a&b #c ?d =e +f');
  assert.equal(enc, 'a%26b%20%23c%20%3Fd%20%3De%20%2Bf');
  assert.equal(decodeURIComponent(enc), 'a&b #c ?d =e +f');
});

test('todos os links de WhatsApp codificam o texto corretamente', () => {
  for (const [chave, msg] of Object.entries(whatsappMessages)) {
    const url = whatsappUrl(msg);
    assert.ok(url.startsWith('https://wa.me/553173040623?text='), chave);
    const query = url.slice(url.indexOf('?text=') + '?text='.length);
    assert.ok(!query.includes(' '), `${chave}: espaço cru`);
    assert.ok(!query.includes('+'), `${chave}: espaço virou "+" em vez de %20`);
    assert.ok(!query.includes('%2C'), `${chave}: vírgula codificada como %2C`);
    assert.ok(!query.includes('%21'), `${chave}: exclamação codificada como %21`);
    assert.ok(!query.includes('%28') && !query.includes('%29'), `${chave}: parêntese codificado`);
    if (msg.includes(',')) assert.ok(query.includes(','), `${chave}: vírgula literal sumiu`);
    assert.equal(decodeURIComponent(query), msg, `${chave}: texto decodificado difere`);
  }
});

test('todos os links wa.me de `links` vêm do encoder (nada escrito à mão)', () => {
  for (const [chave, url] of Object.entries(links)) {
    if (!url.includes('wa.me/')) continue;
    assert.ok(!url.includes(' '), chave);
    assert.match(url, /^https:\/\/wa\.me\/553173040623(\?text=.+)?$/, chave);
    if (url.includes('?text=')) {
      const query = url.slice(url.indexOf('?text=') + 7);
      assert.ok(!query.includes('+'), chave);
      assert.ok(!query.includes('%2C'), chave);
      assert.ok(decodeURIComponent(query).length > 0, chave);
    }
  }
});
