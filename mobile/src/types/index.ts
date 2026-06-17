// ─── Shared domain types ────────────────────────────────────────────────────

export interface User {
  user_id: string;
  email: string;
  full_name: string;
  currency: string;
  profile_picture: string | null;
  is_email_verified: boolean;
  created_at?: string;
}

export interface Category {
  category_id: string;
  user_id: string | null;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense' | 'both';
  is_default: boolean;
}

export interface Transaction {
  transaction_id: string;
  user_id: string;
  category_id: string | null;
  category: Category | null;
  type: 'income' | 'expense';
  amount: number;
  description: string | null;
  transaction_date: string;
  created_at: string;
}

export interface Budget {
  budget_id: string;
  user_id: string;
  category_id: string;
  category: Pick<Category, 'category_id' | 'name' | 'icon' | 'color'> | null;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  spent: number;
  percentage: number;
}

export interface Notification {
  notification_id: string;
  user_id: string;
  type: 'budget_alert' | 'monthly_summary' | 'overspend' | 'daily_reminder';
  title: string;
  message: string;
  is_read: boolean;
  metadata: Record<string, any> | null;
  created_at: string;
}

export interface UserSettings {
  setting_id: string;
  user_id: string;
  monthly_income_goal: number | null;
  savings_goal_percentage: number | null;
  notification_enabled: boolean;
  budget_alert_enabled: boolean;
  monthly_summary_enabled: boolean;
  daily_reminder_enabled: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
}

export interface MonthlyReport {
  month: string;
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
}

export interface TrendPoint {
  month: string;
  totalIncome: number;
  totalExpense: number;
  savings: number;
  savingsRate: number;
}

export interface CategoryBreakdown {
  category_id: string | null;
  category: Pick<Category, 'name' | 'icon' | 'color'> | null;
  total: number;
  count: number;
  percentage: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}
