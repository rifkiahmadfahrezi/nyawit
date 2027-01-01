# NYAWIT

NYAWIT (Nudge Your Aim, Win It Today) adalah habit tracker untuk web dan Android dengan maskot pohon sawit yang tumbuh. Status: Fase 3, lihat `docs/05-rencana-kerja.md`.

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
| `pnpm test` | Unit test aturan habit |
| `pnpm test:db` | Test penguncian data dan fungsi server, butuh Supabase lokal |
| `pnpm typecheck` | Cek tipe semua paket |

## Deploy

Produksi: https://nyawit.rifkiaf.com, dengan proyek Supabase `ilfvmacdizeigngalsrv` (Singapura).

| Yang berubah | Perintah |
| --- | --- |
| Web | `pnpm --filter web run deploy`, butuh `apps/web/.env.deploy` dan `wrangler login` |
| APK uji | Otomatis di GitHub Actions setiap push, atau `pnpm --filter mobile run apk` dengan `apps/mobile/.env.deploy` |
| Skema | `pnpm supabase db push --remote=ilfvmacdizeigngalsrv` |
| Fungsi Hari Bebas, termasuk saat aturan di `packages/core` berubah | `pnpm supabase functions deploy hari-bebas --remote=ilfvmacdizeigngalsrv --use-api` |
| Setelan login di `supabase/config.toml` | `pnpm supabase config push --remote=ilfvmacdizeigngalsrv` |

Kalau web dan skema berubah bersamaan, kirim skemanya dulu.

## Isi

| Lokasi | Isi |
| --- | --- |
| `AGENTS.md` | Aturan untuk agent. `CLAUDE.md` hanya menunjuk ke file ini |
| `apps/web` | Website, Next.js |
| `apps/mobile` | Aplikasi Android, Expo |
| `packages/core` | Aturan habit bersama dan unit test |
| `packages/data` | Muat data dan antrean aksi, dipakai web dan Android |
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
