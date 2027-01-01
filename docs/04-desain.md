# Desain

Gambar ada di `desain/png`, dan HTML dengan ukuran pastinya di `desain/html`. Warna dan tipografi ada di `desain/tokens.css`. Semua layar dibuat untuk HP selebar 390 px.

Desain berasal dari v1 yang offline penuh dan tanpa akun. Pakai tata letaknya, tetapi ganti bagian di bawah ini.

## Peta layar

| Layar | Gambar | Perubahan untuk v2 |
| --- | --- | --- |
| Hari Ini | `Dashboard-Hari-Ini`, `Dashboard-Selesai`, `Dashboard-Kosong`, `Dashboard-Gelap` | Tambah Quick Log dan status offline |
| Ringkasan pohon | `Dashboard-Pohon` | 5 tahap menjadi 7, isi mengikuti keputusan 2 |
| Semua habit | `Semua-Habit` | Tambah habit `avoid` dan nonaktifkan tombol tambah saat offline |
| Buat dan edit | `Habit-Baru`, `Habit-Edit` | "Boolean" menjadi "Ya/tidak". Simpan butuh internet |
| Detail | `Detail-Habit`, `Detail-Habit-Gelap`, `Detail-Hari-Bebas` | Tombol Hari Bebas nonaktif saat offline |
| Onboarding | `Onboarding-1` sampai `Onboarding-4` | Login ditambahkan, teks di bawah diganti |
| Pengingat | `Pengingat` | Hanya Android |
| Pengaturan | `Pengaturan` | Hapus "Jalankan otomatis" dan "Pulihkan dari Backup". Tambah akun, keluar, dan hapus akun |
| Export | `Export-Data` | Hapus tautan pulihkan |
| Pulihkan | `Pulihkan-Backup`, `Pulihkan-Konfirmasi` | **Jangan dibuat** |

## Teks yang sudah salah

Kolom kanan adalah usulan.

| Layar | Teks di gambar | Ganti dengan |
| --- | --- | --- |
| Onboarding 1 | Lacak kebiasaanmu, sepenuhnya offline | Lacak kebiasaanmu, di web dan di HP |
| Onboarding 1 | Tanpa akun, tanpa server. Semua tersimpan di perangkatmu. | Lagi nggak ada sinyal? Tetap bisa check-in. |
| Onboarding 1 | Pulihkan dari backup | Sudah punya akun? Masuk |
| Onboarding 3 | Ini semua tersimpan di perangkatmu saja | Hapus |
| Export | Data kamu cuma ada di HP ini. Backup dulu sebelum ganti perangkat. | Unduh salinan datamu kapan saja. |
| Export | 38 hari lalu. Sudah waktunya backup lagi. | Hapus |
| Export | Untuk restore | Hapus |
| Pengingat | Pengingat butuh app tetap berjalan di background atau tray | Hapus |

Kalimat "Notifikasi dibuat langsung di perangkatmu, tidak lewat server" di Onboarding 4 masih benar untuk Android.

## Belum ada desainnya

Ikuti komponen di `DS-Maskot-Komponen.png`. Tunjukkan hasilnya ke pemilik proyek sebelum dianggap selesai.

- Login, daftar, dan lupa kata sandi
- Hapus akun
- Quick Log dan tampilan habit `avoid`
- Label offline, jumlah check-in tertunda, dan alasan tombol nonaktif
- Seluruh tampilan web desktop, termasuk heatmap setahun
- Kartu dan sheet pohon untuk tahap 6 dan 7

## Animasi

Daftar nama dan contoh kode ada di `aset/animasi/README.md`.

| Kejadian | Putar |
| --- | --- |
| Layar Hari Ini terbuka | `diam-N` |
| Habit mencapai target | `check-in-N`, lalu `diam-N` |
| Semua habit hari ini selesai | `merayakan-N` |
| Naik tahap | `tumbuh-N`, lalu `diam-(N+1)` |
| Konsistensi turun | `menunggu-N`, sesuai keputusan 4 |
| Token didapat atau dipakai | `hari-bebas` |
| Ada antrean, lalu terkirim | `offline`, lalu `sinkron` |
| Pohon tahap 7 diketuk 5 kali cepat | `easter-egg-gembul` dan `easter-egg-luwak` bergantian |

Jangan tampilkan tombol easter egg di aplikasi. File `.lottie` sudah dicoba di player web. **Versi JSON belum pernah dicoba di React Native**, jadi uji di HP Android asli di awal Fase 3, terutama tahap 6, tahap 7, dan easter egg.
