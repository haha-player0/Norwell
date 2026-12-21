# Norwell

Aplikasi catatan kuliah sederhana yang bisa digunakan secara offline. Norwell menyediakan catatan pribadi, simulasi algoritma, dan kuis interaktif.

## Mulai belajar

[Unduh Norwell.html](https://github.com/haha-player0/Norwell/raw/refs/heads/main/Norwell.html) lalu buka di browser. Jika sudah punya seluruh folder proyek, buka **index.html** untuk menjalankan versi modular. Keduanya dapat digunakan tanpa server dan tanpa instalasi tambahan.

Gunakan browser, profil, dan lokasi berkas yang sama untuk membuka kembali catatan. Browser menyimpan catatan di localStorage dan dapat memisahkan data berdasarkan alamat berkas. Catatan pribadi tidak ikut tersalin ke GitHub. Hindari menghapus data browser jika catatan masih diperlukan.

## Akses repositori

Siapa pun dapat melihat dan mengunduh Norwell. Hanya pemilik akun [@haha-player0](https://github.com/haha-player0) yang mengelola perubahan pada repositori ini.

## Materi interaktif

| Mata kuliah | Materi |
| --- | --- |
| Algorithm Design and Analysis | Graph, penjadwalan, backtracking, NP-Completeness, Approximation Algorithms |
| Artificial Intelligence | Fuzzy set, fungsi keanggotaan, inferensi Mamdani, Sugeno, dan Tsukamoto |

Untuk sesi 24–25, pilih **ADA → Approximation Algorithms**. Mulai dari Start here, lanjutkan ke rasio, simulasi Vertex Cover dan Metric TSP, lalu bandingkan Subset Sum exact dengan trimming menggunakan slider ε.

Untuk sesi 22–23, pilih **ADA → NP-Completeness**. Mulai dari P dan NP, coba verifikasi pewarnaan graf, lalu pelajari reduksi, SAT, dan soal klasik.

## Pengembangan

Gunakan Node.js 24 dari direktori utama. Semua skrip memakai modul bawaan Node.js.

1. Edit tampilan di `dist/index.html` dan `dist/style.css`.
2. Edit data graf di `dist/data.js`, panduan di `dist/guide.js`, atau navigasi dan simulasi di `dist/app.js`.
3. Buat ulang berkas mandiri dan jalankan tes.

```sh
node scripts/build.mjs
node --test tests/norwell.test.mjs
```

Sertakan perubahan sumber dan `Norwell.html` dalam commit yang sama. GitHub Actions memeriksa konsistensi kedua versi, kompatibilitas catatan, dan navigasi sesi 22–23. Tes memakai simulasi DOM. Periksa tampilan dan interaksi di browser setelah mengubah antarmuka.
