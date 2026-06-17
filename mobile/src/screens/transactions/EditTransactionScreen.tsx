import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, useColorScheme, TouchableOpacity } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store';
import { updateTransaction, deleteTransaction } from '../../store/slices/transactionSlice';
import { categoryApi } from '../../services/api/category.api';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export function EditTransactionScreen({ route, navigation }: any) {
  const { transaction } = route.params;
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';

  const [amount, setAmount] = useState(String(transaction.amount));
  const [description, setDescription] = useState(transaction.description || '');
  const [date, setDate] = useState(transaction.transaction_date);
  const [categoryId, setCategoryId] = useState(transaction.category?.category_id || null);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;

  useEffect(() => {
    categoryApi.list().then((res) => {
      setCategories(res.data.data.filter((c: any) => c.type === transaction.type || c.type === 'both'));
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await dispatch(updateTransaction({
        id: transaction.transaction_id,
        data: { amount: parseFloat(amount), description, transaction_date: date, category_id: categoryId },
      })).unwrap();
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err || 'Failed to update');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await dispatch(deleteTransaction(transaction.transaction_id));
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: isDark ? colors.neutralDark : colors.neutralLight }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.label, { color: colors.neutralMed }]}>Amount</Text>
          <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" mode="outlined" left={<TextInput.Affix text="LKR" />} style={styles.input} accessibilityLabel="Amount" />

          <Text style={[styles.label, { color: colors.neutralMed, marginTop: spacing.md }]}>Date</Text>
          <TextInput value={date} onChangeText={setDate} mode="outlined" style={styles.input} accessibilityLabel="Date" />

          <Text style={[styles.label, { color: colors.neutralMed, marginTop: spacing.md }]}>Note</Text>
          <TextInput value={description} onChangeText={setDescription} mode="outlined" style={styles.input} accessibilityLabel="Note" />
        </View>

        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.label, { color: colors.neutralMed }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.category_id}
                style={[styles.chip, categoryId === cat.category_id && { borderColor: cat.color, borderWidth: 2, backgroundColor: cat.color + '22' }]}
                onPress={() => setCategoryId(cat.category_id)}
                accessibilityLabel={cat.name}
              >
                <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                <Text style={[styles.chipLabel, { color: textColor }]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <Button mode="contained" onPress={handleSave} loading={isLoading} style={{ borderRadius: 12 }} contentStyle={{ height: 48 }}>
          Save Changes
        </Button>
        <Button mode="outlined" onPress={handleDelete} textColor={colors.danger} style={{ borderRadius: 12 }}>
          Delete Transaction
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card:   { borderRadius: borderRadius.lg, padding: spacing.lg },
  label:  { fontSize: fontSizes.label, fontWeight: '500', marginBottom: spacing.xs },
  input:  { backgroundColor: colors.white },
  chip:   { alignItems: 'center', padding: spacing.sm, borderRadius: borderRadius.md, marginRight: spacing.sm, backgroundColor: '#F3F4F6', minWidth: 70, borderColor: 'transparent', borderWidth: 1.5 },
  chipLabel: { fontSize: 10, marginTop: 2, textAlign: 'center' },
});
