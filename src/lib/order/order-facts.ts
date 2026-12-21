import { brandKeyFor, isTanamVinir, readClassification } from './classify';
import { buildPlanData } from './plan-docs';
import type { BrandKey } from '@/lib/view/brands';
import type { InvoiceType, PlanData } from './types';
import type { OrderData } from '@/lib/view/view-input';

export interface OrderFacts {
  type: InvoiceType | null;
  defaultBrand: BrandKey;
  plan: PlanData | null;
  fullInvoiceReady: boolean;
  chainCount: number;
}

export function orderFacts(data: OrderData): OrderFacts {
  const cls = readClassification(data.classify);
  const plan = isTanamVinir(cls.type) && cls.plannedOrderId && data.planOrders
    ? buildPlanData(cls.plannedOrderId, data.order.order.ref, data.planOrders, data.planProducts, data.slip).data
    : null;
  return {
    type: cls.type,
    defaultBrand: brandKeyFor(cls.type) || 'tanam',
    plan,
    fullInvoiceReady: !!(plan && plan.rule2 && plan.rule2.done),
    chainCount: data.chain ? data.chain.length : 0,
  };
}
