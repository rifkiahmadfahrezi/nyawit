# NYAWIT v2: konsep web dan Android

> Salinan dokumen konsep per 1 Januari 2027. Next.js, Expo, dan Supabase di sini masih usulan, lihat `docs/02-keputusan-terbuka.md`.

1 Jan 2027 · @rifki

NYAWIT (Nudge Your Aim, Win It Today) adalah habit tracker dengan akun, tersedia sebagai website dan aplikasi Android. Server menyimpan data utama. Saat internet putus, pengguna tetap bisa melihat habit hari ini dan check-in, lalu datanya terkirim begitu online.

## Perubahan dari v1

Dari desktop lokal tanpa akun, NYAWIT menjadi layanan online dengan dua aplikasi.

| Aspek | v1 | v2 |
| --- | --- | --- |
| Platform | Desktop (Tauri) | Website dan Android (React Native) |
| Data utama | SQLite di perangkat | Database di server |
| Internet | Tidak pernah dibutuhkan | Dibutuhkan, kecuali untuk fitur harian |
| Akun | Tidak ada | Wajib, supaya data web dan Android sama |
| Pindah perangkat | Export lalu import manual | Login |
| Pengingat | Scheduler Rust, aplikasi harus tetap jalan | Notifikasi terjadwal di Android |
| Privasi | Data tidak keluar dari perangkat | Data tersimpan di server, pengguna bisa export dan hapus akun |

Brand tetap berdiri sendiri, terpisah dari nekode. Nadanya juga tetap: tenang, agak nyeleneh, dan tidak membuat pengguna merasa bersalah saat bolong sehari.

## Fitur MVP

Android dipakai untuk check-in cepat dan pengingat. Web dipakai untuk mengatur habit dan melihat riwayat di layar lebar.

| Fitur | Web | Android |
| --- | --- | --- |
| Login email dan Google | Ya | Ya |
| Onboarding: nama dan varian pohon sawit | Ya | Ya |
| Habit tipe ya/tidak, jumlah, dan durasi | Ya | Ya |
| Jadwal harian atau hari tertentu | Ya | Ya |
| Quick Log: ketik bebas untuk kebiasaan yang ingin dikurangi | Ya | Ya |
| Streak dan Hari Bebas | Ya | Ya |
| Growth Tree: pohon sawit 7 tahap, dari bibit sampai sawit besar | Ya | Ya |
| Heatmap riwayat | Setahun penuh | Per bulan |
| Pengingat | Tidak | Ya |
| Export data dan hapus akun | Ya | Ya |

Hari Bebas memakai aturan v1: streak 7 hari memberi 1 token per habit, maksimal 2 token, dan dipakai manual.

Yang ditunda: iOS, fitur sosial, integrasi kalender, widget home screen, dan pengingat di web.

## Batas offline

Hanya aktivitas harian yang jalan tanpa internet. Perubahan struktur data wajib online, supaya konflik antarperangkat tetap sedikit.

| Aktivitas | Tanpa internet |
| --- | --- |
| Membuka habit hari ini | Bisa, dari data terakhir |
| Check-in, ubah jumlah, tulis catatan | Bisa, masuk antrean |
| Quick Log | Bisa, masuk antrean |
| Melihat riwayat | 90 hari terakhir |
| Menerima pengingat di Android | Bisa |
| Membuat, mengubah, atau mengarsipkan habit | Tidak |
| Memakai token Hari Bebas | Tidak |
| Login pertama, export, hapus akun | Tidak |

Saat offline, aplikasi menampilkan label “Offline” dan jumlah check-in yang belum terkirim. Tombol yang butuh internet dinonaktifkan dan diberi alasan singkat.

## Arsitektur

Tampilan web dan Android dibuat terpisah, tetapi aturan habit ditulis sekali di satu paket bersama.

*Diagram: Web dan Android memakai satu aturan dan satu server (arsitektur NYAWIT v2)*

Website · Next.js dengan komponen nekode/ui · Cache dan antrean di IndexedDB · Tanpa pengingat di MVP\
Aplikasi Android · React Native dengan Expo · Cache dan antrean di SQLite · Pengingat dijadwalkan di perangkat\
Paket bersama TypeScript · Tipe data, validasi, hitungan streak, aturan antrean\
kirim antrean, lalu ambil data terbaru\
Supabase: sumber data utama · Auth · Login email dan Google · Fungsi sinkronisasi · Proses tiap antrean satu kali · Postgres · Dikunci per pengguna (RLS)

Kode disimpan dalam satu monorepo: `apps/web`, `apps/mobile`, dan `packages/core`. Komponen nekode/ui hanya bisa dipakai di web karena berbasis shadcn/ui. Android memakai token warna dan tipografi yang sama dengan komponen React Native sendiri.

Web memakai IndexedDB karena dukungan web [expo-sqlite](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite.md) tercatat masih alpha di dokumentasi SDK 57.

## Sinkronisasi dan data

Setiap check-in langsung tampil di layar, lalu dikirim ke server lewat antrean.

1. Aplikasi menyimpan aksi ke antrean lokal dengan ID unik dan tanggal lokal pengguna.
2. Saat online, antrean dikirim sesuai urutan.
3. Server memproses tiap ID satu kali, jadi pengiriman ulang tidak menggandakan data.
4. Aplikasi menghapus aksi yang sudah diterima, lalu mengambil data terbaru.

Aturan saat web dan Android mengubah hari yang sama:

- **Jumlah dan durasi:** yang dikirim adalah perubahannya, misalnya +1 gelas, sehingga input dari kedua perangkat dijumlahkan.
- **Ya/tidak dan catatan:** perubahan yang terakhir diterima server yang dipakai.
- **Habit sudah diarsipkan:** check-in tetap masuk ke riwayat.
- **Quick Log dengan nama yang sama:** digabung ke habit yang sudah ada.

Tabel v1 tetap dipakai dengan penyesuaian ini:

| Tabel | Perubahan |
| --- | --- |
| `profiles` | Baru: nama, varian sawit, zona waktu |
| `habits` | Tambah `user_id` dan `updated_at` |
| `habit_logs` | Tambah `user_id` dan `updated_at`; tetap unik per habit dan tanggal |
| `habit_reminders` | Tambah `user_id` |
| `sync_ops` | Baru: ID aksi yang sudah diproses server |

Tanggal tetap disimpan sebagai `YYYY-MM-DD`. Streak dihitung dari `habit_logs`, tidak disimpan terpisah, supaya check-in yang terlambat masuk tetap terhitung benar.

## Desain yang dipakai lagi

Sebagian besar layar di [NYAWIT — Mobile Screens](https://claude.ai/artifact/MBYYsAYZ23Tr7A3fiuRD6X) bisa langsung menjadi dasar versi Android.

| Layar v1 | Di v2 |
| --- | --- |
| Fondasi, maskot, dan komponen | Dipakai |
| Dashboard: kosong, selesai, pohon, mode gelap | Dipakai, tambah label offline |
| Semua habit, habit baru, edit, detail, Hari Bebas | Dipakai |
| Onboarding 4 langkah | Dipakai, tambah login |
| Pengingat dan Pengaturan | Disesuaikan: opsi khusus desktop dihapus, menu akun ditambah |
| Export data | Dipakai |
| Pulihkan backup | Tidak dipakai, data kembali lewat login |

Yang belum ada: layar login, hapus akun, status offline, dan seluruh tampilan web desktop.

## Urutan pengerjaan

Web online dikerjakan lebih dulu, karena aturan habit bisa diuji di sana sebelum ada urusan offline dan Play Store.

1. **Fondasi.** Monorepo, skema database, login, dan paket bersama. Selesai saat hitungan streak dan Hari Bebas lolos unit test.
2. **Web online.** Semua fitur web di MVP. Selesai saat kamu memakainya sendiri setiap hari.
3. **Android online.** Login, habit hari ini, check-in, riwayat, dan pengingat. Selesai saat data web dan Android selalu sama.
4. **Dukungan offline.** Cache dan antrean di kedua aplikasi. Selesai saat check-in dalam mode pesawat masuk tepat satu kali setelah online.
5. **Rilis.** Kebijakan privasi, hapus akun, closed test, lalu produksi.

Dua syarat Google Play yang memengaruhi fase rilis:

- Akun developer personal yang dibuat setelah 13 November 2023 wajib menjalankan [closed test](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) dengan minimal 12 tester selama 14 hari berturut-turut.
- Aplikasi dengan pendaftaran akun wajib menyediakan [penghapusan akun](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) di dalam aplikasi dan lewat tautan web.

## Risiko dan keputusan terbuka

Risiko terbesar adalah tumpang tindih dengan Chadly, yang juga habit tracker berbasis web dengan Supabase dan check-in offline.

| Aspek | NYAWIT | Chadly |
| --- | --- | --- |
| Rasa | Tenang, merawat pohon | Kompetitif, mengejar Ghost |
| Nilai utama | Mencatat cepat dan mengurangi kebiasaan buruk | Mengalahkan minggu terbaik sendiri |
| Platform awal | Web dan Android | Web saja |

Yang perlu diputuskan:

- [ ] NYAWIT atau Chadly yang dikerjakan lebih dulu?
- [ ] Apakah aturan antrean offline dibagi ke kedua proyek?
- [ ] Supabase dipakai untuk NYAWIT? Rancangan ini mengasumsikan ya.
- [ ] Apakah riwayat offline 90 hari cukup?
