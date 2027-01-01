# Racik

Aplikasi katalog resep masakan berbasis React Native dan Expo yang membantu pengguna mencari resep, memfilter tingkat kesulitan, menyimpan resep favorit, dan mencatat checklist bahan secara lokal.

## Fitur (Modul 0–4)

- **Modul 0 & 1 — UI & Navigasi:**
  - Halaman utama daftar resep dengan kartu resep (`KartuResep`), status loading/error (`LayarStatus`), dan filter kesulitan (`Semua`, `Easy`, `Medium`).
  - Halaman detail resep dinamis (`src/app/resep/[id].js`) menggunakan Expo Router.
- **Modul 2 — Integrasi API:**
  - Pengambilan data daftar resep, detail resep, dan resep terkait dari DummyJSON (`https://dummyjson.com/recipes`).
  - Pencarian resep berdasarkan kata kunci dan penanganan error jaringan.
- **Modul 3 — Penyimpanan Lokal (`AsyncStorage`):**
  - Simpan/bookmark resep favorit secara persisten (`resep-tersimpan`).
  - Checklist bahan per resep yang tersimpan otomatis (`checklist-bahan-resep`).
- **Modul 4 — Build & Rilis:**
  - Konfigurasi EAS Build (`eas.json`) untuk menghasilkan Android APK (`preview`).
  - Dokumentasi proyek dan persiapan rilis GitHub Release.

## Teknologi

- **Framework:** React Native `0.88.2`, Expo `~58.1.5`, Expo Router `~58.1.2`
- **Penyimpanan Lokal:** `@react-native-async-storage/async-storage` `2.2.0`
- **Ikon & UI:** `@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`
- **API:** DummyJSON Recipes API

## Cara Menjalankan Aplikasi

1. Install dependensi:
   ```bash
   npm install
   ```
2. Jalankan server pengembangan Expo:
   ```bash
   npx expo start
   ```
3. Buka di perangkat Android/iOS melalui Expo Go, atau tekan `a` untuk Android Emulator / `w` untuk Web.

## Dokumentasi Screenshot

### Modul 1 (UI & Navigasi)
![Tugas 1 - Beranda](dokumentasi/tugas-1.png)
![Tugas 1 - Detail Resep](dokumentasi/tugas-1-2.png)

### Modul 2 (Integrasi API & Pencarian)
![Tugas 2 - Daftar Resep API](dokumentasi/tugas-2.png)
![Tugas 2 - Pencarian](dokumentasi/tugas-2-2.png)
![Tugas 2 - Filter Kesulitan](dokumentasi/tugas-2-3.png)
![Tugas 2 - Detail Resep API](dokumentasi/tugas-2-4.png)
![Tugas 2 - Penanganan Status](dokumentasi/tugas-2-5.png)

### Modul 3 (Penyimpanan Lokal AsyncStorage)
![Tugas 3 - Simpan Resep](dokumentasi/tugas-3.png)
![Tugas 3 - Filter Tersimpan](dokumentasi/tugas-3-2.png)
![Tugas 3 - Checklist Bahan](dokumentasi/tugas-3-3.png)
![Tugas 3 - Persistensi Data](dokumentasi/tugas-3-4.png)
![Tugas 3 - Detail Tersimpan](dokumentasi/tugas-3-5.png)

### Modul 4 (Build APK & Rilis)
![Tugas 4 - Hasil Instalasi APK](dokumentasi/tugas-4.png)
