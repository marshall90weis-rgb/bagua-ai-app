import { PixelRatio } from 'react-native';

// Cap at 1.3x to prevent extreme font sizes breaking layouts.
// React Native Text components respect this via allowFontScaling (default true).
const MAX_SCALE = 1.3;
const fontScale = Math.min(PixelRatio.getFontScale(), MAX_SCALE);

/** Scale a font size for system Dynamic Type support, capped at 1.3× */
export function sp(size: number): number {
  return Math.round(size * fontScale);
}
