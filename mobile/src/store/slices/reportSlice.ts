import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reportApi } from '../../services/api/report.api';

interface ReportState {
  monthlySummary: any | null;
  categoryBreakdown: any[];
  trend: any[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ReportState = {
  monthlySummary: null,
  categoryBreakdown: [],
  trend: [],
  isLoading: false,
  error: null,
};

export const fetchMonthlySummary = createAsyncThunk(
  'reports/monthlySummary',
  async (month: string, { rejectWithValue }) => {
    try {
      const response = await reportApi.monthlySummary(month);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed');
    }
  }
);

export const fetchCategoryBreakdown = createAsyncThunk(
  'reports/categoryBreakdown',
  async (params: { from?: string; to?: string }, { rejectWithValue }) => {
    try {
      const response = await reportApi.categoryBreakdown(params);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed');
    }
  }
);

export const fetchTrend = createAsyncThunk('reports/trend', async (_, { rejectWithValue }) => {
  try {
    const response = await reportApi.trend();
    return response.data.data;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.error?.message || 'Failed');
  }
});

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMonthlySummary.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMonthlySummary.fulfilled, (state, action) => { state.isLoading = false; state.monthlySummary = action.payload; })
      .addCase(fetchMonthlySummary.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; });

    builder.addCase(fetchCategoryBreakdown.fulfilled, (state, action) => { state.categoryBreakdown = action.payload; });
    builder.addCase(fetchTrend.fulfilled, (state, action) => { state.trend = action.payload; });
  },
});

export default reportSlice.reducer;
