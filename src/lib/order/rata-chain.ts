import { stageName } from './map-lines';
import { num } from './num';
import type { OrderLineInfo, RawChain, RawChainOrder } from './types';

type Stages = { stages: Readonly<Record<string, string>> };

// Earlier chain orders count as paid only when COMPLETED
export const completedChain = (chain: RawChain | null | undefined): RawChainOrder[] =>
  (chain || []).filter((x) => x.status === 'COMPLETED');

export const paidBefore = (chain: RawChain | null | undefined): number =>
  completedChain(chain).reduce((s, x) => s + num(x.total_payment), 0);

export function chainWarnings(chain: RawChain): string[] {
  const out: string[] = [];
  const odd = chain.filter((x) => x.status !== 'COMPLETED' && x.total > 0 && x.total_payment >= x.total);
  if (odd.length) out.push(`Earlier order(s) fully paid but not COMPLETED, not counted in Paid before: ${odd.map((x) => x.ref).join(', ')}.`);
  const troubled = chain.filter((x) => x.status === 'PAYMENT_TROUBLED');
  if (troubled.length) out.push(`PAYMENT_TROUBLED order(s) in the chain (not counted): ${troubled.map((x) => x.ref).join(', ')}.`);
  return out;
}

export function chainOrderName(x: RawChainOrder, aliasOn: boolean, rules: Stages): string {
  const fallback = x.title || String(x.ref).toUpperCase();
  return aliasOn ? stageName(x.stage_id, fallback, rules) : fallback;
}

export function thisOrderName(items: readonly OrderLineInfo[], ref: string, aliasOn: boolean, rules: Stages): string {
  const it = items.find((i) => Number(i.price) > 0) || items[0];
  const fallback = (it && it.title) || String(ref).toUpperCase();
  return aliasOn && it && it.stage && rules.stages[it.stage] ? rules.stages[it.stage] : fallback;
}

export interface PayLine {
  label: string;
  amount: number;
  kind?: 'b' | 'r';
}

export function paymentLines(args: {
  receipt: boolean;
  chain: RawChain | null | undefined;
  ref: string;
  items: readonly OrderLineInfo[];
  aliasOn: boolean;
  paid: number;
  outstanding: number;
  rules: Stages;
}): PayLine[] {
  const { receipt, chain, ref, items, aliasOn, paid, outstanding, rules } = args;
  const done = completedChain(chain);
  const out: PayLine[] = receipt && done.length
    ? [
      ...done.map((x) => ({ label: `${chainOrderName(x, aliasOn, rules)} · ${String(x.ref).toUpperCase()}`, amount: num(x.total_payment) })),
      { label: `${thisOrderName(items, ref, aliasOn, rules)} · ${String(ref).toUpperCase()}`, amount: paid },
      { label: 'Total paid', amount: paidBefore(chain) + paid, kind: 'b' as const },
    ]
    : [{ label: 'Paid', amount: paid }];
  if (outstanding > 0) out.push({ label: 'Outstanding', amount: outstanding, kind: 'r' });
  return out;
}
