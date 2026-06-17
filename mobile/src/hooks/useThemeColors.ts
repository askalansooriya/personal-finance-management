import { useColorScheme } from 'react-native';
import { colors } from '../theme';

/** Returns the right background / surface / text colors for the current scheme */
export function useThemeColors() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return {
    isDark,
    bg:        isDark ? colors.neutralDark : colors.neutralLight,
    card:      isDark ? colors.cardDark    : colors.white,
    text:      isDark ? colors.white       : colors.neutralDark,
    subText:   colors.neutralMed,
    border:    isDark ? '#374151'          : '#E5E7EB',
  };
}
