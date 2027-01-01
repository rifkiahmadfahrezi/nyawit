import type { NextConfig } from "next";

// Nilainya ditanam saat build. Tanpa cek ini build tetap sukses, lalu semua halaman error 500.
for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) {
  if (!process.env[name]) throw new Error(`${name} belum diisi, lihat apps/web/.env.example`);
}

const config: NextConfig = { transpilePackages: ["@nyawit/core", "@nyawit/data"] };

export default config;
