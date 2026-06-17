# Product Requirements Document (PRD)
## Sistem Deteksi Parkir Berbasis Computer Vision

| | |
|---|---|
| **Versi** | 1.0 |
| **Status** | Draft |
| **Tanggal** | Juni 2026 |
| **Penulis** | — |

---

## 1. Ringkasan Eksekutif

Sistem Deteksi Parkir adalah aplikasi berbasis computer vision yang menggunakan kamera dan model YOLO pretrained (format YOLOv8, diunduh dari Roboflow) untuk mendeteksi posisi kendaraan (mobil mainan Hot Wheels) secara realtime dan memvalidasi apakah kendaraan tersebut parkir dengan benar di dalam slot yang telah ditentukan. Sistem memberikan peringatan otomatis ketika kendaraan keluar dari batas slot parkir atau berada di luar area parkir.

---

## 2. Latar Belakang & Permasalahan

### 2.1 Permasalahan

Pengelolaan area parkir secara manual membutuhkan tenaga manusia yang terus memantau kondisi parkir. Hal ini tidak efisien dan rawan terhadap human error, terutama ketika:

- Kendaraan parkir melebihi batas slot yang ditetapkan
- Kendaraan parkir sembarangan di luar area yang disediakan
- Tidak ada sistem peringatan otomatis ketika terjadi pelanggaran parkir

### 2.2 Solusi

Membangun sistem deteksi parkir otomatis menggunakan YOLO (You Only Look Once) yang mampu:

1. Mendeteksi posisi kendaraan secara realtime melalui webcam
2. Membandingkan posisi kendaraan dengan slot parkir yang telah didefinisikan
3. Menampilkan peringatan visual secara langsung apabila terjadi pelanggaran

---

## 3. Tujuan & Sasaran

### 3.1 Tujuan Utama

- Mengotomasi proses pemantauan slot parkir menggunakan kamera dan AI
- Memberikan notifikasi peringatan secara realtime ketika parkir tidak sesuai aturan
- Menyediakan sistem yang mudah dikonfigurasi tanpa kebutuhan training ulang model

### 3.2 Sasaran Keberhasilan

| Metrik | Target |
|--------|--------|
| Akurasi deteksi kendaraan | ≥ 85% pada kondisi pencahayaan normal |
| Latensi deteksi | < 100ms per frame (≥ 10 FPS) |
| False positive alert | < 10% |
| Waktu setup slot parkir | < 5 menit |

---

## 4. Ruang Lingkup

### 4.1 Dalam Ruang Lingkup (In Scope)

- Deteksi kendaraan (mobil mainan Hot Wheels) via webcam secara realtime
- Definisi slot parkir secara manual menggunakan antarmuka drag-and-drop
- Validasi posisi kendaraan terhadap slot parkir yang didefinisikan
- Tampilan peringatan visual (banner, flash merah, log alert) pada layar
- Screenshot otomatis saat terjadi pelanggaran
- Penyimpanan konfigurasi slot parkir untuk digunakan kembali
- Dukungan multi-slot parkir dalam satu frame

### 4.2 Di Luar Ruang Lingkup (Out of Scope)

- Notifikasi via SMS, email, atau push notification
- Deteksi jenis kendaraan selain mobil mainan Hot Wheels
- Rekaman video otomatis
- Dashboard berbasis web atau mobile
- Integrasi dengan sistem manajemen parkir eksternal
- Training model dari nol (menggunakan model pretrained dari Roboflow)

---

## 5. Pengguna & Stakeholder

### 5.1 Pengguna Target

| Pengguna | Deskripsi | Kebutuhan Utama |
|----------|-----------|-----------------|
| Operator Parkir | Petugas yang memantau area parkir | Melihat status slot dan menerima peringatan |
| Administrator Sistem | Teknisi yang mengatur konfigurasi | Setup slot parkir, konfigurasi sistem |
| Peneliti / Developer | Pengembang yang melakukan pengujian | Akses ke model, log, dan screenshot |

---

## 6. Fitur & Persyaratan Fungsional

### 6.1 F-01: Setup Lingkungan & Download Model Pretrained

**Deskripsi:** Sebelum menjalankan sistem, pengguna membuat virtual environment Python (`venv`) dan menginstal seluruh dependensi di dalamnya. Setelah lingkungan siap, skrip `download_model.py` mengunduh model pretrained Hotwheels Object Detection dari Roboflow dalam format YOLOv8 tanpa perlu training ulang.

**Kriteria Penerimaan:**
- Virtual environment dibuat dengan `python -m venv venv` dan diaktifkan via `source venv/bin/activate` (Linux/macOS) atau `venv\Scripts\activate` (Windows)
- Seluruh dependensi diinstal di dalam venv, tidak memengaruhi Python sistem
- Pengguna dapat mengunduh model hanya dengan API key Roboflow
- Model tersimpan di direktori `model/best.pt`
- Sistem menampilkan instruksi download manual sebagai fallback
- Proses download memberikan feedback progress kepada pengguna

**Input:** Roboflow API Key
**Output:** File `model/best.pt`

---

### 6.2 F-02: Konfigurasi Slot Parkir

**Deskripsi:** Pengguna dapat mendefinisikan slot parkir secara manual dengan menggambar kotak (bounding box) langsung pada frame kamera menggunakan antarmuka drag-and-drop.

**Kriteria Penerimaan:**
- Sistem menampilkan satu frame dari webcam sebagai kanvas
- Pengguna dapat menggambar kotak slot dengan drag mouse
- Mendukung pembuatan lebih dari satu slot dalam satu sesi
- Pengguna dapat menghapus slot terakhir (undo) atau semua slot (clear)
- Konfigurasi slot disimpan ke file `parking_slots.json` dengan informasi resolusi frame
- Slot yang tersimpan dapat dimuat kembali pada sesi berikutnya
- Sistem otomatis menyesuaikan (rescale) koordinat slot jika resolusi kamera berubah

**Kontrol Antarmuka:**

| Aksi | Tombol |
|------|--------|
| Gambar slot | Klik + drag mouse |
| Simpan | ENTER atau S |
| Hapus slot terakhir | Z |
| Hapus semua slot | C |
| Keluar tanpa simpan | Q / ESC |

---

### 6.3 F-03: Deteksi Kendaraan Realtime

**Deskripsi:** Sistem mendeteksi posisi kendaraan dari stream webcam secara realtime menggunakan model pretrained Hotwheels (format YOLOv8) yang dijalankan via library ultralytics.

**Kriteria Penerimaan:**
- Sistem membaca input dari webcam secara kontinyu
- Model YOLO berjalan pada setiap frame dengan confidence threshold yang dapat dikonfigurasi
- Bounding box kendaraan ditampilkan pada layar beserta nilai confidence
- Sistem mendukung deteksi lebih dari satu kendaraan dalam satu frame
- FPS ditampilkan pada layar secara realtime

**Parameter Konfigurasi:**

| Parameter | Default | Keterangan |
|-----------|---------|------------|
| `CONF_THRESH` | 0.40 | Minimum confidence untuk dianggap valid |
| `CAMERA_ID` | 2 | ID kamera yang digunakan |

---

### 6.4 F-04: Validasi Posisi Parkir

**Deskripsi:** Sistem membandingkan posisi kendaraan yang terdeteksi dengan slot parkir yang telah dikonfigurasi dan menentukan status setiap slot.

**Kriteria Penerimaan:**
- Sistem menghitung overlap antara bounding box kendaraan dan setiap slot parkir
- Status slot diperbarui setiap frame secara realtime

**Logika Validasi:**

| Kondisi | Status | Visualisasi |
|---------|--------|-------------|
| Tidak ada kendaraan di slot | Kosong | Border kuning |
| Kendaraan sepenuhnya di dalam slot | OK | Border hijau |
| Kendaraan masuk slot tetapi melewati batas | Parkir Salah | Border merah + flash |
| Kendaraan tidak berada di slot manapun | Luar Area | Flash merah |

**Metode Perhitungan Overlap:**
Menggunakan **Intersection over Car Area (IoCA)** — rasio luas irisan terhadap luas bounding box kendaraan, dengan threshold minimum yang dapat dikonfigurasi (`OVERLAP_THRESH`, default: 0.30).

---

### 6.5 F-05: Sistem Peringatan Visual

**Deskripsi:** Sistem menampilkan peringatan secara visual pada layar ketika terjadi pelanggaran parkir.

**Kriteria Penerimaan:**
- Banner peringatan merah muncul di bagian atas layar saat ada pelanggaran
- Slot yang bermasalah berkedip merah (flash effect selama 10 frame)
- Log peringatan dengan timestamp ditampilkan di pojok kiri bawah (maks. 5 entri terbaru)
- Setiap peringatan memiliki cooldown untuk mencegah spam (`ALERT_COOLDOWN`, default: 3 detik per slot)
- Peringatan dicatat di terminal dengan format `[HH:MM:SS] pesan`

**Tipe Pesan Peringatan:**

| Kondisi | Pesan |
|---------|-------|
| Parkir melewati batas slot | `Slot N: Mobil keluar dari kotak parkir!` |
| Kendaraan di luar area parkir | `Mobil terdeteksi di luar area parkir!` |

---

### 6.6 F-06: HUD Informasi Realtime

**Deskripsi:** Sistem menampilkan informasi status sistem secara realtime pada layar.

**Kriteria Penerimaan:**
- FPS diperbarui setiap 15 frame
- Jumlah kendaraan terdeteksi ditampilkan
- Jumlah total slot, slot OK, dan slot warning ditampilkan
- Informasi ditampilkan di pojok kanan bawah dengan background semi-transparan

---

### 6.7 F-07: Screenshot

**Deskripsi:** Pengguna dapat menyimpan tangkapan layar kondisi parkir saat ini.

**Kriteria Penerimaan:**
- Screenshot disimpan di folder `screenshots/` dengan format nama `parking_YYYYMMDD_HHMMSS.jpg`
- Screenshot diambil saat pengguna menekan tombol S
- Gambar yang disimpan menyertakan semua overlay visual (slot, bounding box, alert)

---

## 7. Persyaratan Non-Fungsional

### 7.1 Performa

- Sistem harus mampu berjalan minimal pada **10 FPS** pada hardware standar (CPU)
- Latensi deteksi end-to-end tidak boleh melebihi **200ms**
- Konsumsi RAM tidak melebihi **2GB** saat berjalan

### 7.2 Kompatibilitas

- Sistem berjalan pada **Python 3.8+**
- Mendukung sistem operasi Windows, macOS, dan Linux
- Mendukung webcam USB standar maupun kamera built-in laptop
- Kompatibel dengan GPU NVIDIA (opsional, untuk performa lebih tinggi)
- Seluruh dependensi dijalankan di dalam **virtual environment** (`venv`) untuk menghindari konflik dengan paket Python sistem

### 7.3 Kemudahan Penggunaan

- Pengguna non-teknis dapat menjalankan sistem hanya dengan 3 perintah terminal
- Konfigurasi slot parkir dapat diselesaikan dalam waktu kurang dari 5 menit
- Pesan error harus informatif dan menyertakan langkah perbaikan

### 7.4 Ketahanan (Reliability)

- Sistem harus mampu berjalan terus-menerus selama minimal 8 jam tanpa crash
- Jika frame kamera gagal dibaca, sistem menampilkan pesan error tanpa keluar paksa
- Konfigurasi slot parkir tetap tersimpan meskipun aplikasi ditutup paksa

### 7.5 Keamanan

- API key Roboflow tidak boleh di-hardcode dalam kode sumber
- API key dikirimkan hanya melalui argumen command-line, bukan file konfigurasi terbuka

---

## 8. Arsitektur Sistem

### 8.1 Komponen Utama

```
parking_system/
├── venv/                   # Virtual environment
├── download_model.py       # Unduh model pretrained dari Roboflow
├── main.py                 # (entry point)
├── config.py               # Parameter konfigurasi, path, dan warna
├── core/
│   ├── __init__.py
│   ├── alerts.py           # AlertManager untuk logika peringatan dan cooldown
│   ├── detector.py         # Logika deteksi YOLOv8 (load_model, detect_cars)
│   └── parking_logic.py    # Logika status parkir (load_slots, compute_ioca, evaluate_slots)
├── ui/
│   ├── __init__.py
│   └── visualizer.py       # Logika penggambaran overlay OpenCV (draw_*)
├── tools/
│   └── setup_slots.py      # Konfigurasi slot parkir interaktif (klik 4 titik)
├── model/
│   └── best.pt             # Model pretrained Hotwheels format YOLOv8 (hasil download)
├── parking_slots.json      # Konfigurasi slot parkir (koordinat polygon)
├── screenshots/            # Tangkapan layar untuk dokumentasi/bukti alert
├── requirements.txt        # Dependensi Python
└── .gitignore              #
```

### 8.2 Alur Data

```
Webcam
  │
  ▼
Frame Capture (OpenCV)
  │
  ▼
YOLO Inference (Model Pretrained YOLOv8 format)
  │
  ├─► Bounding Box Kendaraan
  │         │
  │         ▼
  │   Overlap Calculation
  │   (vs. Slot dari JSON)
  │         │
  │         ▼
  │   Status Evaluation
  │   (Empty / OK / Bad)
  │         │
  │         ▼
  │   Alert Manager
  │   (cooldown, flash, log)
  │
  └─► Render & Display (OpenCV)
            │
            ▼
         Layar Monitor
```

### 8.3 Stack Teknologi

| Komponen | Teknologi |
|----------|-----------|
| Bahasa Pemrograman | Python 3.8+ |
| Object Detection | Ultralytics YOLO (model format YOLOv8) |
| Computer Vision | OpenCV |
| Model Source | Roboflow (Hotwheels Object Detection v10) |
| Dataset | 1106 gambar Hot Wheels, 1 kelas (`cars`) |
| Input | Webcam (USB / built-in) |
| Output | Tampilan layar + log terminal + screenshot |

---

## 9. Model & Dataset

### 9.1 Detail Model

| Atribut | Nilai |
|---------|-------|
| Model | Pretrained Hotwheels Object Detection |
| Format Weights | YOLOv8 PyTorch (`.pt`) |
| Dijalankan via | Ultralytics library |
| Dataset Training | Hotwheels Object Detection (Roboflow) |
| Jumlah Gambar | 1106 |
| Kelas | 1 (`cars`) |
| Sumber | `universe.roboflow.com/rifat-rachim-khatami-fasha/hotwheels-object-detection` |

### 9.2 Alasan Menggunakan Model Pretrained dari Roboflow

- **Tidak perlu training ulang:** Model sudah dilatih dengan 555 gambar Hot Wheels dan siap pakai
- **Format YOLOv8:** Format yang paling stabil dan kompatibel penuh dengan library ultralytics
- **Hemat waktu & resource:** Tidak memerlukan GPU atau waktu training berjam-jam
- **Mudah diunduh:** Tersedia via Roboflow API atau download manual

---

## 10. Antarmuka Pengguna

### 10.1 Tampilan Deteksi Parkir

```
┌────────────────────────────────────────────────────────┐
│  ⚠ PERINGATAN: Parkir tidak benar di Slot 2!           │  ← Banner alert (merah)
├────────────────────────────────────────────────────────┤
│                                                        │
│   ┌──────────────┐         ┌──────────────┐           │
│   │  Slot 1: OK  │         │ Slot 2:SALAH │           │  ← Slot parkir
│   │   [mobil]    │         │  [mobil!]    │           │
│   └──────────────┘         └──────────────┘           │
│                                                        │
├────────────────────────────────────────────────────────┤
│ [10:23:45] Slot 2: Mobil keluar dari kotak parkir! │  FPS   28.4 │
│ [10:23:42] Mobil di luar area parkir!              │  Mobil    2 │
│                                                    │  Slot     2 │
│                                                    │  OK       1 │
│                                                    │  WARN     1 │
└────────────────────────────────────────────────────────┘
```

### 10.2 Kontrol Keyboard (Saat Deteksi Berjalan)

| Tombol | Fungsi |
|--------|--------|
| Q / ESC | Keluar dari aplikasi |
| S | Simpan screenshot |
| R | Reset log dan history alert |

---

## 11. Asumsi & Ketergantungan

### 11.1 Asumsi

- Kamera dipasang pada posisi tetap (top-down atau sudut miring) menghadap area parkir
- Pencahayaan area parkir cukup untuk kamera menangkap objek dengan jelas
- Slot parkir tidak berubah posisi setelah konfigurasi awal
- Pengguna memiliki akses internet untuk mengunduh model dari Roboflow (atau menyediakan file `.pt` secara manual)
- Pengguna menjalankan seluruh perintah di dalam virtual environment yang sudah diaktifkan (`source venv/bin/activate`)

### 11.2 Ketergantungan Eksternal

| Dependensi | Versi Minimum | Keterangan |
|------------|---------------|------------|
| `ultralytics` | 8.2.0 | Runtime YOLO |
| `opencv-python` | 4.9.0 | Capture & render |
| `roboflow` | 1.1.0 | Download model |
| `Pillow` | 10.0.0 | Pemrosesan gambar |
| `numpy` | 1.24.0 | Komputasi numerik |
| Roboflow API | — | Diperlukan untuk download model otomatis |

---

## 12. Risiko & Mitigasi

| Risiko | Dampak | Probabilitas | Mitigasi |
|--------|--------|--------------|----------|
| Model tidak akurat pada kondisi pencahayaan buruk | Tinggi | Sedang | Pastikan pencahayaan area parkir cukup; tuning `CONF_THRESH` |
| File `.pt` tidak tersedia via Roboflow API download | Sedang | Sedang | Sediakan panduan download manual sebagai fallback |
| FPS terlalu rendah pada hardware lama | Sedang | Tinggi | Kurangi resolusi kamera; gunakan GPU jika tersedia |
| Slot bergeser karena kamera bergerak | Tinggi | Rendah | Pasang kamera dengan mounting yang stabil; jalankan `setup_slots.py` ulang |
| Konflik resolusi antara setup dan deteksi | Sedang | Rendah | Sistem otomatis rescale koordinat slot berdasarkan resolusi aktual |

---

## 13. Rencana Pengembangan Berikutnya (Future Enhancements)

Fitur-fitur berikut berada di luar ruang lingkup versi 1.0 namun dapat dipertimbangkan untuk pengembangan selanjutnya:

- **Notifikasi jarak jauh** — integrasi dengan Telegram Bot, email, atau webhook untuk mengirim alert ke luar sistem
- **Dashboard web** — antarmuka berbasis browser untuk memantau status parkir dari jarak jauh
- **Rekaman video otomatis** — merekam klip video saat terjadi pelanggaran sebagai bukti
- **Multi-kamera** — dukungan lebih dari satu kamera dalam satu sistem
- **Deteksi plat nomor** — mengidentifikasi kendaraan bermasalah berdasarkan nomor plat
- **Statistik parkir** — laporan harian/mingguan tentang pelanggaran parkir
- **Training model kustom** — pipeline untuk melatih ulang model dengan dataset kendaraan nyata (bukan mainan)

---

## 14. Glosarium

| Istilah | Definisi |
|---------|----------|
| YOLO | You Only Look Once — arsitektur model deep learning untuk object detection realtime |
| YOLOv8 | Versi 8 dari YOLO oleh Ultralytics — format weights yang digunakan pada proyek ini |
| Bounding Box | Kotak persegi panjang yang mengelilingi objek yang terdeteksi |
| Confidence | Nilai keyakinan model terhadap hasil deteksi (0.0 – 1.0) |
| IoCA | Intersection over Car Area — metrik overlap antara kendaraan dan slot |
| Slot Parkir | Area yang didefinisikan pengguna sebagai tempat parkir yang sah |
| Cooldown | Jeda minimum antar dua alert agar tidak terjadi spam notifikasi |
| FPS | Frames Per Second — jumlah frame yang diproses per detik |
| Roboflow | Platform manajemen dataset dan model computer vision |
| Pretrained Model | Model yang sudah dilatih sebelumnya dan siap digunakan tanpa training ulang |
| venv | Virtual Environment Python — lingkungan terisolasi untuk instalasi dependensi proyek tanpa memengaruhi Python sistem |

---

*Dokumen ini merupakan versi awal dan dapat diperbarui seiring perkembangan proyek.*