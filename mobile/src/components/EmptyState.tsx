import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { colors, fontSizes, spacing } from '../theme';

interface Props {
  icon: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, subtitle, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container} accessible accessibilityRole="text">
      <Text style={styles.icon} accessibilityLabel={icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <Button
          mode="contained"
          onPress={onAction}
          style={styles.btn}
          accessibilityLabel={actionLabel}
        >
          {actionLabel}
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: spacing.md },
  icon:      { fontSize: 52 },
  title:     { fontSize: fontSizes.h3, fontWeight: '600', color: colors.neutralDark, textAlign: 'center' },
  subtitle:  { fontSize: fontSizes.body, color: colors.neutralMed, textAlign: 'center' },
  btn:       { marginTop: spacing.sm, borderRadius: 12 },
});
