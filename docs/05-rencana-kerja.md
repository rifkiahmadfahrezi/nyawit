# Rencana kerja

Satu fase satu waktu. Web lebih dulu, karena aturan habit bisa diuji di sana sebelum ada urusan offline dan Play Store.

## Fase 1: Fondasi

- [x] Keputusan 1, 2, dan 3 terjawab
- [x] Monorepo: `apps/web`, `apps/mobile`, `packages/core`
- [x] Migrasi database dan penguncian data per pengguna
- [x] Login email di web
- [ ] Login Google di web: kodenya ada, tinggal diuji dengan OAuth client asli
- [x] `packages/core`: tipe, validasi, streak, Hari Bebas, tahap pohon

**Selesai saat** contoh di `docs/03-aturan-dan-data.md` lolos unit test, dan pengguna A terbukti tidak bisa membaca data pengguna B.

## Fase 2: Web online

- [x] Onboarding: nama dan warna pot
- [x] Fungsi server untuk aksi check-in, Quick Log, dan Hari Bebas
- [x] Hari Ini: check-in, tambah jumlah, timer durasi, catatan, Quick Log
- [x] Buat, edit, urutkan, arsipkan habit
- [x] Detail: streak, Hari Bebas, heatmap setahun
- [x] Pohon 7 tahap dengan animasi
- [x] Tema terang dan gelap, export data, hapus akun

**Selesai saat** pemilik proyek bisa memakainya setiap hari.

## Fase 3: Android online

- [x] Uji animasi di HP asli sebelum membuat layar lain
- [x] Login, Hari Ini, check-in, habit, heatmap per bulan
- [x] Onboarding, Hari Bebas, Quick Log, export, dan hapus akun
- [x] Pengingat terjadwal di perangkat, termasuk alur izin notifikasi

**Selesai saat** data di web dan Android selalu sama.

## Fase 4: Dukungan offline

- [ ] Cache hari ini dan riwayat sesuai keputusan 7
- [ ] Antrean aksi di IndexedDB (web) dan SQLite (Android)
- [ ] Label offline, jumlah tertunda, dan tombol nonaktif

**Selesai saat** check-in dalam mode pesawat masuk tepat satu kali setelah online, termasuk kalau aplikasi ditutup sebelum sempat mengirim.

## Fase 5: Rilis

- [ ] Kebijakan privasi
- [ ] Hapus akun di aplikasi dan lewat tautan web (syarat Google Play)
- [ ] Closed test minimal 12 tester selama 14 hari berturut-turut, kalau akun developer personal dibuat setelah 13 November 2023
- [ ] Rilis produksi

Cek ulang syarat Google Play sebelum fase ini, karena bisa berubah.

## Di luar MVP

iOS, fitur sosial, integrasi kalender, widget home screen, pengingat di web, frekuensi N kali per minggu, statistik lanjutan, dan pengelompokan habit.
