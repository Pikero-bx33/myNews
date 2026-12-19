import type { TextStyle } from 'react-native';

/**
 * Shared visual foundation for the light myNews interface.
 * Shared by the signed-out, onboarding and authenticated screens.
 */
export const colors = {
  brandBlack: '#111111',
  brandRed: '#DC0028',
  background: '#F8F7F5',
  surface: '#FFFFFF',
  primary: '#111111',
  primaryLight: '#303030',
  primarySoft: '#FCE9ED',
  textPrimary: '#111111',
  textSecondary: '#575757',
  textMuted: '#777777',
  iconDefault: '#575757',
  iconActive: '#DC0028',
  border: '#DAD8D5',
  success: '#10B981',
  favoriteActive: '#2563EB',
  readActive: '#15803D',
  error: '#BC0024',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: {
    color: colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: 32,
    lineHeight: 38,
  },
  screenTitle: {
    color: colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    lineHeight: 30,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    lineHeight: 26,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    color: colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodySecondary: {
    color: colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    color: colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 16,
  },
  button: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },
} satisfies Record<string, TextStyle>;
