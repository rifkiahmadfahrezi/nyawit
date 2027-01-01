# Aturan dan data

Gabungan PRD v1 dan konsep v2. Baris yang dulu bertanda [usulan] sudah disetujui pemilik proyek pada 1 Januari 2027.

## Habit

- Tipe: `boolean`, `count`, `duration`. Tipe `count` dan `duration` punya target dan unit.
- Jadwal: harian atau hari tertentu. "N kali per minggu" tidak masuk MVP.
- Arah: `build` untuk dibangun, `avoid` untuk dikurangi.
- Habit yang dihentikan diarsipkan, dan riwayatnya tetap ada.

## Streak untuk `build`

- Dihitung dari `habit_logs`, tidak disimpan sebagai angka.
- Hari dihitung tercapai kalau nilainya mencapai target. Nilai di bawah target tampil sebagai "Sebagian".
- Hari di luar jadwal dilewati.
- Hari ini yang belum selesai tidak memutus streak.
- Hari Bebas menjaga streak tetap hidup, tetapi tidak menambah angkanya.

## Hari Bebas

- Setiap streak 7 hari memberi 1 token untuk habit itu, maksimal 2 token.
- Dipakai manual untuk hari ini, lalu hari itu dicatat dengan `status = 'freeze'`.
- Butuh internet dan tidak berlaku untuk habit `avoid`.
- Sisa token dihitung ulang dari `habit_logs`, tidak disimpan. Kolom v1 `freeze_tokens` dan `longest_streak_at_last_award` tidak dipakai, karena check-in offline yang telat masuk bisa membuat token yang sama diberikan dua kali.
- Server yang menentukan token saat Hari Bebas dipakai, bukan klien, karena check-in offline bisa masuk terlambat.

## Quick Log dan habit `avoid`

- Pengguna mengetik bebas, misalnya "makan junk food". Kalau namanya belum ada, habit `avoid` dengan jadwal `adhoc` dibuat otomatis.
- Nama yang sama digabung ke habit yang ada. Bandingkan setelah spasi dirapikan dan huruf dikecilkan.
- Kejadian kedua di hari yang sama menambah `value`, karena log unik per habit dan tanggal.
- Habit `avoid` yang sudah diarsipkan aktif lagi kalau namanya dicatat lewat Quick Log.
- Habit `avoid` tidak tampil di daftar "Hari Ini". Streak-nya adalah jumlah hari bersih sejak kejadian terakhir.

## Pengingat

- Hanya untuk habit `build` yang aktif, dan hanya muncul di Android. Jadwalnya dipasang di perangkat, tidak lewat server.
- Jamnya mengikuti jam HP. Hari bawaannya mengikuti jadwal habit, lalu disimpan sendiri. `days` kosong berarti tiap hari.
- Habit yang sudah tercapai atau Hari Bebas tidak diingatkan lagi pada hari itu. Check-in dari web baru diketahui HP setelah aplikasinya dibuka.
- Semua jadwal dihapus dari HP saat keluar akun.
- Izin alarm bersifat pilihan. Tanpa izin itu, Android boleh menunda pengingat, dan penghemat baterai di sebagian HP (terbukti di TECNO) menahannya sampai aplikasi dibuka.

## Contoh untuk unit test

Habit harian dengan target 1:

| Riwayat sampai hari ini | Streak |
| --- | --- |
| 3 hari tercapai, hari ini belum | 3 |
| 3 hari tercapai, hari ini tercapai | 4 |
| 3 hari tercapai, kemarin bolong, hari ini tercapai | 1 |
| 3 hari tercapai, kemarin Hari Bebas, hari ini tercapai | 4 |
| Jadwal Sen, Rab, Jum: Jumat dan Senin tercapai, hari ini Selasa | 2 |

Uji juga: token tidak melebihi 2, aksi dengan ID sama yang dikirim dua kali hanya dihitung sekali, dan check-in untuk kemarin yang baru masuk hari ini memperbaiki streak.

## Skema

Skema yang berlaku ada di `supabase/migrations`. Tabelnya: `profiles`, `habits`, `habit_logs`, `habit_reminders`, dan `sync_ops`.

RLS aktif di semua tabel dengan syarat `user_id = (select auth.uid())`. Klien hanya bisa membaca `habit_logs` dan `sync_ops`. Penulisannya lewat fungsi `apply_ops` (check-in, catatan, Quick Log) dan Edge Function `hari-bebas`, karena mencatat ID aksi dan mengubah `habit_logs` harus terjadi dalam satu transaksi.

Tahap pohon dan jumlah hari aktif tidak disimpan. Keduanya dihitung dari `habit_logs`.

## Aturan konflik

| Data | Aturan |
| --- | --- |
| Jumlah dan durasi | Kirim perubahannya, misalnya +1, lalu server menjumlahkan |
| Ya/tidak dan catatan | Yang terakhir diterima server dipakai |
| Habit sudah diarsipkan | Check-in tetap masuk riwayat |
| Quick Log bernama sama | Digabung ke habit yang ada |
