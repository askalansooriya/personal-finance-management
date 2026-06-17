import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchBudgets, deleteBudget } from '../../store/slices/budgetSlice';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export function BudgetScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { items, isLoading } = useSelector((state: RootState) => state.budgets);
  const { user } = useSelector((state: RootState) => state.auth);

  const bgColor = isDark ? colors.neutralDark : colors.neutralLight;
  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  useEffect(() => { dispatch(fetchBudgets()); }, [dispatch]);

  const handleDelete = (id: string) => {
    Alert.alert('Delete Budget', 'Remove this budget?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteBudget(id)) },
    ]);
  };

  const getStatusColor = (pct: number) => {
    if (pct >= 100) return colors.danger;
    if (pct >= 90) return colors.danger;
    if (pct >= 75) return colors.warning;
    return colors.success;
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bgColor }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.budget_id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 80 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyIcon]}>📊</Text>
            <Text style={[styles.emptyText, { color: colors.neutralMed }]}>No budgets yet</Text>
            <Text style={[styles.emptySub, { color: colors.neutralMed }]}>Tap + to create your first budget</Text>
          </View>
        }
        refreshing={isLoading}
        onRefresh={() => dispatch(fetchBudgets())}
        renderItem={({ item }) => {
          const pct = Math.min(item.percentage, 100);
          const statusColor = getStatusColor(item.percentage);

          return (
            <View style={[styles.card, { backgroundColor: cardBg }]}>
              <View style={styles.cardHeader}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryIcon}>{item.category?.icon ?? '📦'}</Text>
                  <View>
                    <Text style={[styles.categoryName, { color: textColor }]}>{item.category?.name ?? 'Category'}</Text>
                    <Text style={[styles.period, { color: colors.neutralMed }]}>{item.period}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.budget_id)} accessibilityLabel="Delete budget">
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </TouchableOpacity>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: statusColor }]} />
              </View>

              <View style={styles.cardFooter}>
                <Text style={[styles.spentText, { color: statusColor }]}>
                  {item.percentage >= 100 ? '⚠️ EXCEEDED' : `${item.percentage.toFixed(0)}% used`}
                </Text>
                <Text style={[styles.amountText, { color: textColor }]}>
                  {user?.currency} {item.spent.toLocaleString()} / {parseFloat(String(item.amount)).toLocaleString()}
                </Text>
              </View>
            </View>
          );
        }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddBudget')}
        accessibilityLabel="Add budget"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card:         { borderRadius: borderRadius.lg, padding: spacing.lg },
  cardHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  categoryInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  categoryIcon: { fontSize: 28 },
  categoryName: { fontSize: fontSizes.h3, fontWeight: '600' },
  period:       { fontSize: fontSizes.label, textTransform: 'capitalize' },
  progressBg:   { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  cardFooter:   { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  spentText:    { fontSize: fontSizes.label, fontWeight: '600' },
  amountText:   { fontSize: fontSizes.label },
  fab:          { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  empty:        { alignItems: 'center', marginTop: 80 },
  emptyIcon:    { fontSize: 48, marginBottom: spacing.md },
  emptyText:    { fontSize: fontSizes.h3, fontWeight: '600' },
  emptySub:     { fontSize: fontSizes.body, marginTop: spacing.xs },
});
