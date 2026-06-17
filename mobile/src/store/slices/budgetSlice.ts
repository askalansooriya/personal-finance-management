import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { budgetApi } from '../../services/api/budget.api';

export interface Budget {
  budget_id: string;
  category_id: string;
  category: { category_id: string; name: string; icon: string; color: string } | null;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  spent: number;
  percentage: number;
}

interface BudgetState {
  items: Budget[];
  summary: any[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BudgetState = { items: [], summary: [], isLoading: false, error: null };

export const fetchBudgets = createAsyncThunk('budgets/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await budgetApi.list();
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch budgets');
  }
});

export const fetchBudgetSummary = createAsyncThunk('budgets/summary', async (_, { rejectWithValue }) => {
  try {
    const response = await budgetApi.summary();
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch budget summary');
  }
});

export const createBudget = createAsyncThunk('budgets/create', async (data: Partial<Budget>, { rejectWithValue }) => {
  try {
    const response = await budgetApi.create(data);
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.error?.message || 'Failed to create budget');
  }
});

export const deleteBudget = createAsyncThunk('budgets/delete', async (id: string, { rejectWithValue }) => {
  try {
    await budgetApi.remove(id);
    return id;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete budget');
  }
});

const budgetSlice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => { state.isLoading = true; })
      .addCase(fetchBudgets.fulfilled, (state, action) => { state.isLoading = false; state.items = action.payload; })
      .addCase(fetchBudgets.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; });

    builder.addCase(fetchBudgetSummary.fulfilled, (state, action) => { state.summary = action.payload; });

    builder.addCase(createBudget.fulfilled, (state, action) => { state.items.push(action.payload); });

    builder.addCase(deleteBudget.fulfilled, (state, action) => {
      state.items = state.items.filter((b) => b.budget_id !== action.payload);
    });
  },
});

export default budgetSlice.reducer;
