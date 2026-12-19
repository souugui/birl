import type { AthleteId } from '../types';

export interface AthleteTheme {
  id: AthleteId;
  label: string;
  /** Main CTA button background & accessible text */
  primaryBg: string;
  primaryHover: string;
  primaryText: string;
  /** Header banner */
  headerBg: string;
  headerText: string;
  headerSubtext: string;
  /** Accent text & border on white / Alice Blue backgrounds (WCAG AA+) */
  accentText: string;
  accentBorder: string;
  /** Soft tinted surface for active set / badges */
  softBg: string;
  softText: string;
  /** Progress bar fill */
  progressFill: string;
  /** Swatch hex for icons/indicators */
  swatchHex: string;
}

export const ATHLETE_THEMES: Record<AthleteId, AthleteTheme> = {
  pai: {
    id: 'pai',
    label: 'Pai',
    primaryBg: 'bg-[#19297C]',
    primaryHover: 'hover:bg-[#111D5C] active:bg-[#111D5C]',
    primaryText: 'text-white',
    headerBg: 'bg-[#19297C]',
    headerText: 'text-white',
    headerSubtext: 'text-[#DDF0FF]',
    accentText: 'text-[#19297C]',
    accentBorder: 'border-[#19297C]',
    softBg: 'bg-[#E8EEFC]',
    softText: 'text-[#19297C]',
    progressFill: 'bg-[#19297C]',
    swatchHex: '#19297C',
  },
  mae: {
    id: 'mae',
    label: 'Mãe',
    primaryBg: 'bg-[#FE938C]',
    primaryHover: 'hover:bg-[#F57C74] active:bg-[#F57C74]',
    primaryText: 'text-[#3D0D0B]',
    headerBg: 'bg-[#FE938C]',
    headerText: 'text-[#3D0D0B]',
    headerSubtext: 'text-[#3D0D0B]/90',
    accentText: 'text-[#B53830]',
    accentBorder: 'border-[#B53830]',
    softBg: 'bg-[#FFF1F0]',
    softText: 'text-[#B53830]',
    progressFill: 'bg-[#B53830]',
    swatchHex: '#FE938C',
  },
};
