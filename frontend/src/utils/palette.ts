/**
 * palette.ts
 * Dynamic color palette generator from a primary hex color.
 * Generates CSS custom properties for runtime token theming.
 */

export interface ColorPalette {
  primary: string;       // Original primary hex
  primaryRgb: string;    // RGB triple for rgba/color-mix use (e.g. "166, 214, 61")
  primaryBg: string;     // ~15% opacity background
  primaryHover: string;  // Slightly lighter (brightness filter is fine)
  primaryRing: string;   // ~50% opacity for focus rings
  primaryText: string;   // Black or white depending on luminance
  primaryBorder: string; // ~30% opacity for borders
}

/**
 * Convert a hex color like "#1e4fd6" to "30, 79, 214"
 */
export function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '30, 79, 214';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

/**
 * Calculate relative luminance of a hex color (sRGB)
 * Returns a value between 0 (dark) and 1 (light)
 */
export function getLuminance(hex: string): number {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return 0;

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const rs = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
  const gs = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
  const bs = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Returns true if text on this background should be white (luminance < 0.5)
 */
export function shouldUseLightText(hex: string): boolean {
  return getLuminance(hex) < 0.5;
}

/**
 * Generate full ColorPalette from a hex string
 */
export function generatePalette(hex: string): ColorPalette {
  const rgb = hexToRgb(hex);
  const textColor = shouldUseLightText(hex) ? '#ffffff' : '#0a0f1c';

  return {
    primary: hex,
    primaryRgb: rgb,
    primaryBg: `rgba(${rgb}, 0.15)`,
    primaryHover: `rgba(${rgb}, 0.85)`,
    primaryRing: `rgba(${rgb}, 0.5)`,
    primaryText: textColor,
    primaryBorder: `rgba(${rgb}, 0.3)`,
  };
}

/**
 * Apply palette as CSS custom properties on :root
 */
export function applyPalette(hex: string): void {
  const palette = generatePalette(hex);
  const root = document.documentElement;

  root.style.setProperty('--color-primary', palette.primary);
  root.style.setProperty('--color-primary-rgb', palette.primaryRgb);
  root.style.setProperty('--color-primary-bg', palette.primaryBg);
  root.style.setProperty('--color-primary-hover', palette.primaryHover);
  root.style.setProperty('--color-primary-ring', palette.primaryRing);
  root.style.setProperty('--color-primary-text', palette.primaryText);
  root.style.setProperty('--color-primary-border', palette.primaryBorder);
}

/**
 * Reset palette to CSS variable defaults (removes inline styles)
 */
export function resetPalette(): void {
  const root = document.documentElement;
  root.style.removeProperty('--color-primary');
  root.style.removeProperty('--color-primary-rgb');
  root.style.removeProperty('--color-primary-bg');
  root.style.removeProperty('--color-primary-hover');
  root.style.removeProperty('--color-primary-ring');
  root.style.removeProperty('--color-primary-text');
  root.style.removeProperty('--color-primary-border');
  root.style.removeProperty('--logo-url');
}

/**
 * Force BatePontosApp default theme (blue #1e4fd6)
 * Used exclusively on LoginPage
 */
export function forceBatePontosDefaults(): void {
  const BATEPONTOS_PRIMARY = '#1e4fd6';
  const root = document.documentElement;
  root.style.setProperty('--color-primary', BATEPONTOS_PRIMARY);
  root.style.setProperty('--color-primary-rgb', '30, 79, 214');
  root.style.setProperty('--color-primary-bg', 'rgba(30, 79, 214, 0.15)');
  root.style.setProperty('--color-primary-hover', 'rgba(79, 140, 255, 0.9)');
  root.style.setProperty('--color-primary-ring', 'rgba(30, 79, 214, 0.45)');
  root.style.setProperty('--color-primary-text', '#ffffff');
  root.style.setProperty('--color-primary-border', 'rgba(30, 79, 214, 0.28)');
  root.style.setProperty('--logo-url', "url('/brand/svg/logo-horizontal-dark-bg.svg')");
}
