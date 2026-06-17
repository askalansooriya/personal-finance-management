import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, useColorScheme,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchTransactions } from '../../store/slices/transactionSlice';
import { fetchBudgetSummary } from '../../store/slices/budgetSlice';
import { fetchMonthlySummary } from '../../store/slices/reportSlice';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { TransactionCard } from '../../components/TransactionCard';
import { BudgetProgressBar } from '../../components/BudgetProgressBar';
import { SafeAreaView } from 'react-native-safe-area-context';

export function DashboardScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { user } = useSelector((state: RootState) => state.auth);
  const { items: transactions, isLoading } = useSelector((state: RootState) => state.transactions);
  const { summary: budgetSummary } = useSelector((state: RootState) => state.budgets);
  const { monthlySummary } = useSelector((state: RootState) => state.reports);
  const { unreadCount } = useSelector((state: RootState) => state.notifications);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const loadData = useCallback(() => {
    dispatch(fetchTransactions({ limit: 5 }));
    dispatch(fetchBudgetSummary());
    dispatch(fetchMonthlySummary(currentMonth));
    dispatch(fetchNotifications());
  }, [dispatch, currentMonth]);

  useEffect(() => { loadData(); }, [loadData]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const bg = isDark ? colors.neutralDark : colors.neutralLight;
  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadData} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.neutralMed }]}>{greeting()},</Text>
            <Text style={[styles.userName, { color: textColor }]}>{user?.full_name?.split(' ')[0]} 👋</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Notifications')}
            style={styles.bellBtn}
            accessibilityLabel={`Notifications, ${unreadCount} unread`}
            accessibilityRole="button"
          >
            <Ionicons name="notifications-outline" size={24} color={textColor} />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.balanceLabel}>Net Balance ({currentMonth})</Text>
          <Text style={styles.balanceAmount}>
            {user?.currency} {(monthlySummary?.balance ?? 0).toLocaleString()}
          </Text>
          <View style={styles.balanceRow}>
            <View style={styles.balanceStat}>
              <Text style={styles.statLabel}>Income</Text>
              <Text style={[styles.statValue, { color: '#86EFAC' }]}>
                ↑ {user?.currency} {(monthlySummary?.income ?? 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.balanceStat}>
              <Text style={styles.statLabel}>Expenses</Text>
              <Text style={[styles.statValue, { color: '#FCA5A5' }]}>
                ↓ {user?.currency} {(monthlySummary?.expense ?? 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.balanceStat}>
              <Text style={styles.statLabel}>Savings</Text>
              <Text style={[styles.statValue, { color: '#FDE68A' }]}>
                {monthlySummary?.savingsRate ?? 0}%
              </Text>
            </View>
          </View>
        </View>

        {/* Budget Overview */}
        {budgetSummary.length > 0 && (
          <View style={[styles.section, { backgroundColor: cardBg }]}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Budget Overview</Text>
            {budgetSummary.slice(0, 4).map((b: any) => (
              <BudgetProgressBar key={b.budget_id} budget={b} isDark={isDark} />
            ))}
          </View>
        )}

        {/* Recent Transactions */}
        <View style={[styles.section, { backgroundColor: cardBg }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.getParent()?.navigate('Transactions')}>
              <Text style={styles.viewAll}>View all</Text>
            </TouchableOpacity>
          </View>
          {transactions.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.neutralMed }]}>
              No transactions yet. Add your first one!
            </Text>
          ) : (
            transactions.slice(0, 5).map((t) => (
              <TransactionCard key={t.transaction_id} transaction={t} currency={user?.currency ?? 'LKR'} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1 },
  scroll:       { flex: 1 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, paddingBottom: spacing.sm },
  greeting:     { fontSize: fontSizes.label },
  userName:     { fontSize: fontSizes.h2, fontWeight: '700' },
  bellBtn:      { position: 'relative', padding: spacing.xs },
  badge:        { position: 'absolute', top: 0, right: 0, backgroundColor: colors.danger, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  badgeText:    { color: colors.white, fontSize: 10, fontWeight: '700' },
  balanceCard:  { margin: spacing.lg, marginTop: spacing.sm, borderRadius: borderRadius.lg, padding: spacing.xl },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: fontSizes.label },
  balanceAmount:{ color: colors.white, fontSize: 32, fontWeight: '700', marginVertical: spacing.xs },
  balanceRow:   { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  balanceStat:  { flex: 1, alignItems: 'center' },
  statLabel:    { color: 'rgba(255,255,255,0.7)', fontSize: fontSizes.label },
  statValue:    { fontSize: fontSizes.label, fontWeight: '700', marginTop: 2 },
  divider:      { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  section:      { margin: spacing.lg, marginTop: 0, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.md },
  sectionHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionTitle: { fontSize: fontSizes.h3, fontWeight: '600' },
  viewAll:      { color: colors.primary, fontSize: fontSizes.label },
  emptyText:    { textAlign: 'center', paddingVertical: spacing.lg },
});
