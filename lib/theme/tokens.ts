/**
 * Single source of truth for the two themes.
 * Dark is the page default (black sections); Paper is the white section tone,
 * applied with data-theme on a section (components/layout/tone.tsx). The CSS custom
 * properties are generated from this object, and the unit tests check WCAG
 * contrast for every text/background pairing.
 *
 * Palette: Pilo Black #0F0F0F, Electric Green #C7FF2E, Pure White
 * #FFFFFF, Charcoal #2E2E2E, Mid Gray #808080. Mid Gray only reaches 4.5:1
 * on black, so secondary text is lifted to #9A9A9A to also pass on charcoal
 * cards; #808080 stays available as a decorative `gray`.
 */
export const THEMES = ["dark", "paper"] as const;
export type ThemeName = (typeof THEMES)[number];
export const DEFAULT_THEME: ThemeName = "dark";

export const brand = {
  black: "#0F0F0F",
  green: "#C7FF2E",
  white: "#FFFFFF",
  charcoal: "#2E2E2E",
  gray: "#808080",
} as const;

export type ThemeTokens = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  /** Text-safe accent: green on dark, charcoal on paper. */
  accent: string;
  border: string;
  /** Electric Green as a fill (buttons, stickers, thread). Never text on paper. */
  fill: string;
  /** Text on top of `fill`. */
  onFill: string;
};

export const tokens: Record<ThemeName, ThemeTokens> = {
  dark: {
    background: brand.black,
    surface: brand.charcoal,
    text: brand.white,
    muted: "#9A9A9A",
    accent: brand.green,
    border: "#333333",
    fill: brand.green,
    onFill: brand.black,
  },
  paper: {
    background: brand.white,
    surface: "#F0F0F0",
    text: brand.black,
    muted: "#595959",
    accent: brand.charcoal,
    border: "#D4D4D4",
    fill: brand.green,
    onFill: brand.black,
  },
};

const VAR_NAMES: Record<keyof ThemeTokens, string> = {
  background: "--bg",
  surface: "--surface",
  text: "--ink",
  muted: "--muted",
  accent: "--accent",
  border: "--rule",
  fill: "--fill",
  onFill: "--on-fill",
};

function declarations(name: ThemeName): string {
  const t = tokens[name];
  const scheme = name === "dark" ? "dark" : "light";
  const vars = (Object.keys(VAR_NAMES) as (keyof ThemeTokens)[])
    .map((key) => `${VAR_NAMES[key]}:${t[key]};`)
    .join("");
  return `${vars}color-scheme:${scheme};`;
}

/** Black by default; white inside any data-theme="paper" band. */
export function themeCss(): string {
  return [
    `:root,[data-theme="dark"]{${declarations("dark")}}`,
    `[data-theme="paper"]{${declarations("paper")}}`,
    // The footer is white, unless the page says it ends on a white band (data-ends="white"): then it
    // turns black to keep the alternation. Only the visible page counts: after client navigations
    // Next keeps earlier pages in <main>, hidden with an inline display:none (React Activity).
    `main:has(>[data-ends="white"]:not([style*="display: none"]):not([hidden]))+footer{${declarations("dark")}}`,
  ].join("");
}

/** WCAG 2.x relative luminance and contrast ratio. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = hex.replace("#", "");
    const [r, g, bl] = [0, 2, 4].map((i) => {
      const c = parseInt(n.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
