export type Theme = "terang" | "gelap" | "sistem";
export const THEME_KEY = "nyawit-tema";

// Dijalankan sebelum halaman tampil, supaya tema gelap tidak berkedip putih. Dipanggil lagi saat tema diganti.
export const THEME_SCRIPT = `
window.__tema = () => {
  const pilihan = localStorage.getItem("${THEME_KEY}");
  const gelap = pilihan === "gelap" || (pilihan !== "terang" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = gelap ? "dark" : "light";
};
window.__tema();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", window.__tema);
`;

export const readTheme = () => (localStorage.getItem(THEME_KEY) ?? "sistem") as Theme;

export function applyTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme);
  (window as unknown as { __tema: () => void }).__tema();
}
