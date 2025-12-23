import { useTheme } from '@/contexts/ThemeContext';
import Colors from '@/constants/colors';

export function useThemeColors() {
  const { theme } = useTheme();
  return Colors[theme];
}
