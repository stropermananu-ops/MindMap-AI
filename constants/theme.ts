// Design Tokens — MindMap AI
// Palette: Deep navy canvas + soft violet accent + warm amber emotion indicators

export const Colors = {
  // Core backgrounds
  background: {
    primary: '#0D0F14',
    secondary: '#14171F',
    card: '#1A1E2A',
    elevated: '#20263A',
    glass: 'rgba(255,255,255,0.05)',
  },

  // Brand
  brand: {
    violet: '#7C6EF5',
    violetLight: '#A89FF8',
    violetDim: 'rgba(124,110,245,0.15)',
    indigo: '#5B50D6',
  },

  // Mood spectrum (used in tracking)
  mood: {
    great: '#48D9A4',      // teal-green
    good: '#7C6EF5',       // violet
    okay: '#F5C56E',       // amber
    low: '#F58C6E',        // warm orange
    awful: '#F56E6E',      // coral red
  },

  // Semantic
  text: {
    primary: '#F0F0FA',
    secondary: '#8B90A7',
    muted: '#4A4F65',
    inverse: '#0D0F14',
  },

  border: {
    subtle: 'rgba(255,255,255,0.06)',
    default: 'rgba(255,255,255,0.10)',
    strong: 'rgba(255,255,255,0.18)',
  },

  status: {
    success: '#48D9A4',
    warning: '#F5C56E',
    error: '#F56E6E',
    info: '#6EB9F5',
  },
};

export const Typography = {
  // Display — Playfair Display (loaded via expo-font)
  display: {
    fontFamily: 'PlayfairDisplay_700Bold',
    sizes: { xl: 40, lg: 32, md: 26 },
  },
  // Body — Inter
  body: {
    fontFamily: 'Inter_400Regular',
    bold: 'Inter_600SemiBold',
    sizes: { lg: 18, md: 16, sm: 14, xs: 12 },
  },
  // Mono — for data, timestamps
  mono: {
    fontFamily: 'SpaceMono_400Regular',
    sizes: { md: 14, sm: 12 },
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const Shadow = {
  glow: {
    shadowColor: '#7C6EF5',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
};

export const MOOD_LABELS = ['Awful', 'Low', 'Okay', 'Good', 'Great'] as const;
export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type MoodLabel = typeof MOOD_LABELS[number];
