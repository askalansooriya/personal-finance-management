import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  useColorScheme, TextInput as RNTextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { fetchTransactions, deleteTransaction } from '../../store/slices/transactionSlice';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { TransactionCard } from '../../components/TransactionCard';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from 'react-native-paper';

export function TransactionListScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { items, pagination, isLoading } = useSelector((state: RootState) => state.transactions);
  const { user } = useSelector((state: RootState) => state.auth);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [page, setPage] = useState(1);

  const textColor = isDark ? colors.white : colors.neutralDark;
  const bgColor = isDark ? colors.neutralDark : colors.neutralLight;
  const cardBg = isDark ? colors.cardDark : colors.white;

  useEffect(() => {
    const params: Record<string, any> = { page, limit: 20 };
    if (typeFilter !== 'all') params.type = typeFilter;
    if (search) params.search = search;
    dispatch(fetchTransactions(params));
  }, [typeFilter, page]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      const params: Record<string, any> = { page: 1, limit: 20, search };
      if (typeFilter !== 'all') params.type = typeFilter;
      dispatch(fetchTransactions(params));
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = (id: string) => {
    dispatch(deleteTransaction(id));
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bgColor }]}>
      {/* Search */}
      <View style={[styles.searchRow, { backgroundColor: cardBg }]}>
        <Ionicons name="search" size={18} color={colors.neutralMed} style={styles.searchIcon} />
        <RNTextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Search transactions..."
          placeholderTextColor={colors.neutralMed}
          value={search}
          onChangeText={setSearch}
          accessibilityLabel="Search transactions"
        />
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'expense', 'income'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, typeFilter === f && styles.filterTabActive]}
            onPress={() => { setTypeFilter(f); setPage(1); }}
            accessibilityRole="tab"
            accessibilityState={{ selected: typeFilter === f }}
          >
            <Text style={[styles.filterText, typeFilter === f && { color: colors.white }]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.transaction_id}
        renderItem={({ item }) => (
          <View style={[styles.cardWrap, { backgroundColor: cardBg }]}>
            <TransactionCard
              transaction={item}
              currency={user?.currency ?? 'LKR'}
              onPress={() => navigation.navigate('EditTransaction', { transaction: item })}
              onDelete={() => handleDelete(item.transaction_id)}
            />
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.neutralMed }]}>
            {isLoading ? 'Loading...' : 'No transactions found'}
          </Text>
        }
        onEndReached={() => {
          if (pagination && page < pagination.totalPages) setPage((p) => p + 1);
        }}
        onEndReachedThreshold={0.3}
        refreshing={isLoading && page === 1}
        onRefresh={() => { setPage(1); dispatch(fetchTransactions({ page: 1, limit: 20 })); }}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
        accessibilityLabel="Add transaction"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1 },
  searchRow:      { flexDirection: 'row', alignItems: 'center', margin: spacing.lg, borderRadius: borderRadius.md, padding: spacing.sm, paddingHorizontal: spacing.md },
  searchIcon:     { marginRight: spacing.sm },
  searchInput:    { flex: 1, fontSize: fontSizes.body },
  filterRow:      { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm, marginBottom: spacing.md },
  filterTab:      { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: borderRadius.full, backgroundColor: '#E5E7EB' },
  filterTabActive:{ backgroundColor: colors.primary },
  filterText:     { fontSize: fontSizes.label, fontWeight: '600', color: colors.neutralDark },
  list:           { paddingHorizontal: spacing.lg, paddingBottom: 80 },
  cardWrap:       { borderRadius: borderRadius.lg, marginBottom: spacing.sm, overflow: 'hidden' },
  empty:          { textAlign: 'center', marginTop: 60, fontSize: fontSizes.body },
  fab:            { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
});
