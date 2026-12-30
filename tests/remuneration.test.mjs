import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  remunerationFromBase,
  commissionableBaseFromKwh,
  CATEGORY_RATES,
} from '../src/lib/remuneration.ts';

// Tabela da seção 7.6 do briefing (P = R$ 50.000, matemática apenas — não é oferta)
test('tabela interna de referência — P = R$ 50.000', () => {
  const expected = {
    A: { gpBase: 1000, gpPro: 2000, licBase: 500, licPro: 1000, cbM: 1000, cbA: 500 },
    B: { gpBase: 500, gpPro: 1000, licBase: 250, licPro: 500, cbM: 500, cbA: 250 },
    C: { gpBase: 250, gpPro: 500, licBase: 125, licPro: 250, cbM: 250, cbA: 125 },
    D: { gpBase: 100, gpPro: 200, licBase: 50, licPro: 100, cbM: 100, cbA: 50 },
  };
  for (const [category, e] of Object.entries(expected)) {
    const r = remunerationFromBase({ commissionableBase: 50000, category, months: 12 });
    assert.equal(r.gpDirectBase, e.gpBase, `${category} GP base`);
    assert.equal(r.gpDirectPro, e.gpPro, `${category} GP pro`);
    assert.equal(r.gpLicensedBase, e.licBase, `${category} lic base`);
    assert.equal(r.gpLicensedPro, e.licPro, `${category} lic pro`);
    assert.equal(r.cashbackHypothesisM, e.cbM, `${category} cashback M`);
    assert.equal(r.cashbackHypothesisANonPro, e.cbA, `${category} cashback A`);
  }
});

test('taxas por categoria', () => {
  assert.deepEqual(CATEGORY_RATES.A, { base: 0.02, pro: 0.04, label: 'A — maior taxa GP' });
  assert.equal(CATEGORY_RATES.D.base, 0.002);
});

test('P = 0 produz zero; entradas inválidas não geram NaN', () => {
  const zero = remunerationFromBase({ commissionableBase: 0, category: 'A' });
  assert.equal(zero.gpDirectBase, 0);
  assert.equal(zero.period.gpDirectPro, 0);
  const bad = remunerationFromBase({ commissionableBase: NaN, category: 'B' });
  assert.ok(Number.isFinite(bad.gpDirectBase));
});

test('PRO e não PRO não são somados — são alternativas', () => {
  const r = remunerationFromBase({ commissionableBase: 1000, category: 'A', months: 1 });
  assert.equal(r.gpDirectBase, 20);
  assert.equal(r.gpDirectPro, 40);
  assert.equal(r.gpLicensedBase, 10);
  assert.equal(r.gpLicensedPro, 20);
});

test('caso do manual: K=1000, T=0,808070, d=10% → R=727,263 e GP PRO B ≈ 14,55', () => {
  const base = commissionableBaseFromKwh(1000, 0.80807, 10);
  assert.equal(Math.round(base * 1000) / 1000, 727.263);
  const r = remunerationFromBase({ commissionableBase: base, category: 'B', months: 1 });
  assert.equal(r.gpDirectPro, 14.55); // exemplo da Academy cita 14,54 — critério de arredondamento a confirmar
  assert.equal(r.gpDirectBase, 7.27);
});

test('o desconto não é aplicado duas vezes na base comissionável', () => {
  const base = commissionableBaseFromKwh(1000, 0.8, 10);
  // 1000 × 0,8 × 0,9 = 720; não 1000 × 0,8 × 0,9 × 0,9
  assert.equal(base, 720);
  const r = remunerationFromBase({ commissionableBase: base, category: 'A', months: 1 });
  assert.equal(r.gpDirectBase, 14.4);
});

test('fórmula R: T ausente ou zero → base zero', () => {
  assert.equal(commissionableBaseFromKwh(1000, 0, 10), 0);
  assert.equal(commissionableBaseFromKwh(0, 0.8, 10), 0);
});

test('valores do período são mensal × meses', () => {
  const r = remunerationFromBase({ commissionableBase: 50000, category: 'A', months: 12 });
  assert.equal(r.period.gpDirectPro, 24000);
  assert.equal(r.period.cashbackHypothesisM, 12000);
});
