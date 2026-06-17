import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export const colors = {
  primary:     '#2563EB',
  success:     '#16A34A',
  warning:     '#D97706',
  danger:      '#DC2626',
  neutralDark: '#111827',
  neutralMed:  '#6B7280',
  neutralLight:'#F3F4F6',
  white:       '#FFFFFF',
  cardDark:    '#1F2937',
  income:      '#16A34A',
  expense:     '#DC2626',
};

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary:    colors.primary,
    background: colors.neutralLight,
    surface:    colors.white,
    error:      colors.danger,
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary:    colors.primary,
    background: colors.neutralDark,
    surface:    colors.cardDark,
    error:      colors.danger,
  },
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  xxl: 24,
  xxxl:32,
};

export const fontSizes = {
  h1:    28,
  h2:    22,
  h3:    18,
  body:  15,
  label: 12,
  micro: 11,
};

export const borderRadius = {
  sm:  8,
  md:  12,
  lg:  16,
  full: 999,
};
