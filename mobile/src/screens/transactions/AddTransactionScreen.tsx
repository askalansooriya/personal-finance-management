import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, useColorScheme,
} from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store';
import { createTransaction } from '../../store/slices/transactionSlice';
import { categoryApi } from '../../services/api/category.api';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

const schema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.string().min(1).refine((v) => parseFloat(v) > 0, 'Amount must be positive'),
  category_id: z.string().uuid('Select a category').optional().nullable(),
  description: z.string().max(255).optional(),
  transaction_date: z.string(),
});
type FormData = z.infer<typeof schema>;

export function AddTransactionScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'expense',
      transaction_date: new Date().toISOString().slice(0, 10),
    },
  });

  const transactionType = watch('type');
  const description = watch('description');

  useEffect(() => {
    categoryApi.list().then((res) => {
      const all = res.data.data;
      setCategories(all.filter((c: any) => c.type === transactionType || c.type === 'both'));
    }).catch(() => {});
  }, [transactionType]);

  // Auto-suggest category from description
  useEffect(() => {
    if (!description || description.length < 3) return;
    const timeout = setTimeout(() => {
      import('../../services/api/transaction.api').then(({ transactionApi }) => {
        transactionApi.suggestCategory(description).then((res) => {
          const suggested = res.data.data.suggested_category;
          if (suggested) {
            const match = categories.find((c) => c.name === suggested);
            if (match) setValue('category_id', match.category_id);
          }
        }).catch(() => {});
      });
    }, 600);
    return () => clearTimeout(timeout);
  }, [description, categories]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await dispatch(createTransaction({
        ...data,
        amount: parseFloat(data.amount),
      })).unwrap();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err || 'Failed to save transaction');
    } finally {
      setIsLoading(false);
    }
  };

  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: isDark ? colors.neutralDark : colors.neutralLight }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Type Toggle */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <View style={styles.toggleRow}>
            {(['expense', 'income'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.toggleBtn,
                  transactionType === t && {
                    backgroundColor: t === 'expense' ? colors.danger : colors.success,
                  },
                ]}
                onPress={() => setValue('type', t)}
                accessibilityRole="radio"
                accessibilityState={{ checked: transactionType === t }}
                accessibilityLabel={`${t} type`}
              >
                <Text style={[styles.toggleText, transactionType === t && { color: colors.white }]}>
                  {t === 'expense' ? '💸 Expense' : '💰 Income'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Amount */}
          <Text style={[styles.fieldLabel, { color: colors.neutralMed }]}>Amount</Text>
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                keyboardType="decimal-pad"
                mode="outlined"
                left={<TextInput.Affix text="LKR" />}
                error={!!errors.amount}
                style={styles.amountInput}
                placeholder="0.00"
                accessibilityLabel="Amount input"
              />
            )}
          />
          {errors.amount && <Text style={styles.fieldError}>{errors.amount.message}</Text>}
        </View>

        {/* Category */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.fieldLabel, { color: colors.neutralMed }]}>Category</Text>
          <Controller
            control={control}
            name="category_id"
            render={({ field: { onChange, value } }) => (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.category_id}
                    style={[
                      styles.categoryChip,
                      value === cat.category_id && { backgroundColor: cat.color + '33', borderColor: cat.color, borderWidth: 1.5 },
                    ]}
                    onPress={() => onChange(cat.category_id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${cat.name} category`}
                    accessibilityState={{ selected: value === cat.category_id }}
                  >
                    <Text style={styles.categoryIcon}>{cat.icon}</Text>
                    <Text style={[styles.categoryName, { color: textColor }]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          />
          {errors.category_id && <Text style={styles.fieldError}>{errors.category_id.message}</Text>}
        </View>

        {/* Details */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.fieldLabel, { color: colors.neutralMed }]}>Date</Text>
          <Controller
            control={control}
            name="transaction_date"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                mode="outlined"
                placeholder="YYYY-MM-DD"
                right={<TextInput.Icon icon="calendar" />}
                style={styles.input}
                accessibilityLabel="Transaction date input"
              />
            )}
          />

          <Text style={[styles.fieldLabel, { color: colors.neutralMed, marginTop: spacing.md }]}>Note (optional)</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                mode="outlined"
                placeholder="e.g. Lunch at cafe"
                style={styles.input}
                accessibilityLabel="Transaction note input"
              />
            )}
          />
        </View>

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          disabled={isLoading}
          style={styles.saveBtn}
          contentStyle={styles.saveBtnContent}
          accessibilityLabel="Save transaction button"
        >
          Save Transaction
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1 },
  scroll:         { padding: spacing.lg, gap: spacing.md },
  card:           { borderRadius: borderRadius.lg, padding: spacing.lg },
  toggleRow:      { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  toggleBtn:      { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: '#E5E7EB', alignItems: 'center' },
  toggleText:     { fontWeight: '600', color: colors.neutralDark },
  fieldLabel:     { fontSize: fontSizes.label, fontWeight: '500', marginBottom: spacing.xs },
  amountInput:    { fontSize: 22, backgroundColor: colors.white },
  fieldError:     { color: colors.danger, fontSize: fontSizes.label, marginTop: 2 },
  categoryScroll: { marginVertical: spacing.sm },
  categoryChip:   { alignItems: 'center', padding: spacing.sm, borderRadius: borderRadius.md, marginRight: spacing.sm, backgroundColor: '#F3F4F6', minWidth: 80 },
  categoryIcon:   { fontSize: 24, marginBottom: 4 },
  categoryName:   { fontSize: 11, textAlign: 'center' },
  input:          { backgroundColor: colors.white },
  saveBtn:        { borderRadius: 12, marginTop: spacing.sm },
  saveBtnContent: { height: 52 },
});
