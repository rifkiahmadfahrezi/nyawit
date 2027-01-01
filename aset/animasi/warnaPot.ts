/** Warna pot sesuai varian di onboarding NYAWIT. */
export const WARNA_POT = {
  kuning: "#E8A33D",
  terakota: "#D9825F",
  biru: "#9CC7D9",
  pink: "#E7A9A0",
  hijau: "#B8D4A8",
  ungu: "#C9B8E3",
} as const;

/** Mengembalikan salinan animasi Lottie dengan warna pot baru. Simpan hasilnya di useMemo. */
export function gantiWarnaPot<T>(animasi: T, hex: string): T {
  const k = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);
  const jalan = (node: any): any => {
    if (Array.isArray(node)) return node.map(jalan);
    if (node === null || typeof node !== "object") return node;
    const hasil = Object.fromEntries(Object.entries(node).map(([key, v]) => [key, jalan(v)]));
    if (node.ty === "fl" && node.nm === "pot") hasil.c = { a: 0, k };
    return hasil;
  };
  return jalan(animasi);
}
