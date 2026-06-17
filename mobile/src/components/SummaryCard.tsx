import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontSizes, spacing, borderRadius } from '../theme';

interface Props {
  label: string;
  value: string;
  valueColor?: string;
  icon?: string;
  bgColor?: string;
}

export function SummaryCard({ label, value, valueColor, icon, bgColor }: Props) {
  return (
    <View
      style={[styles.card, bgColor ? { backgroundColor: bgColor } : undefined]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label}: ${value}`}
    >
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, valueColor ? { color: valueColor } : undefined]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card:  {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  icon:  { fontSize: 20 },
  label: { fontSize: fontSizes.label, color: colors.neutralMed, textAlign: 'center' },
  value: { fontSize: fontSizes.body, fontWeight: '700', color: colors.neutralDark, textAlign: 'center' },
});
