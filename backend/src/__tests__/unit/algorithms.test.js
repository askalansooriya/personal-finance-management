/**
 * Unit tests for core financial algorithms
 */

// --- Savings Rate ---
function calculateSavingsRate(income, expense) {
  if (income === 0) return 0;
  return parseFloat(((income - expense) / income * 100).toFixed(2));
}

// --- Auto-categorization ---
const CATEGORY_KEYWORDS = {
  'Food & Dining':       ['lunch', 'dinner', 'breakfast', 'restaurant', 'cafe', 'food', 'pizza'],
  'Transport':           ['bus', 'taxi', 'uber', 'fuel', 'petrol', 'grab', 'train'],
  'Housing & Utilities': ['rent', 'electricity', 'water', 'internet', 'maintenance'],
  'Health & Medical':    ['pharmacy', 'doctor', 'hospital', 'medicine', 'clinic'],
  'Entertainment':       ['netflix', 'cinema', 'movie', 'game', 'spotify'],
  'Salary':              ['salary', 'payroll', 'wage', 'income'],
};

function autoDetectCategory(description) {
  if (!description) return null;
  const lower = description.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return category;
  }
  return null;
}

describe('calculateSavingsRate', () => {
  it('returns correct savings rate for normal values', () => {
    expect(calculateSavingsRate(85000, 60500)).toBe(28.82);
  });

  it('returns 0 when income is 0', () => {
    expect(calculateSavingsRate(0, 5000)).toBe(0);
  });

  it('returns negative when expenses exceed income', () => {
    expect(calculateSavingsRate(50000, 60000)).toBe(-20);
  });

  it('returns 100 when expenses are 0', () => {
    expect(calculateSavingsRate(50000, 0)).toBe(100);
  });

  it('handles decimal precision correctly', () => {
    const result = calculateSavingsRate(30000, 22500);
    expect(result).toBe(25);
  });
});

describe('autoDetectCategory', () => {
  it('detects Food & Dining from "lunch at cafe"', () => {
    expect(autoDetectCategory('lunch at cafe')).toBe('Food & Dining');
  });

  it('detects Transport from "uber ride"', () => {
    expect(autoDetectCategory('uber ride')).toBe('Transport');
  });

  it('detects Health & Medical from "visited the clinic"', () => {
    expect(autoDetectCategory('visited the clinic')).toBe('Health & Medical');
  });

  it('detects Entertainment from "Netflix subscription"', () => {
    expect(autoDetectCategory('Netflix subscription')).toBe('Entertainment');
  });

  it('detects Salary from "monthly salary credited"', () => {
    expect(autoDetectCategory('monthly salary credited')).toBe('Salary');
  });

  it('returns null for unknown description', () => {
    expect(autoDetectCategory('xyz abc 123')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(autoDetectCategory('')).toBeNull();
  });

  it('is case-insensitive', () => {
    expect(autoDetectCategory('PIZZA delivery')).toBe('Food & Dining');
  });
});
