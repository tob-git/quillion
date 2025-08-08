import { THEME } from './constants';

export const theme = THEME;

export type Theme = typeof THEME;
export type ThemeColors = keyof Theme['colors'];
export type ThemeSpacing = keyof Theme['spacing'];
export type ThemeRadii = keyof Theme['radii'];
export type ThemeTextSizes = keyof Theme['textSizes'];
