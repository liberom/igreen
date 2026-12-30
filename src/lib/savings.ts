/**
 * Cálculo de economia — funções puras compartilhadas entre o simulador
 * individual (home) e o simulador coletivo (parcerias institucionais).
 *
 * Princípio: estimativa simples e didática. A economia incide sobre uma
 * base elegível hipotética (nunca sobre o valor total da fatura por padrão)
 * e usa um desconto hipotético informado pelo usuário. Nada aqui representa
 * oferta, elegibilidade ou garantia.
 */

/** Opções de desconto hipotético exibidas na interface (percentuais). */
export const SIM_DISCOUNTS = [8, 10, 15, 20, 24, 28] as const;
export const DEFAULT_DISCOUNT = 20;
export const DEFAULT_ELIGIBLE_BASE = 150;
export const DEFAULT_KWH = 300;
export const DEFAULT_TARIFF = 0.95;
export const DEFAULT_MONTHS = 12;

export interface EconomyResult {
  /** Economia média mensal (R$). */
  monthly: number;
  /** Economia projetada no período (R$). */
  period: number;
}

export interface CollectiveResult extends EconomyResult {
  /** Unidades aderentes estimadas (inteiro, arredondado para baixo). */
  adherents: number;
  /** Economia média mensal por unidade (R$). */
  monthlyPerUnit: number;
  /** Base elegível mensal coletiva (R$). */
  base: number;
}

/** Converte qualquer entrada em número finito não negativo (inválido → 0). */
export function safeNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Limita um número ao intervalo [min, max] (inválido → min). */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Arredonda para centavos (evita inflar o cenário). */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Converte texto digitado em pt-BR para número.
 * Aceita "1.234,56", "1234,56", "1234.56", "50.000", "R$ 1.234,56".
 * Ponto seguido de exatamente 3 dígitos, sem vírgula, é lido como separador de milhar
 * (convenção pt-BR). Retorna null para vazio ou inválido.
 */
export function parseNumberBR(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  let text = raw.trim().replace(/\s|\u00a0/g, '').replace(/^R\$/i, '');
  if (!text) return null;
  if (text.includes(',')) {
    // vírgula é o separador decimal: remove pontos de milhar
    text = text.replace(/\./g, '').replace(',', '.');
  } else if ((text.match(/\./g) ?? []).length > 1) {
    // vários pontos = separadores de milhar
    text = text.replace(/\./g, '');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(text)) {
    // "50.000", "1.234.567" — milhar no padrão brasileiro
    text = text.replace(/\./g, '');
  }
  if (!/^-?\d*\.?\d+$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

/** Formata um valor em BRL (pt-BR). */
export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
    Number.isFinite(value) ? value : 0,
  );
}

/**
 * Economia a partir de uma base elegível mensal em reais.
 * E = base × desconto; período = E × meses.
 */
export function economyFromBase(
  eligibleBase: number,
  discountPct: number,
  months: number = DEFAULT_MONTHS,
): EconomyResult {
  const base = safeNumber(eligibleBase);
  const d = clamp(safeNumber(discountPct), 0, 100) / 100;
  const t = Math.max(1, Math.floor(safeNumber(months)) || DEFAULT_MONTHS);
  const monthly = base * d;
  return {
    monthly: roundMoney(monthly),
    period: roundMoney(monthly * t),
  };
}

/**
 * Simulador coletivo: n = floor(N × adesão), conservador e inteiro.
 * E_mensal = n × E_ind; E_periodo = E_mensal × meses.
 */
export function collectiveEconomy(input: {
  members: number;
  adherencePct: number;
  eligibleBase: number;
  discountPct: number;
  months?: number;
}): CollectiveResult {
  const members = Math.max(0, Math.floor(safeNumber(input.members)));
  const adherence = clamp(safeNumber(input.adherencePct), 0, 100);
  const base = safeNumber(input.eligibleBase);
  const d = clamp(safeNumber(input.discountPct), 0, 100) / 100;
  const t = Math.max(1, Math.floor(safeNumber(input.months)) || DEFAULT_MONTHS);

  // +1e-9 evita que erro de ponto flutuante (ex.: 100 × 0,29) derrube o piso
  const adherents = Math.floor((members * adherence) / 100 + 1e-9);
  const monthlyPerUnit = base * d;
  const monthlyTotal = adherents * monthlyPerUnit;

  return {
    adherents,
    monthlyPerUnit: roundMoney(monthlyPerUnit),
    monthly: roundMoney(monthlyTotal),
    period: roundMoney(monthlyTotal * t),
    base: roundMoney(base),
  };
}

/** Base elegível em reais a partir de consumo (kWh) × tarifa (R$/kWh). */
export function baseFromKwh(kwh: number, tariff: number): number {
  return safeNumber(kwh) * safeNumber(tariff);
}

/**
 * Tarifa média (R$/kWh) a partir do valor total da conta e do consumo total.
 * Inclui componentes não elegíveis — é uma média, rotulada como aproximação.
 */
export function averageTariff(totalBill: number, kwh: number): number | null {
  const total = safeNumber(totalBill);
  const consumption = safeNumber(kwh);
  if (consumption <= 0 || total <= 0) return null;
  return total / consumption;
}

/** Base elegível em reais a partir do total da conta × parcela elegível (%). */
export function eligibleBaseFromTotal(totalBill: number, eligiblePct: number): number {
  return safeNumber(totalBill) * (clamp(safeNumber(eligiblePct), 0, 100) / 100);
}
