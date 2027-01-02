# NYAWIT

**Nudge Your Aim, Win It Today.** Habit tracker untuk web dan Android, ditemani pohon sawit yang tumbuh setiap kali kamu punya hari aktif. Bolong sehari? Pohonnya tidak ngambek.

![Tujuh tahap maskot NYAWIT, dari bibit di pot sampai sawit besar yang berbuah lebat](docs/gambar/maskot.png)

Coba di **https://nyawit.rifkiaf.com**. Aplikasi Android masih versi uji, belum ada di Play Store.

## Yang sudah bisa

- **Check-in harian:** sekali ketuk, hitung jumlah, atau pakai timer durasi.
- **Pohon 7 tahap:** tumbuh dari total hari aktif, dan tidak pernah menyusut karena bolong.
- **Streak dan Hari Bebas:** token untuk hari libur, supaya streak tetap aman.
- **Quick Log:** catat kebiasaan yang mau dikurangi, tanpa dihakimi.
- **Riwayat:** heatmap setahun di web dan per bulan di Android.
- **Pengingat:** notifikasi terjadwal per habit, khusus Android.
- **Datamu milikmu:** export ke JSON atau CSV, dan hapus akun kapan saja.

Dukungan offline menyusul di Fase 4. Rencana lengkapnya ada di [`docs/05-rencana-kerja.md`](docs/05-rencana-kerja.md).

## Teknologi

Next.js di Cloudflare Workers, Expo (React Native), dan Supabase, dalam satu monorepo pnpm.

## Menjalankan di lokal

Butuh Node 22.18 ke atas, pnpm, dan Docker.

1. `pnpm install`
2. Salin `supabase/.env.example` ke `supabase/.env`. Login email tetap jalan walau nilai Google belum asli.
3. `pnpm supabase start`
4. Salin `apps/web/.env.example` ke `apps/web/.env.local`, lalu isi kuncinya dari `pnpm supabase status`.
5. `pnpm dev`, lalu buka http://localhost:3000. Email konfirmasi lokal masuk ke http://localhost:56324.

Untuk Android, colok HP dengan USB debugging menyala dan pasang Android SDK:

1. Salin `apps/mobile/.env.example` ke `apps/mobile/.env.local`, lalu isi kuncinya.
2. `adb reverse tcp:56321 tcp:56321`, supaya HP bisa membuka Supabase di laptop.
3. `pnpm --filter mobile android`

| Perintah | Guna |
| --- | --- |
| `pnpm test` | Unit test aturan habit dan lapisan data |
| `pnpm test:db` | Test penguncian data dan fungsi server, butuh Supabase lokal |
| `pnpm typecheck` | Cek tipe semua paket |

## Deploy

Produksi: https://nyawit.rifkiaf.com, dengan proyek Supabase `ilfvmacdizeigngalsrv` (Singapura).

| Yang berubah | Perintah |
| --- | --- |
| Web | Otomatis lewat Cloudflare Workers Builds setiap merge ke `main` |
| APK uji | Otomatis di GitHub Actions saat kode Android atau paket bersama berubah, atau `pnpm --filter mobile run apk` dengan `apps/mobile/.env.deploy` |
| Skema | `pnpm supabase db push --remote=ilfvmacdizeigngalsrv` |
| Fungsi Hari Bebas, termasuk saat aturan di `packages/core` berubah | `pnpm supabase functions deploy hari-bebas --remote=ilfvmacdizeigngalsrv --use-api` |
| Setelan login di `supabase/config.toml` | `pnpm supabase config push --remote=ilfvmacdizeigngalsrv` |

Kalau web dan skema berubah bersamaan, kirim skemanya dulu, sebelum merge ke `main`.

Perubahan masuk ke `main` lewat PR. Branch lain mendapat pratinjau web sendiri, tetapi pratinjau memakai database produksi. Variabel `NEXT_PUBLIC_*` untuk build diisi di Cloudflare, bagian Builds. Untuk keadaan darurat, web bisa dikirim dari laptop dengan `pnpm --filter web run deploy`, yang butuh `apps/web/.env.deploy` dan `wrangler login`.

## Isi

| Lokasi | Isi |
| --- | --- |
| `AGENTS.md` | Aturan untuk agent. `CLAUDE.md` hanya menunjuk ke file ini |
| `apps/web` | Website, Next.js |
| `apps/mobile` | Aplikasi Android, Expo |
| `packages/core` | Aturan habit bersama dan unit test |
| `packages/data` | Muat data, antrean aksi, pengingat, dan teks, dipakai web dan Android |
| `supabase` | Migrasi database, fungsi server, dan test |
| `docs/01-konsep-v2.md` | Konsep produk, fitur MVP, batas offline, sinkronisasi |
| `docs/02-keputusan-terbuka.md` | Yang belum kamu putuskan, dengan usulan |
| `docs/03-aturan-dan-data.md` | Streak, Hari Bebas, Quick Log, dan skema data |
| `docs/04-desain.md` | Peta layar, teks yang harus diganti, layar yang belum ada |
| `docs/05-rencana-kerja.md` | Lima fase dengan syarat selesai |
| `docs/referensi/prd-v1-usang.md` | PRD versi desktop. Hanya untuk referensi |
| `desain/png`, `desain/html` | 20 layar dan 2 lembar sistem desain |
| `desain/tokens.css` | Warna, radius, dan tipografi terang dan gelap |
| `aset/animasi` | 39 animasi: `.lottie` untuk web, JSON untuk React Native |
| `aset/maskot-svg` | Maskot diam tahap 1 sampai 5 |
| `aset/preview/index.html` | Buka di browser untuk mencoba semua animasi |
