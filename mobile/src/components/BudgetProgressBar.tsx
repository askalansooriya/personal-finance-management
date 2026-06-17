import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, fontSizes, borderRadius } from '../theme';

interface Props {
  budget: {
    budget_id: string;
    category: { name: string; icon: string; color: string } | null;
    amount: number;
    spent: number;
    percentage: number;
  };
  isDark: boolean;
}

export function BudgetProgressBar({ budget, isDark }: Props) {
  const pct = Math.min(budget.percentage, 100);
  const textColor = isDark ? colors.white : colors.neutralDark;

  const barColor =
    budget.percentage >= 100 ? colors.danger
    : budget.percentage >= 90 ? colors.danger
    : budget.percentage >= 75 ? colors.warning
    : colors.success;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${budget.category?.name ?? 'Budget'}: ${budget.percentage.toFixed(0)}% used`}
      accessibilityValue={{ min: 0, max: 100, now: budget.percentage }}
    >
      <View style={styles.row}>
        <Text style={styles.icon}>{budget.category?.icon ?? '📦'}</Text>
        <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
          {budget.category?.name ?? 'Budget'}
        </Text>
        <Text style={[styles.pct, { color: barColor }]}>
          {budget.percentage >= 100 ? 'EXCEEDED' : `${budget.percentage.toFixed(0)}%`}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  row:       { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
  icon:      { fontSize: 16 },
  name:      { flex: 1, fontSize: fontSizes.label, fontWeight: '500' },
  pct:       { fontSize: fontSizes.label, fontWeight: '600' },
  track:     { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  fill:      { height: 6, borderRadius: 3 },
});
