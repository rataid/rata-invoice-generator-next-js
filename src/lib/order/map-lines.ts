import { MAP_GROUPS } from '@/lib/rules/product-names';
import { PREP_PAIRS } from '@/lib/rules/vinir-pairs';
import { RECEIPT_GROUPS } from '@/lib/rules/receipt-names';
import { STAGE_MAP } from '@/lib/rules/stage-names';
import type { DocLine, InvoiceType, PlanProduct } from './types';

type PrepPairs = ReadonlyArray<readonly [prepId: string, sementasiId: string]>;

export interface MapRules {
  alias: Readonly<Record<string, string>>;
  prepPairs: PrepPairs;
  stages: Readonly<Record<string, string>>;
  receipt: Readonly<Record<string, string>>;
}

export const normName = (s: unknown): string => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();

export function buildAliasIndex(groups: ReadonlyArray<readonly [string, string]>): Record<string, string> {
  const out: Record<string, string> = {};
  groups.forEach(([alias, ids]) => ids.split(' ').forEach((id) => { out[id] = alias; }));
  return out;
}

export function buildReceiptIndex(groups: ReadonlyArray<readonly [string, readonly string[]]>): Record<string, string> {
  const out: Record<string, string> = {};
  groups.forEach(([name, list]) => list.forEach((t) => { out[normName(t)] = name; }));
  return out;
}

export const DEFAULT_RULES: MapRules = {
  alias: buildAliasIndex(MAP_GROUPS),
  prepPairs: PREP_PAIRS,
  stages: STAGE_MAP,
  receipt: buildReceiptIndex(RECEIPT_GROUPS),
};

const num = (x: unknown): number => Number(x) || 0;

// Sementasi pairs one-to-one with a Preparasi line of equal qty, else the per-unit average of all Preparasi lines
export function foldVinir(rows: readonly DocLine[], planProducts: readonly PlanProduct[], prepPairs: PrepPairs): DocLine[] {
  let out = rows.map((r) => ({ ...r }));
  for (const [prepId, semId] of prepPairs) {
    if (!out.some((x) => x.pid === semId)) continue;
    const preps = planProducts.filter((p) => p.product_id === prepId);
    const pq = preps.reduce((s, p) => s + num(p.quantity), 0);
    if (!pq) continue;
    const used = new Set<number>();
    out.filter((x) => x.pid === semId).forEach((s) => {
      const q = num(s.quantity);
      const i = preps.findIndex((p, k) => !used.has(k) && num(p.quantity) === q);
      let unitPrice: number, unitDisc: number, addDisc: number, addAmount: number;
      if (i >= 0) {
        used.add(i);
        const p = preps[i];
        unitPrice = num(p.price);
        unitDisc = num(p.discount);
        addDisc = unitDisc * q;
        addAmount = num(p.subtotal);
      } else {
        unitPrice = preps.reduce((t, p) => t + num(p.price) * num(p.quantity), 0) / pq;
        unitDisc = preps.reduce((t, p) => t + num(p.discount) * num(p.quantity), 0) / pq;
        addDisc = unitDisc * q;
        addAmount = (preps.reduce((t, p) => t + num(p.subtotal), 0) / pq) * q;
      }
      s.price = Math.round(num(s.price) + unitPrice);
      s.discount = Math.round(num(s.discount) + unitDisc);
      s.disc = Math.round(num(s.disc) + addDisc);
      s.amount = Math.round(num(s.amount) + addAmount);
    });
  }
  const prepIds = new Set(prepPairs.map((p) => p[0]));
  out = out.filter((x) => !prepIds.has(x.pid));
  return out;
}

export function aliasTitle(line: DocLine, rules: Pick<MapRules, 'alias' | 'stages'>): string {
  if (line.stage && rules.stages[line.stage]) return rules.stages[line.stage];
  if (line.pid && rules.alias[line.pid]) return rules.alias[line.pid];
  return line.title;
}

export function mergeSameAliasPrice(rows: readonly DocLine[]): DocLine[] {
  const seen = new Map<string, DocLine>();
  const merged: DocLine[] = [];
  rows.forEach((r) => {
    const k = r.title + '|' + r.price;
    const e = seen.get(k);
    if (e) {
      e.quantity += r.quantity;
      e.disc += r.disc;
      e.amount += r.amount;
    } else {
      const copy = { ...r };
      seen.set(k, copy);
      merged.push(copy);
    }
  });
  return merged;
}

export function mapInvoiceLines(
  rows: readonly DocLine[],
  planProducts: readonly PlanProduct[],
  type: InvoiceType,
  rules: MapRules = DEFAULT_RULES,
): DocLine[] {
  let out = type === 'VINIR' ? foldVinir(rows, planProducts, rules.prepPairs) : rows.map((r) => ({ ...r }));
  out.forEach((x) => { x.title = aliasTitle(x, rules); });
  if (type === 'TANAM') out = mergeSameAliasPrice(out);
  if (type !== 'RATA') out.forEach((x) => { if (x.quantity) x.discount = Math.round(x.disc / x.quantity); });
  return out;
}

export function applyAlias(
  rows: readonly DocLine[],
  planProducts: readonly PlanProduct[],
  type: InvoiceType,
  aliasOn: boolean,
  rules: MapRules = DEFAULT_RULES,
): DocLine[] {
  return aliasOn ? mapInvoiceLines(rows, planProducts, type, rules) : rows.map((r) => ({ ...r }));
}

export function receiptName(title: string, rules: Pick<MapRules, 'receipt'> = DEFAULT_RULES): string {
  return rules.receipt[normName(title)] || title;
}

export function mapReceiptNames(rows: readonly DocLine[], rules: Pick<MapRules, 'receipt'> = DEFAULT_RULES): DocLine[] {
  return rows.map((x) => ({ ...x, title: receiptName(x.title, rules) }));
}

export function stageName(stageId: string | null | undefined, fallback: string, rules: Pick<MapRules, 'stages'> = DEFAULT_RULES): string {
  return stageId && rules.stages[stageId] ? rules.stages[stageId] : fallback;
}

// Reported to the user; the alias table is used instead
export function unknownStageIds(stageIds: ReadonlyArray<string | null | undefined>, rules: Pick<MapRules, 'stages'> = DEFAULT_RULES): string[] {
  return stageIds.filter((s): s is string => !!s && !rules.stages[s]);
}

export function unknownStageWarning(ids: readonly string[]): string | null {
  return ids.length
    ? `Aligner stage not in stage-mapping-rule.md (${ids.join(', ')}): alias uses mapping-rule.md instead. Ask to add it.`
    : null;
}
