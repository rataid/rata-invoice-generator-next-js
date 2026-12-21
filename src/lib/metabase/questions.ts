// Only these ids may be run through /api/metabase.
export const Q_ORDER = 1962;
export const Q_CLASSIFY = 1963;
export const Q_CHAIN = 1964;
export const Q_PLAN_TERMIN_ORDERS = 1965;
export const Q_PLAN_PRODUCTS = 1966;
export const Q_SIGNATURE = 1967;
export const Q_VISIT_AND_UNIT = 1968;
export const Q_SLIP_LINES = 1969;
export const Q_CUSTOMER_ADDRESS = 1970;
export const Q_REGION = 1971;

export const QUESTION_IDS: ReadonlySet<number> = new Set([
  Q_ORDER,
  Q_CLASSIFY,
  Q_CHAIN,
  Q_PLAN_TERMIN_ORDERS,
  Q_PLAN_PRODUCTS,
  Q_SIGNATURE,
  Q_VISIT_AND_UNIT,
  Q_SLIP_LINES,
  Q_CUSTOMER_ADDRESS,
  Q_REGION,
]);
