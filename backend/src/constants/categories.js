/**
 * Default system categories — seeded once; shared across all users (user_id = null)
 */
const DEFAULT_CATEGORIES = [
  // Expense categories
  { name: 'Food & Dining',       icon: '🍔', color: '#FF6B6B', type: 'expense' },
  { name: 'Transport',           icon: '🚌', color: '#4ECDC4', type: 'expense' },
  { name: 'Housing & Utilities', icon: '🏠', color: '#45B7D1', type: 'expense' },
  { name: 'Health & Medical',    icon: '❤️',  color: '#F7DC6F', type: 'expense' },
  { name: 'Entertainment',       icon: '🎮', color: '#BB8FCE', type: 'expense' },
  { name: 'Shopping',            icon: '🛍️', color: '#F0B27A', type: 'expense' },
  { name: 'Education',           icon: '📚', color: '#82E0AA', type: 'expense' },
  { name: 'Personal Care',       icon: '💆', color: '#F1948A', type: 'expense' },
  { name: 'Travel',              icon: '✈️',  color: '#7FB3D3', type: 'expense' },
  { name: 'Miscellaneous',       icon: '📦', color: '#AEB6BF', type: 'expense' },
  // Income categories
  { name: 'Salary',              icon: '💼', color: '#16A34A', type: 'income' },
  { name: 'Freelance',           icon: '💻', color: '#2563EB', type: 'income' },
  { name: 'Business',            icon: '🏢', color: '#7C3AED', type: 'income' },
  { name: 'Investment Returns',  icon: '📈', color: '#D97706', type: 'income' },
  { name: 'Gift / Other Income', icon: '🎁', color: '#DB2777', type: 'income' },
];

module.exports = { DEFAULT_CATEGORIES };
