// Design system - Calm dark theme for neurodivergent users
// Bleu nuit + lavande, désaturé, doux

export const colors = {
  // Backgrounds
  bg: '#0F172A',
  bgDeep: '#0A101F',
  surface: '#1E293B',
  surfaceElev: '#334155',
  surfaceMuted: 'rgba(30, 41, 59, 0.6)',

  // Borders
  border: 'rgba(148, 163, 184, 0.15)',
  borderStrong: 'rgba(148, 163, 184, 0.25)',

  // Primary - Lavande
  primary: '#A78BFA',
  primaryMuted: '#8B5CF6',
  primarySoft: 'rgba(167, 139, 250, 0.15)',

  // Text
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textFaint: '#64748B',

  // Batteries
  batterySocial: '#FDBA74',     // pêche doux
  batterySensory: '#818CF8',    // indigo doux
  batteryCognitive: '#6EE7B7',  // sauge doux
  overload: '#F472B6',          // rose doux pour surcharge

  // Tags / sentiments
  meltdown: '#F87171',
  shutdown: '#94A3B8',
  surcharge: '#FB923C',
  fatigue: '#A78BFA',
  regulation: '#6EE7B7',
  recuperation: '#7DD3FC',

  // Shutdown mode
  shutdownBg: '#020617',
  shutdownAccent: '#F472B6',

  // Timer
  timerCache: 'rgba(244, 114, 182, 0.55)', // rouge doux désaturé

  // States
  active: '#A78BFA',
  inactive: '#475569',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '500' as const, letterSpacing: 0.2 },
  h2: { fontSize: 22, fontWeight: '500' as const, letterSpacing: 0.2 },
  h3: { fontSize: 18, fontWeight: '500' as const },
  body: { fontSize: 16, fontWeight: '400' as const, letterSpacing: 0.3 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, letterSpacing: 0.3 },
  caption: { fontSize: 12, fontWeight: '400' as const, letterSpacing: 0.4 },
  display: { fontSize: 48, fontWeight: '300' as const, letterSpacing: -0.5 },
};
