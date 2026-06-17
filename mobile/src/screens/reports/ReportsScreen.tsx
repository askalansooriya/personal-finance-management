import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchMonthlySummary, fetchCategoryBreakdown, fetchTrend } from '../../store/slices/reportSlice';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ReportsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { monthlySummary, categoryBreakdown, trend } = useSelector((state: RootState) => state.reports);
  const { user } = useSelector((state: RootState) => state.auth);

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;
  const bgColor = isDark ? colors.neutralDark : colors.neutralLight;

  useEffect(() => {
    dispatch(fetchMonthlySummary(selectedMonth));
    dispatch(fetchCategoryBreakdown({}));
    dispatch(fetchTrend());
  }, [dispatch, selectedMonth]);

  const maxTrendValue = trend.length > 0
    ? Math.max(...trend.map((t: any) => Math.max(t.totalIncome || 0, t.totalExpense || 0)), 1)
    : 1;

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bgColor }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }} showsVerticalScrollIndicator={false}>
        {/* Month selector */}
        <View style={styles.monthRow}>
          <TouchableOpacity
            onPress={() => {
              const d = new Date(selectedMonth + '-01');
              d.setMonth(d.getMonth() - 1);
              setSelectedMonth(d.toISOString().slice(0, 7));
            }}
            accessibilityLabel="Previous month"
          >
            <Text style={styles.arrow}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.monthLabel, { color: textColor }]}>{selectedMonth}</Text>
          <TouchableOpacity
            onPress={() => {
              const d = new Date(selectedMonth + '-01');
              d.setMonth(d.getMonth() + 1);
              setSelectedMonth(d.toISOString().slice(0, 7));
            }}
            accessibilityLabel="Next month"
          >
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Monthly summary cards */}
        {monthlySummary && (
          <View style={styles.summaryRow}>
            {[
              { label: 'Income', value: monthlySummary.income, color: colors.success },
              { label: 'Expense', value: monthlySummary.expense, color: colors.danger },
              { label: 'Savings', value: `${monthlySummary.savingsRate}%`, color: colors.primary },
            ].map((item) => (
              <View key={item.label} style={[styles.summaryCard, { backgroundColor: cardBg }]}>
                <Text style={[styles.summaryLabel, { color: colors.neutralMed }]}>{item.label}</Text>
                <Text style={[styles.summaryValue, { color: item.color }]}>
                  {typeof item.value === 'number' ? `${user?.currency} ${item.value.toLocaleString()}` : item.value}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* 6-month trend chart (simple bar chart) */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>6-Month Trend</Text>
          <View style={styles.chartArea}>
            {trend.map((item: any, idx: number) => (
              <View key={idx} style={styles.barGroup}>
                <View style={styles.bars}>
                  <View
                    style={[styles.bar, { height: Math.max(4, (item.totalIncome / maxTrendValue) * 80), backgroundColor: colors.success }]}
                    accessibilityLabel={`Income bar for ${item.month}`}
                  />
                  <View
                    style={[styles.bar, { height: Math.max(4, (item.totalExpense / maxTrendValue) * 80), backgroundColor: colors.danger }]}
                    accessibilityLabel={`Expense bar for ${item.month}`}
                  />
                </View>
                <Text style={styles.barLabel}>{item.month?.slice(5)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.legendText, { color: colors.neutralMed }]}>Income</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
              <Text style={[styles.legendText, { color: colors.neutralMed }]}>Expense</Text>
            </View>
          </View>
        </View>

        {/* Category breakdown */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Spending by Category</Text>
          {categoryBreakdown.slice(0, 8).map((item: any) => (
            <View key={item.category_id || item.category?.name} style={styles.categoryRow}>
              <Text style={styles.categoryIcon}>{item.category?.icon ?? '📦'}</Text>
              <View style={styles.categoryInfo}>
                <Text style={[styles.categoryName, { color: textColor }]}>{item.category?.name ?? 'Other'}</Text>
                <View style={[styles.catBar, { width: '100%' }]}>
                  <View style={[styles.catBarFill, { width: `${item.percentage}%`, backgroundColor: item.category?.color ?? colors.primary }]} />
                </View>
              </View>
              <Text style={[styles.catPct, { color: colors.neutralMed }]}>{item.percentage}%</Text>
            </View>
          ))}
          {categoryBreakdown.length === 0 && (
            <Text style={[styles.noData, { color: colors.neutralMed }]}>No spending data for this period</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  monthRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  arrow:        { fontSize: 28, color: colors.primary, fontWeight: '600' },
  monthLabel:   { fontSize: fontSizes.h3, fontWeight: '700', minWidth: 80, textAlign: 'center' },
  summaryRow:   { flexDirection: 'row', gap: spacing.sm },
  summaryCard:  { flex: 1, borderRadius: borderRadius.md, padding: spacing.md, alignItems: 'center' },
  summaryLabel: { fontSize: fontSizes.label, marginBottom: spacing.xs },
  summaryValue: { fontSize: fontSizes.body, fontWeight: '700' },
  card:         { borderRadius: borderRadius.lg, padding: spacing.lg },
  cardTitle:    { fontSize: fontSizes.h3, fontWeight: '600', marginBottom: spacing.md },
  chartArea:    { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 100 },
  barGroup:     { flex: 1, alignItems: 'center' },
  bars:         { flexDirection: 'row', alignItems: 'flex-end', gap: 2, flex: 1 },
  bar:          { width: 10, borderRadius: 2 },
  barLabel:     { fontSize: 10, color: colors.neutralMed, marginTop: 4 },
  legend:       { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md, justifyContent: 'center' },
  legendItem:   { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot:    { width: 10, height: 10, borderRadius: 5 },
  legendText:   { fontSize: fontSizes.label },
  categoryRow:  { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  categoryIcon: { fontSize: 22 },
  categoryInfo: { flex: 1 },
  categoryName: { fontSize: fontSizes.label, fontWeight: '500', marginBottom: 4 },
  catBar:       { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  catBarFill:   { height: 6, borderRadius: 3 },
  catPct:       { fontSize: fontSizes.label, fontWeight: '600', minWidth: 36, textAlign: 'right' },
  noData:       { textAlign: 'center', paddingVertical: spacing.lg },
});
