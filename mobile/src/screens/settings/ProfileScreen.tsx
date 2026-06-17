import React, { useState } from 'react';
import { View, StyleSheet, Alert, useColorScheme } from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { setUser } from '../../store/slices/authSlice';
import apiClient from '../../services/api/client';
import { colors, spacing, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ProfileScreen({ navigation }: any) {
  const isDark = useColorScheme() === 'dark';
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [currency, setCurrency] = useState(user?.currency ?? 'LKR');
  const [isLoading, setIsLoading] = useState(false);

  const cardBg = isDark ? colors.cardDark : colors.white;

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.put('/users/me', { full_name: fullName, currency });
      dispatch(setUser(res.data.data));
      Alert.alert('Success', 'Profile updated');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: isDark ? colors.neutralDark : colors.neutralLight }]}>
      <View style={[styles.card, { backgroundColor: cardBg }]}>
        <TextInput label="Full Name" value={fullName} onChangeText={setFullName} mode="outlined" style={styles.input} accessibilityLabel="Full name" />
        <TextInput label="Currency (e.g. LKR, USD)" value={currency} onChangeText={setCurrency} mode="outlined" style={styles.input} autoCapitalize="characters" maxLength={3} accessibilityLabel="Currency" />
        <Button mode="contained" onPress={handleSave} loading={isLoading} style={styles.btn} contentStyle={{ height: 48 }}>
          Save Profile
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card:  { margin: spacing.lg, borderRadius: borderRadius.lg, padding: spacing.lg, gap: spacing.md },
  input: { backgroundColor: colors.white },
  btn:   { borderRadius: 12, marginTop: spacing.sm },
});
