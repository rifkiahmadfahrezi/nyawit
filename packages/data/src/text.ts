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
  weak_password: "Kata sandinya terlalu gampang ditebak. Coba yang lebih panjang.",
  same_password: "Itu kata sandi yang lama. Coba yang lain.",
  over_email_send_rate_limit: "Emailnya baru saja dikirim. Tunggu sebentar, lalu coba lagi.",
  over_request_rate_limit: "Terlalu banyak percobaan. Istirahat sebentar, ya.",
};
/** Pesan login untuk kode kesalahan Supabase. */
export const errorText = (code?: string) => ERRORS[code ?? ""] ?? "Ada yang nyangkut di sisi kami. Coba lagi sebentar lagi.";
