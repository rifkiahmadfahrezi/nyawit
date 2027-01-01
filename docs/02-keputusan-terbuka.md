# Keputusan terbuka

Isi kolom jawaban setelah diputuskan pemilik proyek. Baris tanpa jawaban masih terbuka.

| No | Keputusan | Usulan | Dibutuhkan | Jawaban |
| --- | --- | --- | --- | --- |
| 1 | Stack web, Android, dan server | Next.js, Expo, Supabase, dalam satu monorepo | Sebelum Fase 1 | Sesuai usulan (1 Jan 2027) |
| 2 | Kapan pohon naik tahap | Total hari aktif: 3, 10, 25, 50, 100, 200 untuk tahap 2 sampai 7 | Fase 1 | Sesuai usulan (1 Jan 2027) |
| 3 | Arti "hari aktif" | Minimal satu habit mencapai target pada tanggal itu | Fase 1 | Sesuai usulan (1 Jan 2027) |
| 4 | Kapan maskot memakai pose menunggu | Tidak ada habit tercapai selama 2 hari terjadwal | Fase 2 | Sesuai usulan (1 Jan 2027) |
| 5 | Komponen nekode/ui di web | Dipakai kalau paketnya bisa diakses. Kalau tidak, shadcn/ui biasa | Fase 2 | Sesuai usulan (1 Jan 2027) |
| 6 | Isi export | JSON penuh dan CSV per habit, seperti di desain | Fase 2 | Sesuai usulan (1 Jan 2027) |
| 7 | Riwayat offline | 90 hari terakhir | Fase 4 | |
| 8 | Aturan antrean offline dibagi dengan Chadly | Tidak dulu, supaya NYAWIT bisa rilis sendiri | Fase 4 | |

Konsep v2 juga menanyakan apakah NYAWIT atau Chadly yang dikerjakan lebih dulu. Paket ini dibuat untuk mulai dari NYAWIT.

## Kenapa nomor 2 penting

Desain dan usulan terbaru memakai aturan yang berbeda:

- **Desain v1:** tahap mengikuti konsistensi 30 hari terakhir, misalnya 68% berarti Pohon muda. Pohon bisa turun tahap.
- **Usulan terbaru:** tahap mengikuti total hari aktif. Pohon tidak pernah turun, sehingga cocok dengan nada yang tidak menyalahkan.

Kalau usulan terbaru dipakai, persentase 30 hari tetap tampil sebagai angka, tetapi tidak menentukan tahap. Kartu dan sheet pohon di desain perlu menunjukkan sisa hari ke tahap berikutnya.
