import { useColorScheme } from 'react-native';
import { colors, ThemeColors } from './colors';
import { typography, spacing, radius } from './typography';

export { colors, typography, spacing, radius };
export type { ThemeColors };

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const c: ThemeColors = isDark ? colors.dark : colors.light;

  return { colors: c, typography, spacing, radius, isDark };
}
