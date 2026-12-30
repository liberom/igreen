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

// Número do licenciado: (31) 7304-0623 — o WhatsApp resolve esse número SEM o nono dígito.
const E164 = '55' + '31' + '7304' + '0623';
const DISPLAY = '(31) 7304-0623';
const TEL = '+' + E164;

test('WhatsApp no formato E.164 usado pelo licenciado (sem o nono dígito)', () => {
  const numero = valor('CONTACT_WHATSAPP_E164');
  assert.equal(numero, E164);
  assert.match(numero, /^55\d{10}$/, 'precisa ser 55 + DDD + 8 dígitos');
  assert.equal(numero.length, 12);
});

test('telefone de exibição e link tel: batem com o WhatsApp', () => {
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

test('nenhuma página usa a variante com o nono dígito', () => {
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
  // 55 + 31 + 9 + 7304 + 0623 (13 dígitos) e o antigo com DDD 21
  const proibidos = ['55' + '31' + '9' + '7304' + '0623', '55' + '21' + '7304' + '0623'];
  const infratores = arquivos.filter((f) => {
    const texto = readFileSync(f, 'utf8');
    return proibidos.some((p) => texto.includes(p));
  });
  assert.deepEqual(infratores, []);
});
