/**
 * Format an ISO date string (YYYY-MM-DD) to a human-readable form.
 * e.g. '2025-12-19' → 'Dec 19, 2025'
 */
export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Return today's date as YYYY-MM-DD
 */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Return current month as YYYY-MM
 */
export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/**
 * Get start of month date string for a YYYY-MM string
 */
export function monthStart(monthStr: string): string {
  return `${monthStr}-01`;
}
