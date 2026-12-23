const BLOCKED_LABELS: Readonly<Record<string, string>> = {
  DRAFT: 'Draft',
  WF_PAYMENT: 'Wf. Payment',
  CANCELED: 'Canceled',
  PAYMENT_TROUBLED: 'Payment Troubled',
};

const key = (status: string | null | undefined) => String(status ?? '').toUpperCase();

export const isBlockedStatus = (status: string | null | undefined): boolean => key(status) in BLOCKED_LABELS;

export const blockedStatusWhy = (status: string | null | undefined): string =>
  `Orders with status ${BLOCKED_LABELS[key(status)]} have no invoice or receipt.`;
