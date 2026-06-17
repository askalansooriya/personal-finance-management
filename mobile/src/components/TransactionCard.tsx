import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { colors, spacing, fontSizes, borderRadius } from '../theme';
import { Transaction } from '../store/slices/transactionSlice';

interface Props {
  transaction: Transaction;
  currency: string;
  onPress?: () => void;
  onDelete?: () => void;
}

export function TransactionCard({ transaction, currency, onPress, onDelete }: Props) {
  const isDark = useColorScheme() === 'dark';
  const textColor = isDark ? colors.white : colors.neutralDark;

  const amountColor = transaction.type === 'income' ? colors.success : colors.danger;
  const amountPrefix = transaction.type === 'income' ? '+' : '-';

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.container}
      activeOpacity={onPress ? 0.7 : 1}
      accessible
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${transaction.category?.name ?? 'Transaction'}, ${amountPrefix}${currency} ${transaction.amount}, ${transaction.transaction_date}`}
    >
      {/* Category icon */}
      <View style={[styles.iconWrap, { backgroundColor: (transaction.category?.color ?? colors.primary) + '22' }]}>
        <Text style={styles.icon}>{transaction.category?.icon ?? '💸'}</Text>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
          {transaction.category?.name ?? 'Uncategorized'}
        </Text>
        <Text style={[styles.date, { color: colors.neutralMed }]}>
          {transaction.description
            ? `${transaction.description} · ${transaction.transaction_date}`
            : transaction.transaction_date}
        </Text>
      </View>

      {/* Amount */}
      <Text style={[styles.amount, { color: amountColor }]}>
        {amountPrefix}{currency} {parseFloat(String(transaction.amount)).toLocaleString()}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  iconWrap:  { width: 44, height: 44, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center' },
  icon:      { fontSize: 22 },
  details:   { flex: 1 },
  name:      { fontSize: fontSizes.body, fontWeight: '600' },
  date:      { fontSize: fontSizes.label, marginTop: 2 },
  amount:    { fontSize: fontSizes.body, fontWeight: '700' },
});
