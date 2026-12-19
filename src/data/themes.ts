import type { ThemeConfig, ThemeId } from '../types/study';

export const THEMES: Record<ThemeId, ThemeConfig> = {
  ocean: {
    id: 'ocean',
    name: 'Ocean Cobalt',
    subtitle: 'Sapphire Ice Glass',
    isDark: false,
    accent: '#1D61FF',
    accentStrong: '#1749CC',
    accentSoft: '#3B82F6',
    accentRgb: '29, 97, 255',
    accentGlow: 'rgba(29, 97, 255, 0.34)',
    canvas: '#F2F6FC',
    aurora1: 'rgba(29, 97, 255, 0.22)',
    aurora2: 'rgba(56, 189, 248, 0.24)',
    aurora3: 'rgba(129, 140, 248, 0.16)',
    swatchGradient: 'linear-gradient(135deg, #1D61FF 0%, #38BDF8 100%)',
    brainFilter: 'hue-rotate(0deg) saturate(1.12) contrast(1.04) drop-shadow(0 18px 28px rgba(29,97,255,0.22))',
    brainDarkFilter: 'hue-rotate(0deg) invert(0.92) hue-rotate(180deg) saturate(1.7) brightness(1.06)',
  },
  violet: {
    id: 'violet',
    name: 'Royal Violet',
    subtitle: 'Prism Amethyst',
    isDark: false,
    accent: '#6D28D9',
    accentStrong: '#5B21B6',
    accentSoft: '#8B5CF6',
    accentRgb: '109, 40, 217',
    accentGlow: 'rgba(109, 40, 217, 0.34)',
    canvas: '#F5F3FC',
    aurora1: 'rgba(109, 40, 217, 0.22)',
    aurora2: 'rgba(167, 139, 250, 0.24)',
    aurora3: 'rgba(236, 72, 153, 0.13)',
    swatchGradient: 'linear-gradient(135deg, #6D28D9 0%, #A78BFA 100%)',
    brainFilter: 'hue-rotate(38deg) saturate(1.22) contrast(1.04) drop-shadow(0 18px 28px rgba(109,40,217,0.24))',
    brainDarkFilter: 'hue-rotate(38deg) invert(0.92) hue-rotate(180deg) saturate(1.6) brightness(1.06)',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Mint',
    subtitle: 'Glacial Botanical',
    isDark: false,
    accent: '#059669',
    accentStrong: '#047857',
    accentSoft: '#10B981',
    accentRgb: '5, 150, 105',
    accentGlow: 'rgba(5, 150, 105, 0.32)',
    canvas: '#F1F9F6',
    aurora1: 'rgba(5, 150, 105, 0.22)',
    aurora2: 'rgba(45, 212, 191, 0.22)',
    aurora3: 'rgba(56, 189, 248, 0.15)',
    swatchGradient: 'linear-gradient(135deg, #059669 0%, #2DD4BF 100%)',
    brainFilter: 'hue-rotate(-55deg) saturate(1.2) contrast(1.04) drop-shadow(0 18px 28px rgba(5,150,105,0.24))',
    brainDarkFilter: 'hue-rotate(-55deg) invert(0.92) hue-rotate(180deg) saturate(1.6) brightness(1.06)',
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Rose',
    subtitle: 'Ruby Quartz',
    isDark: false,
    accent: '#E11D48',
    accentStrong: '#BE123C',
    accentSoft: '#F43F5E',
    accentRgb: '225, 29, 72',
    accentGlow: 'rgba(225, 29, 72, 0.3)',
    canvas: '#FCF3F5',
    aurora1: 'rgba(225, 29, 72, 0.2)',
    aurora2: 'rgba(251, 113, 133, 0.22)',
    aurora3: 'rgba(249, 115, 22, 0.12)',
    swatchGradient: 'linear-gradient(135deg, #E11D48 0%, #FB7185 100%)',
    brainFilter: 'hue-rotate(115deg) saturate(1.28) contrast(1.05) drop-shadow(0 18px 28px rgba(225,29,72,0.24))',
    brainDarkFilter: 'hue-rotate(115deg) invert(0.92) hue-rotate(180deg) saturate(1.6) brightness(1.06)',
  },
  amber: {
    id: 'amber',
    name: 'Golden Amber',
    subtitle: 'Solar Citrine',
    isDark: false,
    accent: '#D97706',
    accentStrong: '#B45309',
    accentSoft: '#F59E0B',
    accentRgb: '217, 119, 6',
    accentGlow: 'rgba(217, 119, 6, 0.3)',
    canvas: '#FCF8F0',
    aurora1: 'rgba(217, 119, 6, 0.2)',
    aurora2: 'rgba(251, 191, 36, 0.22)',
    aurora3: 'rgba(244, 114, 182, 0.1)',
    swatchGradient: 'linear-gradient(135deg, #D97706 0%, #FBBF24 100%)',
    brainFilter: 'hue-rotate(165deg) saturate(1.38) contrast(1.05) drop-shadow(0 18px 28px rgba(217,119,6,0.24))',
    brainDarkFilter: 'hue-rotate(165deg) invert(0.92) hue-rotate(180deg) saturate(1.6) brightness(1.06)',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Midnight Obsidian',
    subtitle: 'Dark Neon Glass',
    isDark: true,
    accent: '#38BDF8',
    accentStrong: '#0284C7',
    accentSoft: '#60A5FA',
    accentRgb: '56, 189, 248',
    accentGlow: 'rgba(56, 189, 248, 0.38)',
    canvas: '#050814',
    aurora1: 'rgba(56, 189, 248, 0.22)',
    aurora2: 'rgba(139, 92, 246, 0.24)',
    aurora3: 'rgba(29, 97, 255, 0.18)',
    swatchGradient: 'linear-gradient(135deg, #050814 0%, #1D61FF 52%, #38BDF8 100%)',
    brainFilter: 'hue-rotate(0deg) saturate(1.2)',
    brainDarkFilter: 'invert(0.94) hue-rotate(182deg) saturate(1.9) brightness(1.1) contrast(1.16) drop-shadow(0 0 28px rgba(56,189,248,0.52))',
  },
};

export const THEME_LIST: ThemeConfig[] = [
  THEMES.ocean,
  THEMES.violet,
  THEMES.emerald,
  THEMES.crimson,
  THEMES.amber,
  THEMES.obsidian,
];

export function applyThemeToDocument(themeId: ThemeId) {
  const theme = THEMES[themeId] ?? THEMES.ocean;
  const root = document.documentElement;
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-strong', theme.accentStrong);
  root.style.setProperty('--accent-soft', theme.accentSoft);
  root.style.setProperty('--accent-rgb', theme.accentRgb);
  root.style.setProperty('--accent-glow', theme.accentGlow);
  root.style.setProperty('--canvas', theme.canvas);
  root.style.setProperty('--aurora-1', theme.aurora1);
  root.style.setProperty('--aurora-2', theme.aurora2);
  root.style.setProperty('--aurora-3', theme.aurora3);

  if (theme.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.isDark ? '#050814' : theme.accent);
  }
}
