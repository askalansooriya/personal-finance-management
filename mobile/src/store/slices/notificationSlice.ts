import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationApi } from '../../services/api/notification.api';

interface AppNotification {
  notification_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface NotificationState {
  items: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
}

const initialState: NotificationState = { items: [], unreadCount: 0, isLoading: false };

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async () => {
  const response = await notificationApi.list();
  return response.data.data;
});

export const markAllRead = createAsyncThunk('notifications/markAllRead', async () => {
  await notificationApi.markAllRead();
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    decrementUnread(state) {
      if (state.unreadCount > 0) state.unreadCount--;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.isLoading = true; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
      });

    builder.addCase(markAllRead.fulfilled, (state) => {
      state.items = state.items.map((n) => ({ ...n, is_read: true }));
      state.unreadCount = 0;
    });
  },
});

export const { decrementUnread } = notificationSlice.actions;
export default notificationSlice.reducer;
