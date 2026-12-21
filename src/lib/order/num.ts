// No rounding, unlike toInt
export const num = (x: unknown): number => Number(x) || 0;
