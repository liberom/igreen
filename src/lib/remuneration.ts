/**
 * Cálculo interno de remuneração (GP e cashback) — uso interno do licenciado.
 *
 * ATENÇÃO: este módulo NÃO deve ser importado por páginas públicas.
 * As taxas por categoria (A/B/C/D) e as hipóteses de cashback são material
 * interno de apoio e não representam oferta nem regra homologada.
 *
 * Fontes (capturas de 11/12/2026):
 * - "Conexão Green — Regras de Comissionamento" (GP A/B/C/D; cashback = 50% GP PRO)
 * - "Como calcular a comissão recorrente e bônus extra" (fórmula R = K × T × (1 − d))
 * - Resposta de atendimento de 28/12/2026 (hipótese: cashback = 50% GP Base quando não PRO)
 *
 * Divergência material NÃO resolvida: o manual descreve cashback = 50% do GP PRO
 * independentemente da qualificação; o atendimento afirma que varia pelo status
 * PRO/não PRO do licenciado. As duas hipóteses são exibidas separadas e condicionais.
 */

export type BonusCategory = 'A' | 'B' | 'C' | 'D';

export interface CategoryRates {
  /** GP Base (não PRO) sobre a base comissionável. */
  base: number;
  /** GP PRO (PRO Energia / PRO360 no mês anterior). */
  pro: number;
  /** Legenda interna. */
  label: string;
}

export const CATEGORY_RATES: Record<BonusCategory, CategoryRates> = {
  A: { base: 0.02, pro: 0.04, label: 'A — maior taxa GP' },
  B: { base: 0.01, pro: 0.02, label: 'B — intermediária' },
  C: { base: 0.005, pro: 0.01, label: 'C — reduzida' },
  D: { base: 0.002, pro: 0.004, label: 'D — menor' },
};

export const CATEGORY_ORDER: BonusCategory[] = ['A', 'B', 'C', 'D'];

export interface RemunerationInput {
  /** Base comissionável mensal coletiva em reais, após o desconto (P). */
  commissionableBase: number;
  category: BonusCategory;
  months?: number;
}

export interface RemunerationResult {
  base: number;
  gpDirectBase: number;
  gpDirectPro: number;
  /** GP recebida pelo licenciado quando há indicação de cliente (50% do GP). */
  gpLicensedBase: number;
  gpLicensedPro: number;
  /** Hipótese M (manual): 50% do GP PRO. */
  cashbackHypothesisM: number;
  /** Hipótese A (atendimento): 50% do GP Base, licenciado não PRO. */
  cashbackHypothesisANonPro: number;
  period: {
    gpDirectBase: number;
    gpDirectPro: number;
    gpLicensedBase: number;
    gpLicensedPro: number;
    cashbackHypothesisM: number;
    cashbackHypothesisANonPro: number;
  };
}

import { roundMoney, safeNumber, clamp } from './savings.ts';

/**
 * Base comissionável a partir de consumo contratado, tarifa de comissionamento
 * e desconto: R = K × T × (1 − d). A tarifa T é a de COMISSÃO (não a de
 * economia do consumidor). d é aplicado uma única vez.
 */
export function commissionableBaseFromKwh(K: number, T: number, discountPct: number): number {
  const kwh = safeNumber(K);
  const tariff = safeNumber(T);
  const d = clamp(safeNumber(discountPct), 0, 100) / 100;
  return kwh * tariff * (1 - d);
}

/** Calcula GP e hipóteses de cashback para uma base comissionável mensal (P). */
export function remunerationFromBase(input: RemunerationInput): RemunerationResult {
  const p = safeNumber(input.commissionableBase);
  const rates = CATEGORY_RATES[input.category] ?? CATEGORY_RATES.D;
  const t = Math.max(1, Math.floor(safeNumber(input.months) || 12));

  const gpDirectBase = p * rates.base;
  const gpDirectPro = p * rates.pro;
  const gpLicensedBase = gpDirectBase * 0.5;
  const gpLicensedPro = gpDirectPro * 0.5;
  const cashbackHypothesisM = gpDirectPro * 0.5;
  const cashbackHypothesisANonPro = gpDirectBase * 0.5;

  return {
    base: roundMoney(p),
    gpDirectBase: roundMoney(gpDirectBase),
    gpDirectPro: roundMoney(gpDirectPro),
    gpLicensedBase: roundMoney(gpLicensedBase),
    gpLicensedPro: roundMoney(gpLicensedPro),
    cashbackHypothesisM: roundMoney(cashbackHypothesisM),
    cashbackHypothesisANonPro: roundMoney(cashbackHypothesisANonPro),
    period: {
      gpDirectBase: roundMoney(gpDirectBase * t),
      gpDirectPro: roundMoney(gpDirectPro * t),
      gpLicensedBase: roundMoney(gpLicensedBase * t),
      gpLicensedPro: roundMoney(gpLicensedPro * t),
      cashbackHypothesisM: roundMoney(cashbackHypothesisM * t),
      cashbackHypothesisANonPro: roundMoney(cashbackHypothesisANonPro * t),
    },
  };
}
