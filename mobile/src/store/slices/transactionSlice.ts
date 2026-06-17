import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionApi } from '../../services/api/transaction.api';

export interface Transaction {
  transaction_id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string | null;
  transaction_date: string;
  category: {
    category_id: string;
    name: string;
    icon: string;
    color: string;
  } | null;
  created_at: string;
}

interface TransactionState {
  items: Transaction[];
  pagination: { total: number; page: number; limit: number; totalPages: number } | null;
  isLoading: boolean;
  error: string | null;
  monthlyTotals: { income: number; expense: number; balance: number; savingsRate: number } | null;
}

const initialState: TransactionState = {
  items: [],
  pagination: null,
  isLoading: false,
  error: null,
  monthlyTotals: null,
};

export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async (params: Record<string, any> = {}, { rejectWithValue }) => {
    try {
      const response = await transactionApi.list(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to fetch transactions');
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data: Partial<Transaction>, { rejectWithValue }) => {
    try {
      const response = await transactionApi.create(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to create transaction');
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({ id, data }: { id: string; data: Partial<Transaction> }, { rejectWithValue }) => {
    try {
      const response = await transactionApi.update(id, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to update transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await transactionApi.remove(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to delete transaction');
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearTransactions(state) {
      state.items = [];
      state.pagination = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder.addCase(createTransaction.fulfilled, (state, action) => {
      state.items.unshift(action.payload.data);
    });

    builder.addCase(updateTransaction.fulfilled, (state, action) => {
      const idx = state.items.findIndex((t) => t.transaction_id === action.payload.data.transaction_id);
      if (idx !== -1) state.items[idx] = action.payload.data;
    });

    builder.addCase(deleteTransaction.fulfilled, (state, action) => {
      state.items = state.items.filter((t) => t.transaction_id !== action.payload);
    });
  },
});

export const { clearTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;
