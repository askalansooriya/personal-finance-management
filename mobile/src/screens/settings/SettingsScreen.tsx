import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { logoutThunk } from '../../store/slices/authSlice';
import { colors, spacing, fontSizes, borderRadius } from '../../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../services/api/client';

export function SettingsScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const isDark = useColorScheme() === 'dark';
  const { user } = useSelector((state: RootState) => state.auth);
  const [settings, setSettings] = useState<any>(null);

  const cardBg = isDark ? colors.cardDark : colors.white;
  const textColor = isDark ? colors.white : colors.neutralDark;
  const bgColor = isDark ? colors.neutralDark : colors.neutralLight;

  useEffect(() => {
    apiClient.get('/users/me/settings').then((res) => setSettings(res.data.data)).catch(() => {});
  }, []);

  const updateSetting = async (key: string, value: any) => {
    try {
      await apiClient.put('/users/me/settings', { [key]: value });
      setSettings((prev: any) => ({ ...prev, [key]: value }));
    } catch { }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => dispatch(logoutThunk()) },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete all your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await apiClient.delete('/users/me');
            dispatch(logoutThunk());
          },
        },
      ]
    );
  };

  type RowItem = {
    label: string;
    icon: string;
    type: 'navigate' | 'toggle' | 'action';
    value?: boolean;
    settingKey?: string;
    onPress?: () => void;
    destructive?: boolean;
  };

  const settingsSections: { title: string; items: RowItem[] }[] = [
    {
      title: 'Account',
      items: [
        { label: 'Edit Profile', icon: 'person-outline', type: 'navigate', onPress: () => navigation.navigate('Profile') },
        { label: 'Currency', icon: 'cash-outline', type: 'navigate', onPress: () => {} },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { label: 'Budget Alerts', icon: 'notifications-outline', type: 'toggle', value: settings?.budget_alert_enabled, settingKey: 'budget_alert_enabled' },
        { label: 'Monthly Summary', icon: 'calendar-outline', type: 'toggle', value: settings?.monthly_summary_enabled, settingKey: 'monthly_summary_enabled' },
        { label: 'Daily Reminder', icon: 'alarm-outline', type: 'toggle', value: settings?.daily_reminder_enabled, settingKey: 'daily_reminder_enabled' },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        { label: 'Logout', icon: 'log-out-outline', type: 'action', onPress: handleLogout },
        { label: 'Delete Account', icon: 'trash-outline', type: 'action', onPress: handleDeleteAccount, destructive: true },
      ],
    },
  ];

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: bgColor }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        {/* Profile card */}
        <TouchableOpacity
          style={[styles.profileCard, { backgroundColor: colors.primary }]}
          accessibilityRole="button"
          accessibilityLabel="View profile"
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.full_name?.[0]?.toUpperCase() ?? 'U'}</Text>
          </View>
          <View>
            <Text style={styles.profileName}>{user?.full_name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>

        {settingsSections.map((section) => (
          <View key={section.title} style={[styles.section, { backgroundColor: cardBg }]}>
            <Text style={[styles.sectionTitle, { color: colors.neutralMed }]}>{section.title}</Text>
            {section.items.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.row, idx < section.items.length - 1 && styles.rowBorder]}
                onPress={item.type !== 'toggle' ? item.onPress : undefined}
                activeOpacity={item.type === 'toggle' ? 1 : 0.7}
                accessibilityRole={item.type === 'toggle' ? 'none' : 'button'}
                accessibilityLabel={item.label}
              >
                <Ionicons
                  name={item.icon as any}
                  size={20}
                  color={item.destructive ? colors.danger : colors.neutralMed}
                  style={styles.rowIcon}
                />
                <Text style={[styles.rowLabel, { color: item.destructive ? colors.danger : textColor }]}>
                  {item.label}
                </Text>
                {item.type === 'toggle' && settings && (
                  <Switch
                    value={item.value ?? false}
                    onValueChange={(v) => item.settingKey && updateSetting(item.settingKey, v)}
                    trackColor={{ false: '#E5E7EB', true: colors.primary + '80' }}
                    thumbColor={item.value ? colors.primary : '#9CA3AF'}
                    accessibilityLabel={`Toggle ${item.label}`}
                  />
                )}
                {item.type === 'navigate' && (
                  <Ionicons name="chevron-forward" size={16} color={colors.neutralMed} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <Text style={[styles.version, { color: colors.neutralMed }]}>FinanceApp v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  profileCard:  { borderRadius: borderRadius.lg, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar:       { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  avatarText:   { fontSize: 22, fontWeight: '700', color: colors.white },
  profileName:  { fontSize: fontSizes.h3, fontWeight: '700', color: colors.white },
  profileEmail: { fontSize: fontSizes.label, color: 'rgba(255,255,255,0.8)' },
  section:      { borderRadius: borderRadius.lg, overflow: 'hidden' },
  sectionTitle: { fontSize: fontSizes.label, fontWeight: '600', padding: spacing.md, paddingBottom: spacing.xs, textTransform: 'uppercase', letterSpacing: 0.5 },
  row:          { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  rowBorder:    { borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  rowIcon:      { width: 24 },
  rowLabel:     { flex: 1, fontSize: fontSizes.body },
  version:      { textAlign: 'center', fontSize: fontSizes.label, paddingBottom: spacing.xl },
});
