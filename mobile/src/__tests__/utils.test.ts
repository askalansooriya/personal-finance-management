import { formatCurrency, formatCompact, calcSavingsRate } from '../utils/formatCurrency';
import { formatDate, todayISO, currentMonth } from '../utils/formatDate';

describe('formatCurrency', () => {
  it('formats LKR correctly', () => {
    expect(formatCurrency(85000, 'LKR')).toBe('LKR 85,000.00');
  });

  it('formats zero', () => {
    expect(formatCurrency(0, 'LKR')).toBe('LKR 0.00');
  });

  it('uses LKR as default currency', () => {
    expect(formatCurrency(1000)).toContain('LKR');
  });
});

describe('formatCompact', () => {
  it('formats thousands with K', () => {
    expect(formatCompact(85000)).toBe('85.0K');
  });

  it('formats millions with M', () => {
    expect(formatCompact(1500000)).toBe('1.5M');
  });

  it('returns plain number for < 1000', () => {
    expect(formatCompact(500)).toBe('500');
  });
});

describe('calcSavingsRate', () => {
  it('calculates 28.82% for 85000 income / 60500 expense', () => {
    expect(calcSavingsRate(85000, 60500)).toBe(28.82);
  });

  it('returns 0 when income is 0', () => {
    expect(calcSavingsRate(0, 1000)).toBe(0);
  });

  it('returns negative when expenses exceed income', () => {
    expect(calcSavingsRate(50000, 60000)).toBe(-20);
  });
});

describe('formatDate', () => {
  it('formats 2025-12-19 correctly', () => {
    expect(formatDate('2025-12-19')).toBe('Dec 19, 2025');
  });

  it('formats 2025-01-01 correctly', () => {
    expect(formatDate('2025-01-01')).toBe('Jan 1, 2025');
  });
});

describe('todayISO', () => {
  it('returns a YYYY-MM-DD string', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('currentMonth', () => {
  it('returns a YYYY-MM string', () => {
    expect(currentMonth()).toMatch(/^\d{4}-\d{2}$/);
  });
});
