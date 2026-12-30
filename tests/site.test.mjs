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

test('WhatsApp em E.164 com o nono dígito', () => {
  const numero = valor('CONTACT_WHATSAPP_E164');
  assert.equal(numero, '5531973040623');
  assert.match(numero, /^55\d{2}9\d{8}$/, 'precisa ser 55 + DDD + 9 + 8 dígitos');
});

test('telefone de exibição e link tel: batem com o WhatsApp', () => {
  assert.equal(valor('CONTACT_PHONE_DISPLAY'), '(31) 97304-0623');
  assert.equal(valor('CONTACT_PHONE_TEL'), '+5531973040623');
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

test('nenhuma página usa o número sem o nono dígito', () => {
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
  const infratores = arquivos.filter((f) => readFileSync(f, 'utf8').includes('553173040623'));
  assert.deepEqual(infratores, []);
});
