import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  economyFromBase,
  collectiveEconomy,
  baseFromKwh,
  averageTariff,
  eligibleBaseFromTotal,
  parseNumberBR,
  roundMoney,
  safeNumber,
  formatBRL,
  clamp,
} from '../src/lib/savings.ts';

test('tabela de referência do briefing — simulado coletivo', () => {
  const cases = [
    { members: 1000, adherencePct: 10, eligibleBase: 400, discountPct: 20, adherents: 100, monthly: 8000, period: 96000 },
    { members: 1000, adherencePct: 10, eligibleBase: 400, discountPct: 10, adherents: 100, monthly: 4000, period: 48000 },
    { members: 101, adherencePct: 10, eligibleBase: 400, discountPct: 20, adherents: 10, monthly: 800, period: 9600 },
    { members: 1000, adherencePct: 0, eligibleBase: 400, discountPct: 20, adherents: 0, monthly: 0, period: 0 },
    { members: 1000, adherencePct: 100, eligibleBase: 0, discountPct: 20, adherents: 1000, monthly: 0, period: 0 },
  ];
  for (const c of cases) {
    const r = collectiveEconomy({ ...c, months: 12 });
    assert.equal(r.adherents, c.adherents);
    assert.equal(r.monthly, c.monthly);
    assert.equal(r.period, c.period);
  }
});

test('simulador individual — exemplos da seção 7.7', () => {
  assert.deepEqual(economyFromBase(300, 10), { monthly: 30, period: 360 });
  assert.deepEqual(economyFromBase(300, 20), { monthly: 60, period: 720 });
  assert.deepEqual(economyFromBase(150, 20), { monthly: 30, period: 360 });
  assert.deepEqual(economyFromBase(0, 20), { monthly: 0, period: 0 });
  assert.deepEqual(economyFromBase(150, 0), { monthly: 0, period: 0 });
});

test('modo assistido — F=400, e=75%, d=10% → B=300, E=30', () => {
  const base = eligibleBaseFromTotal(400, 75);
  assert.equal(base, 300);
  assert.deepEqual(economyFromBase(base, 10), { monthly: 30, period: 360 });
});

test('modo kWh — 300 kWh × R$0,95 × 20%', () => {
  const base = baseFromKwh(300, 0.95);
  assert.equal(roundMoney(base), 285);
  assert.deepEqual(economyFromBase(base, 20), { monthly: 57, period: 684 });
});

test('tarifa média a partir do total da conta', () => {
  assert.equal(roundMoney(averageTariff(380, 400)), 0.95);
  assert.equal(averageTariff(380, 0), null);
  assert.equal(averageTariff(0, 400), null);
});

test('coletivo com kWh usa a mesma função de economia', () => {
  const base = baseFromKwh(300, 0.95);
  const r = collectiveEconomy({ members: 1000, adherencePct: 10, eligibleBase: base, discountPct: 20, months: 12 });
  assert.equal(r.adherents, 100);
  assert.equal(r.monthly, 5700);
  assert.equal(r.period, 68400);
});

test('entradas inválidas nunca produzem NaN nem infinito', () => {
  const bad = [NaN, Infinity, -Infinity, -100, undefined, null, 'abc'];
  for (const b of bad) {
    const r = economyFromBase(b, 20);
    assert.ok(Number.isFinite(r.monthly) && r.monthly >= 0);
    assert.ok(Number.isFinite(r.period) && r.period >= 0);
    const c = collectiveEconomy({ members: b, adherencePct: b, eligibleBase: b, discountPct: b });
    assert.ok(Number.isFinite(c.monthly) && Number.isFinite(c.adherents) && c.adherents >= 0);
  }
  assert.equal(safeNumber(NaN), 0);
  assert.equal(clamp(NaN, 0, 100), 0);
});

test('percentual de desconto é limitado entre 0 e 100', () => {
  assert.deepEqual(economyFromBase(100, 250), { monthly: 100, period: 1200 });
  assert.deepEqual(economyFromBase(100, -5), { monthly: 0, period: 0 });
});

test('arredondamento para centavos', () => {
  assert.equal(roundMoney(0.1 + 0.2), 0.3);
  assert.equal(roundMoney(1234.567), 1234.57);
  assert.equal(economyFromBase(287.77, 10).monthly, 28.78);
});

test('parseNumberBR aceita formatos pt-BR e rejeita lixo', () => {
  assert.equal(parseNumberBR('1.234,56'), 1234.56);
  assert.equal(parseNumberBR('150'), 150);
  assert.equal(parseNumberBR('150,5'), 150.5);
  assert.equal(parseNumberBR('150.25'), 150.25);
  assert.equal(parseNumberBR('R$ 1.500,00'), 1500);
  assert.equal(parseNumberBR('50.000'), 50000);
  assert.equal(parseNumberBR('1.234.567'), 1234567);
  assert.equal(parseNumberBR('0,808070'), 0.80807);
  assert.equal(parseNumberBR(''), null);
  assert.equal(parseNumberBR('   '), null);
  assert.equal(parseNumberBR('abc'), null);
  assert.equal(parseNumberBR('12a'), null);
});

test('formatação em pt-BR', () => {
  assert.match(formatBRL(8000), /^R\$\s?8\.000,00$/);
});
