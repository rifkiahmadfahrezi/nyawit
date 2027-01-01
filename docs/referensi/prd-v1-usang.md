# PRD - NYAWIT (Habit Tracker)

> Dokumen v1 yang sudah diganti `docs/01-konsep-v2.md`. Stack Tauri, prinsip tanpa akun, dan offline penuh di sini tidak berlaku lagi. File `screens-design.md` yang disebut di bawah tidak ada di paket ini.

21 Sep 2026 · @rifki

Local-first habit tracker berbasis Tauri, memungkinkan user membuat dan melacak habit apa saja secara offline penuh.

## Overview

**Problem.** Habit tracker kebanyakan cloud-based: butuh akun, internet, dan data user tersimpan di server pihak ketiga. Sebagian user (terutama yang privacy-conscious atau kerja offline) ingin tracking habit tanpa dependency itu.

**Tujuan.** Aplikasi desktop ringan yang menyimpan seluruh data di device user (SQLite lokal), bisa dipakai sepenuhnya tanpa internet, dan mengingatkan user lewat notifikasi native OS.

**Target user.** Individu yang ingin melacak kebiasaan personal (olahraga, baca buku, minum air, dsb), lebih memilih tools lokal/privasi-first, nyaman pakai aplikasi desktop.

## Scope

| Fitur | MVP | Fase 2 |
| --- | --- | --- |
| Buat/edit/hapus habit custom | Ya |  |
| Tipe habit: boolean, count, duration | Ya |  |
| Frekuensi: harian, hari tertentu | Ya |  |
| Frekuensi: N kali per minggu (bebas hari) |  | Ya |
| Tandai selesai per hari (log) | Ya |  |
| Quick Log: catat cepat kejadian tanpa setup habit dulu, auto-buat habit tipe "avoid" | Ya |  |
| Kalkulasi streak | Ya |  |
| Streak Freeze ("Hari Bebas", per-habit, 7 hari = 1 token, cap 2) | Ya |  |
| Kalender/heatmap histori | Ya |  |
| Dashboard habit hari ini | Ya |  |
| Reminder/notifikasi lokal terjadwal | Ya |  |
| Export data (JSON/CSV) | Ya |  |
| Import/restore dari backup | Ya |  |
| System tray + autostart | Ya |  |
| Statistik lanjutan (grafik tren, best streak) |  | Ya |
| Habit stacking / grouping |  | Ya |
| Sinkronisasi multi-device | Tidak (out of scope, bertentangan dengan local-first) |  |

## User Stories

1. Sebagai user, saya bisa membuat habit baru dengan nama, ikon, tipe (boolean/count/duration), target, dan frekuensi, supaya bisa melacak kebiasaan apa pun yang saya mau.
2. Sebagai user, saya bisa menandai habit sebagai selesai untuk hari ini dengan satu klik, supaya pencatatan cepat dan tidak mengganggu rutinitas.
3. Sebagai user, saya bisa melihat streak (beruntun harian) tiap habit, supaya termotivasi untuk konsisten.
4. Sebagai user, saya bisa melihat kalender/heatmap histori tiap habit, supaya bisa evaluasi pola dari waktu ke waktu.
5. Sebagai user, saya bisa mengatur waktu reminder per habit, supaya diingatkan tanpa harus membuka aplikasi.
6. Sebagai user, saya bisa mengarsipkan habit tanpa kehilangan histori datanya, supaya bisa berhenti tracking sesuatu tanpa menghapus riwayat.
7. Sebagai user, saya bisa export seluruh data ke file lokal, supaya punya cadangan jika perlu pindah device atau install ulang.
8. Sebagai user, saya bisa memakai aplikasi sepenuhnya tanpa koneksi internet, supaya privasi terjaga dan tidak tergantung server.
9. Sebagai user, saya bisa mencatat kejadian spontan (mis. "makan junk food") lewat satu kolom input cepat di Dashboard, tanpa perlu setup habit dulu, supaya kebiasaan yang mau saya kurangi tetap tercatat walau tidak terjadwal.
10. Sebagai user, saya bisa melihat berapa hari saya "bersih" dari suatu kebiasaan yang saya hindari, supaya termotivasi menjaga jarak darinya.

## Data Model

```sql
CREATE TABLE habits (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  type TEXT NOT NULL,          -- 'boolean' | 'count' | 'duration'
  target_value INTEGER,
  unit TEXT,
  frequency TEXT NOT NULL,     -- 'daily' | 'weekly' | 'custom'
  frequency_days TEXT,         -- json array, mis. [1,3,5]
  archived_at TEXT,
  created_at TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE habit_logs (
  id TEXT PRIMARY KEY,
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  date TEXT NOT NULL,          -- 'YYYY-MM-DD'
  value INTEGER DEFAULT 1,
  note TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(habit_id, date)
);

CREATE TABLE habit_reminders (
  id TEXT PRIMARY KEY,
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  time TEXT NOT NULL,          -- 'HH:MM'
  days TEXT,                   -- json array, null = tiap hari
  enabled INTEGER DEFAULT 1
);
```

Untuk fitur Streak Freeze, `habits` mendapat kolom tambahan `freeze_tokens` (int, default 0, cap 2) dan `longest_streak_at_last_award` (int, default 0); `habit_logs` mendapat kolom `status` (`'done'` | `'freeze'`) untuk membedakan hari yang di-log normal vs hari yang dilindungi pakai token freeze. Detail lengkap ada di `screens-design.md` bagian Streak Freeze.

Untuk Quick Log & habit negatif, `habits` mendapat kolom `polarity` (`'build'` default | `'avoid'`), dan `frequency` mendapat opsi tambahan `'adhoc'` (tanpa jadwal tetap, dipakai habit hasil Quick Log). Habit `avoid` tidak tampil di checklist "Hari Ini" dan streak-nya dihitung terbalik ("hari bersih" sejak kejadian terakhir), tidak memakai mekanisme Streak Freeze. Detail lengkap di `screens-design.md` bagian Habit Negatif & Quick Log.

`date` disimpan sebagai string `YYYY-MM-DD` (bukan timestamp) supaya kalkulasi streak/kalender tidak bermasalah dengan timezone lintas hari.

## Tech Stack & Arsitektur

| Layer | Pilihan | Catatan |
| --- | --- | --- |
| Shell | Tauri v2 | Binary kecil, akses native OS, tanpa server |
| DB | SQLite via `tauri-plugin-sql` | Query lewat sqlx di sisi Rust |
| Routing | TanStack Router | Type-safe params (`/habits/$habitId`) |
| UI | React + Tailwind + shadcn/ui | Konsisten dengan komponen nekode/ui |
| Data fetching/cache | TanStack Query | Cache di atas SQLite untuk UX reaktif |
| State UI lokal | Zustand | Tema, modal, state non-persisten |
| Notifikasi | `tauri-plugin-notification` | Native OS, tidak lewat internet |
| Scheduler reminder | Loop di sisi Rust (native) | Dijelaskan di bagian Notifikasi |
| Autostart/tray | `tauri-plugin-autostart` + tray icon | Supaya reminder tetap jalan di background |

Struktur folder mengikuti pemisahan `routes/` (TanStack Router), `db/` (client + migrations + queries), `hooks/` (wrap query di atas `db/queries`), dan `components/`.

## Notifikasi Lokal

Bukan push notification (server → device), tapi **local notification**: dijadwalkan dan dipicu langsung dari device, sesuai prinsip offline/local-first.

```mermaid
flowchart TD
  A[User set reminder per habit] --> B[Tersimpan di habit_reminders]
  B --> C[Scheduler loop di Rust, cek tiap menit]
  C --> D{Waktu cocok & belum di-log hari ini?}
  D -- Ya --> E[Trigger notifikasi via tauri-plugin-notification]
  D -- Tidak --> C
```

**Kenapa scheduler di Rust, bukan JS/webview:** timer JS bisa "tidur" saat window di-minimize di sebagian OS, sedangkan proses native Rust tetap hidup selama app berjalan di background/tray.

**Syarat supaya reminder tetap jalan:**

- App harus punya proses hidup di background → system tray icon (bukan window yang selalu terbuka)
- Autostart saat OS boot, supaya user tidak perlu buka app manual tiap hari
- Request permission notifikasi di awal (onboarding), karena macOS/Windows butuh approval user

**Batasan yang perlu disadari:** jika user menutup app sepenuhnya (proses ter-kill, bukan cuma minimize), reminder tidak akan trigger sampai app dibuka lagi. Ini trade-off yang wajar untuk aplikasi local-first tanpa server.

## Non-Functional Requirements

- **Offline penuh.** Semua alur utama (buat habit, log harian, lihat histori, terima reminder) harus jalan tanpa internet. Satu-satunya fitur yang boleh butuh internet adalah auto-update aplikasi, dan itu tidak boleh blocking — app tetap jalan normal walau update-check gagal.
- **Privasi.** Data tidak pernah keluar device kecuali user sengaja export secara manual.
- **Performa.** Buka app dan render dashboard habit hari ini harus terasa instan (di bawah \~300ms) karena semua query lokal ke SQLite.
- **Ringan.** Ukuran binary dan resource footprint kecil, mengingat app kemungkinan jalan terus di background/tray.
- **Ketahanan data.** Skema mendukung soft delete (`archived_at`) supaya histori tidak hilang saat habit dihentikan.
- **Portabilitas antar perangkat.** Karena tidak ada sinkronisasi cloud, perpindahan device mengandalkan: (1) backup native OS (Android Auto Backup / iOS iCloud backup) untuk perpindahan same-platform tanpa aksi user — pastikan direktori data app tidak di-exclude dari cakupan backup OS; (2) fitur Export/Import manual (JSON) sebagai jalur utama yang didukung app untuk perpindahan lintas platform atau saat backup OS tidak aktif.

## Open Questions & Risiko

- [ ] Nama aplikasi ditetapkan: NYAWIT (Nudge Your Aim, Win It Today) — produk berdiri sendiri, tidak terikat brand nekode; nekode/ui tetap dipakai sebagai dependency komponen teknis
- [ ] Streak dihitung on-the-fly dari `habit_logs` atau di-cache di kolom terpisah? (rekomendasi awal: on-the-fly, cukup ringan untuk skala personal)
- [ ] Frekuensi custom "N kali per minggu" (bukan hari tetap) butuh logika perhitungan terpisah dari `frequency_days` — belum didesain
- [ ] Risiko: reminder tidak trigger kalau proses app benar-benar ditutup (bukan cuma minimize) — perlu dikomunikasikan ke user lewat UI (mis. saat pertama kali set reminder)
- [ ] Format & isi file export (JSON penuh vs CSV per habit) belum ditentukan
