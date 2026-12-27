# Kelompok : Semangat Tubes

Anggota Kelompok :
1. Cofa Xavier Marvel : 109082500001
2. Alma Bonita Mia Wardhana : 109082500015
3. Nur Fitri Rachmadilla Dewanti : 109082500057

# Kelas - S1IF-13-04


# Simulasi Binary Search – Destinasi Wisata Indonesia

Simulasi Binary Search **Iterative** dan **Recursive** dengan kompleksitas waktu teoretis `O(log n)` pada dataset Indonesia Tourism Destination (437 destinasi). Data diurutkan berdasarkan `Rating` secara ascending. Untuk rating yang sama, algoritma mencari **first occurrence**, lalu menampilkan seluruh destinasi dengan rating tersebut.


## Struktur proyek

- `app.py` – Flask; membaca dataset dari `data/archive.zip`, mengurutkan destinasi berdasarkan rating, dan menyediakan endpoint `/api/destinations`.
- `templates/index.html` – struktur halaman: visualisasi di kiri, grafik dan rekap di tengah, panel kontrol di kanan, serta analisis di bagian bawah.
- `static/style.css` – desain responsif bertema soft pink.
- `static/script.js` – algoritma Binary Search iterative dan recursive, animasi pencarian, pengukuran waktu, serta grafik.
- `static/vendor/chart.umd.js` – pustaka Chart.js lokal.
- `data/archive.zip` – dataset yang digunakan aplikasi.

## Fitur

- **Mulai Visualisasi** – menampilkan langkah pencarian Low, Mid, dan High.
- **Jalankan Iterative** – mengukur waktu versi iterative.
- **Jalankan Recursive** – mengukur waktu versi recursive.
- **Uji Semua Ukuran** – menguji beberapa ukuran data dari 10 hingga seluruh 437 destinasi.
- **Reset Grafik** – menghapus hasil pengukuran yang ditampilkan.
- **Input Size** – memilih jumlah data yang digunakan (2–437). Jika ukuran lebih kecil dari 437, data diambil sebagai sampel merata dari data terurut.
- **K** – jumlah pengulangan pengukuran.
- **Rating yang dicari** – memilih rating target dari dataset.

Waktu per pencarian diukur menggunakan `performance.now()`. Setiap percobaan menjalankan 2.000 pencarian setelah warm-up, kemudian hasil waktunya dibagi 2.000. Hasil pengukuran dapat sedikit berubah antar-pengujian.

## Catatan dataset

Dataset tidak memuat jumlah kunjungan, sehingga pencarian dilakukan berdasarkan `Rating`.
