import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, useColorScheme } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store';
import { createBudget } from '../../store/slices/budgetSlice';
import { categoryApi } from '../../services/api/category.api';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const PERIODS = ['weekly', 'monthly', 'yearly'] as const;

export function AddBudgetScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<typeof PERIODS[number]>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [isLoading, setIsLoading] = useState(false);

  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  useEffect(() => {
    categoryApi.list().then((res) => {
      setCategories(res.data.data.filter((c: any) => c.type === 'expense' || c.type === 'both'));
    }).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!selectedCategory || !amount || parseFloat(amount) <= 0) {
      Alert.alert('Validation', 'Please select a category and enter a valid amount.');
      return;
    }
    setIsLoading(true);
    try {
      await dispatch(createBudget({
        category_id: selectedCategory,
        amount: parseFloat(amount),
        period,
        start_date: startDate,
      } as any)).unwrap();
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err || 'Failed to create budget');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: isDark ? colors.neutralDark : colors.neutralLight }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        {/* Category */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.label, { color: colors.neutralMed }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.category_id}
                style={[styles.chip, selectedCategory === cat.category_id && { borderColor: cat.color, borderWidth: 2, backgroundColor: cat.color + '22' }]}
                onPress={() => setSelectedCategory(cat.category_id)}
                accessibilityLabel={cat.name}
              >
                <Text style={{ fontSize: 24 }}>{cat.icon}</Text>
                <Text style={[styles.chipLabel, { color: textColor }]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Amount + Period */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.label, { color: colors.neutralMed }]}>Budget Limit</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            mode="outlined"
            left={<TextInput.Affix text="LKR" />}
            placeholder="0.00"
            style={{ backgroundColor: colors.white }}
            accessibilityLabel="Budget amount"
          />

          <Text style={[styles.label, { color: colors.neutralMed, marginTop: spacing.md }]}>Period</Text>
          <View style={styles.periodRow}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.periodBtn, period === p && { backgroundColor: colors.primary }]}
                onPress={() => setPeriod(p)}
                accessibilityRole="radio"
                accessibilityState={{ checked: period === p }}
              >
                <Text style={[styles.periodText, period === p && { color: colors.white }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.neutralMed, marginTop: spacing.md }]}>Start Date</Text>
          <TextInput
            value={startDate}
            onChangeText={setStartDate}
            mode="outlined"
            placeholder="YYYY-MM-DD"
            style={{ backgroundColor: colors.white }}
            accessibilityLabel="Start date"
          />
        </View>

        <Button
          mode="contained"
          onPress={handleCreate}
          loading={isLoading}
          disabled={isLoading}
          style={{ borderRadius: 12 }}
          contentStyle={{ height: 48 }}
        >
          Create Budget
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card:       { borderRadius: borderRadius.lg, padding: spacing.lg },
  label:      { fontSize: fontSizes.label, fontWeight: '500', marginBottom: spacing.xs },
  chip:       { alignItems: 'center', padding: spacing.sm, borderRadius: borderRadius.md, marginRight: spacing.sm, backgroundColor: '#F3F4F6', minWidth: 75, borderColor: 'transparent', borderWidth: 1.5 },
  chipLabel:  { fontSize: 10, marginTop: 2, textAlign: 'center' },
  periodRow:  { flexDirection: 'row', gap: spacing.sm },
  periodBtn:  { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: '#E5E7EB', alignItems: 'center' },
  periodText: { fontWeight: '600', color: colors.neutralDark, textTransform: 'capitalize' },
});
