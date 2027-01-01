import { STAGE_NAMES } from "@nyawit/core";

/** Kalimat di lembar pohon untuk tahap 1 sampai 7. */
export const STAGE_TEXT = [
  "Masih bibit, masih lucu-lucunya. Satu hari aktif sudah bikin dia senang.",
  "Mulai berdaun. Nggak usah buru-buru, sawit juga nggak buru-buru.",
  "Pelan-pelan tapi stabil. Terus begini, pohonmu bisa mulai berbuah.",
  "Sudah berbuah. Ternyata telaten ada hasilnya.",
  "Rimbun dan lebat. Tetangga mulai nanya pupuknya apa.",
  "Sudah dewasa. Potnya mulai sesak, tapi dia nggak ngeluh.",
  "Sudah jadi sawit besar. Duduk dulu di bawahnya, kamu pantas ngadem.",
];

export function stageHint(stage: number, daysToNext: number | null): string {
  return daysToNext === null ? "Tahap paling tinggi. Mantap." : `${daysToNext} hari aktif lagi jadi ${STAGE_NAMES[stage]!.toLowerCase()}`;
}

const ERRORS: Record<string, string> = {
  invalid_credentials: "Email atau kata sandinya belum cocok.",
  email_not_confirmed: "Emailmu belum dikonfirmasi. Cek kotak masuk dulu, ya.",
  user_already_exists: "Email ini sudah terdaftar. Masuk saja, atau pakai Lupa kata sandi kalau lupa.",
  weak_password: "Kata sandinya terlalu gampang ditebak. Coba yang lebih panjang.",
  same_password: "Itu kata sandi yang lama. Coba yang lain.",
  over_email_send_rate_limit: "Emailnya baru saja dikirim. Tunggu sebentar, lalu coba lagi.",
  over_request_rate_limit: "Terlalu banyak percobaan. Istirahat sebentar, ya.",
};
/** Pesan login untuk kode kesalahan Supabase. */
export const errorText = (code?: string) => ERRORS[code ?? ""] ?? "Ada yang nyangkut di sisi kami. Coba lagi sebentar lagi.";

/** Ide habit pertama di layar Hari Ini yang masih kosong. */
export const HABIT_IDEAS = ["Minum air putih", "Jalan 15 menit", "Tidur lebih awal"];

export const ONBOARDING_STEPS = [
  { title: "Buat habit apa saja", text: "Minum air, baca buku, olahraga, atau kebiasaan barumu sendiri." },
  { title: "Tandai tiap hari", text: "Satu ketukan cukup. Lewat sehari pun tidak apa-apa." },
  { title: "Lihat progresmu", text: "Kalender, streak, dan pohonmu menunjukkan seberapa jauh kamu sudah jalan." },
] as const;

export const THEME_OPTIONS = [["terang", "Terang"], ["gelap", "Gelap"], ["sistem", "Ikuti Sistem"]] as const;
export type Theme = (typeof THEME_OPTIONS)[number][0];

export const QUICK_LOG_HINT = "Buat kebiasaan yang mau kamu kurangi. Catat aja, nggak ada yang marah.";
export const EXPORT_OPTIONS = {
  json: "Satu file berisi profil, semua habit, riwayat, dan pengingat.",
  csv: "Riwayat satu habit, untuk dilihat di spreadsheet.",
} as const;
export const DELETE_WARNING =
  "Akun, semua habit, riwayat, dan pohonmu akan terhapus permanen, di web dan di HP. Ini tidak bisa dibatalkan. Kalau mau simpan salinan, export dulu datamu.";
