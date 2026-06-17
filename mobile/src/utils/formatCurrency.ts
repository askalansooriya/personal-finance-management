/**
 * Format a numeric amount as currency string.
 * e.g. formatCurrency(85000, 'LKR') → 'LKR 85,000.00'
 */
export function formatCurrency(amount: number, currency = 'LKR'): string {
  return `${currency} ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format a number as a compact string.
 * e.g. formatCompact(85000) → '85K'
 */
export function formatCompact(amount: number): string {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000)     return `${(amount / 1_000).toFixed(1)}K`;
  return String(amount);
}

/**
 * Calculate savings rate as a percentage string.
 */
export function calcSavingsRate(income: number, expense: number): number {
  if (income === 0) return 0;
  return parseFloat(((income - expense) / income * 100).toFixed(2));
}
