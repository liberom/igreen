import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// src/data/site.ts usa import.meta.env.BASE_URL, que não existe no node puro;
// por isso as invariantes de contato são conferidas lendo o arquivo-fonte.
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
