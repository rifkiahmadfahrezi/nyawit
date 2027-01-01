import type { Theme } from "@nyawit/data";
import { Appearance, useColorScheme } from "react-native";

// Nilainya sama dengan desain/tokens.css dan apps/web/app/globals.css.
const light = {
  primary: "#3E7A4C", onPrimary: "#FFFFFF", primaryDark: "#2C5A38", tint: "#E4EEDF", tintBorder: "#CFE0C9",
  accent: "#E8A33D", accentTint: "#FBEBC8", accentBorder: "#F0D9A0",
  background: "#F8F7EF", surface: "#FFFFFF", text: "#232620", muted: "#5E6758", border: "#E4E2D4",
  track: "#EAE8DA", bar: "#3E7A4C", ring: "#9AA093", freeze: "#D3E8F3", freezeText: "#2C6C8E", danger: "#A4402C", dangerTint: "#F8DFD7",
  accentText: "#7A4E0A", done: "#3E7A4C", onDone: "#FFFFFF", partial: "#B5D3B9",
  tones: {
    hijau: { fg: "#2C5A38", bg: "#E1EDDC" }, biru: { fg: "#2F6F94", bg: "#DCEBF4" }, kuning: { fg: "#8A5A0B", bg: "#FAE9C6" },
    merah: { fg: "#A4402C", bg: "#F8DFD7" }, ungu: { fg: "#6B4A9A", bg: "#E8E0F2" },
  } as Record<string, { fg: string; bg: string }>,
};
const dark: typeof light = {
  primary: "#4C9A5E", onPrimary: "#0F1A12", primaryDark: "#9AD3A6", tint: "#2A3B2E", tintBorder: "#3A5140",
  accent: "#F0C070", accentTint: "#41341A", accentBorder: "#5C4A24",
  background: "#1B211C", surface: "#232A24", text: "#EDECE2", muted: "#A6AFA0", border: "#343D35",
  track: "#2E362F", bar: "#6DBB7E", ring: "#6B766A", freeze: "#263F4E", freezeText: "#8CC6E4", danger: "#F09482", dangerTint: "#432A24",
  accentText: "#F0C070", done: "#4C9A5E", onDone: "#0F1A12", partial: "#4A7A55",
  tones: {
    hijau: { fg: "#9AD3A6", bg: "#2F4535" }, biru: { fg: "#8CC6E4", bg: "#233B49" }, kuning: { fg: "#F0C070", bg: "#41341A" },
    merah: { fg: "#F09482", bg: "#432A24" }, ungu: { fg: "#BBA2E4", bg: "#332B45" },
  },
};

/** Titik pilihan warna, sama untuk tema terang dan gelap. */
export const TONE_DOTS = { hijau: "#3E7A4C", biru: "#4A90BF", kuning: "#E8A33D", merah: "#D9634F", ungu: "#8B68BD" } as const;

export const useTheme = () => (useColorScheme() === "dark" ? dark : light);
export const useTone = (color: string | null) => {
  const { tones } = useTheme();
  return tones[color ?? "hijau"] ?? tones.hijau!;
};

const THEME_KEY = "nyawit-tema";
const SCHEMES = { terang: "light", gelap: "dark", sistem: "unspecified" } as const;

/** Tema pilihan pengguna di HP ini. `localStorage` dipasang oleh supabase.ts. */
export const readTheme = (): Theme => {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === "terang" || saved === "gelap" ? saved : "sistem";
};
export function applyTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme);
  Appearance.setColorScheme(SCHEMES[theme]);
}
