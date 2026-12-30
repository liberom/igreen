import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidRegistrationUrl,
  partnerProblems,
  getPublishablePartners,
} from '../src/data/partners.ts';

const base = {
  slug: 'entidade-teste',
  status: 'approved',
  displayName: 'Entidade Teste',
  audienceLabel: 'associados',
  collaborationMode: 'promotion',
  referralAttributionVerified: true,
  contactEnabled: true,
  hasAuthorizedBrandUse: true,
  indexable: false,
};

test('URL oficial válida', () => {
  assert.equal(isValidRegistrationUrl('https://green.igreenenergy.com.br/autoconexao/?id=1&desc=min'), true);
});

test('URL inválida: http, host parecido, javascript:, protocol-relative', () => {
  assert.equal(isValidRegistrationUrl('http://green.igreenenergy.com.br/x'), false);
  assert.equal(isValidRegistrationUrl('https://green.igreenenergy.com.br.evil.com/x'), false);
  assert.equal(isValidRegistrationUrl('https://evil.com/?u=green.igreenenergy.com.br'), false);
  assert.equal(isValidRegistrationUrl('javascript:alert(1)'), false);
  assert.equal(isValidRegistrationUrl('//green.igreenenergy.com.br/x'), false);
  assert.equal(isValidRegistrationUrl('https://user:pass@green.igreenenergy.com.br/x'), false);
});

test('rascunho nunca é publicado', () => {
  assert.deepEqual(getPublishablePartners([{ ...base, status: 'draft' }]), []);
});

test('aprovado sem autorização de marca não é publicado', () => {
  assert.throws(() => getPublishablePartners([{ ...base, hasAuthorizedBrandUse: false }]));
});

test('link presente sem atribuição verificada bloqueia a publicação', () => {
  const entry = {
    ...base,
    registrationUrl: 'https://green.igreenenergy.com.br/autoconexao/?id=1',
    referralAttributionVerified: false,
  };
  assert.ok(partnerProblems(entry).some((p) => p.includes('referralAttributionVerified')));
  assert.throws(() => getPublishablePartners([entry]));
});

test('link fora do host permitido bloqueia a publicação', () => {
  const entry = { ...base, registrationUrl: 'https://evil.com/x' };
  assert.throws(() => getPublishablePartners([entry]));
});

test('slug duplicado bloqueia a publicação', () => {
  assert.throws(() => getPublishablePartners([base, base]));
});

test('slug inválido bloqueia a publicação', () => {
  assert.throws(() => getPublishablePartners([{ ...base, slug: 'Nome Com Espaço' }]));
});

test('aprovado e válido é publicado', () => {
  const list = getPublishablePartners([base]);
  assert.equal(list.length, 1);
  assert.equal(list[0].slug, 'entidade-teste');
});
