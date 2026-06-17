import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchNotifications, markAllRead } from '../../store/slices/notificationSlice';
import { notificationApi } from '../../services/api/notification.api';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';

export function NotificationsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { items, isLoading } = useSelector((state: RootState) => state.notifications);

  const bgColor = isDark ? colors.neutralDark : colors.neutralLight;
  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);

  const handleMarkRead = async (id: string) => {
    await notificationApi.markRead(id);
    dispatch(fetchNotifications());
  };

  const typeColors: Record<string, string> = {
    budget_alert:    colors.warning,
    overspend:       colors.danger,
    monthly_summary: colors.primary,
    daily_reminder:  colors.success,
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bgColor }]}>
      {items.some((n) => !n.is_read) && (
        <Button
          mode="text"
          onPress={() => dispatch(markAllRead())}
          style={styles.markAllBtn}
          accessibilityLabel="Mark all notifications as read"
        >
          Mark all as read
        </Button>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.notification_id}
        refreshing={isLoading}
        onRefresh={() => dispatch(fetchNotifications())}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.neutralMed }]}>No notifications</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              { backgroundColor: cardBg },
              !item.is_read && styles.unread,
            ]}
            onPress={() => !item.is_read && handleMarkRead(item.notification_id)}
            accessibilityLabel={`Notification: ${item.title}`}
          >
            <View style={[styles.dot, { backgroundColor: typeColors[item.type] ?? colors.primary }]} />
            <View style={styles.content}>
              <Text style={[styles.title, { color: textColor }]}>{item.title}</Text>
              <Text style={[styles.message, { color: colors.neutralMed }]}>{item.message}</Text>
              <Text style={[styles.time, { color: colors.neutralMed }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  markAllBtn: { alignSelf: 'flex-end', marginRight: spacing.md },
  card:       { flexDirection: 'row', borderRadius: borderRadius.lg, padding: spacing.md, gap: spacing.md },
  unread:     { borderLeftWidth: 3, borderLeftColor: colors.primary },
  dot:        { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  content:    { flex: 1 },
  title:      { fontSize: fontSizes.body, fontWeight: '600' },
  message:    { fontSize: fontSizes.label, marginTop: 2 },
  time:       { fontSize: fontSizes.micro, marginTop: spacing.xs },
  empty:      { textAlign: 'center', marginTop: 60, fontSize: fontSizes.body },
});
