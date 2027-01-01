# Panduan agent: NYAWIT

Habit tracker dengan akun, untuk web dan Android. Server menyimpan data utama, aktivitas harian tetap jalan saat offline.

## Urutan kebenaran

Kalau dua sumber bertentangan, ikuti yang lebih atas:

1. Jawaban pemilik proyek di percakapan, lalu `docs/02-keputusan-terbuka.md`
2. `docs/01-konsep-v2.md` dan `docs/03-aturan-dan-data.md`
3. `docs/04-desain.md`
4. Gambar di `desain/`. Desain dibuat untuk v1, jadi sebagian teksnya sudah salah
5. `docs/referensi/prd-v1-usang.md`. Jangan ambil stack atau prinsip local-first dari sini

## Sudah ditetapkan

- Dua aplikasi: website dan Android dengan React Native
- Offline support, **bukan** offline-first
- Maskot punya 7 tahap, dengan animasi di `aset/animasi`
- Easter egg di tahap 7: `easter-egg-gembul` dan `easter-egg-luwak`
- Stack: Next.js, Expo, dan Supabase dalam satu monorepo pnpm
- Ikon: Hugeicons (`@hugeicons/core-free-icons`), menggantikan gambar ikon di `desain/`
- Ambang naik tahap dan arti hari aktif, lihat `docs/02-keputusan-terbuka.md`

Jangan mengarang jawaban untuk keputusan yang masih terbuka: tanyakan saat fasenya membutuhkan.

## Aturan kerja

- Kerjakan satu fase dari `docs/05-rencana-kerja.md` dalam satu waktu. Berhenti dan laporkan setelah syarat selesainya terpenuhi.
- Aturan habit (streak, token, tahap pohon, antrean) ditulis sekali di `packages/core` sebagai fungsi murni dengan unit test. Jangan ditulis ulang di aplikasi.
- Muat data, antrean aksi, timer, dan teks yang dipakai web dan Android ditulis sekali di `packages/data`, tanpa React.
- Tanggal habit adalah string `YYYY-MM-DD` menurut zona waktu pengguna. Jangan menurunkannya dari timestamp UTC.
- Setiap aksi offline punya ID unik, dan server memprosesnya tepat satu kali.
- Semua tabel milik pengguna harus terkunci per pengguna di database, dan ada test bahwa pengguna A tidak bisa membaca data pengguna B.
- Kunci rahasia tidak pernah masuk ke kode klien atau git. Sediakan `.env.example`.
- Cek versi paket terbaru sebelum memasang. Untuk paket native di Expo, pakai `npx expo install`, karena versinya harus cocok dengan SDK.
- Jangan mengubah isi `aset/animasi/json` dan `aset/animasi/lottie`. Salin ke folder publik aplikasi.

## Bahasa dan rasa

- Teks aplikasi berbahasa Indonesia santai dengan "kamu": tenang, agak nyeleneh, tidak menyalahkan saat pengguna bolong.
- Ikuti setelan kurangi animasi di perangkat: tampilkan frame pertama `diam-N` tanpa autoplay.
- Target sentuh minimal 44 px. Status tidak boleh dibedakan hanya dengan warna.
- NYAWIT adalah brand sendiri. Jangan menampilkan nama nekode di aplikasi.
