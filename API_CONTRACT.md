# Kontrak API Backend — Sistem Informasi Transportasi TransTrack

Dokumen ini menjadi acuan integrasi antara **Frontend** dan **Backend Services (`Java Spring Boot`)**.

---

## 1. Konfigurasi Dasar & Autentikasi

* **Base URL REST API**: `http://localhost:8080`
* **Endpoint WebSocket (STOMP)**: `ws://localhost:8080/ws`
* **Format Data**: `Content-Type: application/json`
* **Aturan Token JWT**:
  * Endpoint **Publik** (`/api/health`, `/api/auth/register`, `/api/auth/login`) dapat diakses tanpa token.
  * Semua endpoint lainnya **wajib** menyertakan header berikut:
    ```http
    Authorization: Bearer <token_jwt_dari_hasil_login>
    ```

### Akun Simulasi (*Dummy Account*) untuk Testing Frontend
| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| `ADMIN` | `admin@transtrack.id` | `admin123` | Akses penuh manajemen trayek, tarif, armada, & laporan |
| `SUPIR` | `supir1@transtrack.id` | `supir123` | Supir Budi Santoso (Armada `ARM-01`, `id_akun = 2`) |
| `SUPIR` | `supir2@transtrack.id` | `supir123` | Supir Dedi Supriyadi (Armada `ARM-02`, `id_akun = 3`) |
| `PENGGUNA` | `pengguna@transtrack.id` | `user123` | Penumpang umum (`id_akun = 4`) |

---

## 2. Endpoint Autentikasi & Cek Server (`FR-01`)

### A. Cek Kesehatan Server & Database
* **Endpoint**: `GET /api/health` (Publik)
* **Response `200 OK`**:
  ```json
  {
    "aplikasi": "TransTrack Backend Services",
    "statusServer": "ONLINE",
    "statusDatabase": "TERHUBUNG",
    "jenisDatabase": "PostgreSQL",
    "namaDatabase": "transtrack_db",
    "jumlahTabel": 11
  }
  ```

### B. Registrasi Akun Baru
* **Endpoint**: `POST /api/auth/register` (Publik)
* **Request Body**:
  ```json
  {
    "nama": "Nama Lengkap",
    "email": "user@email.com",
    "noHp": "081234567890",
    "password": "password123",
    "role": "PENGGUNA"
  }
  ```
  *(Nilai `role` yang valid: `PENGGUNA`, `ADMIN`, atau `SUPIR`. Jika dikosongkan otomatis menjadi `PENGGUNA`).*

### C. Login Pengguna
* **Endpoint**: `POST /api/auth/login` (Publik)
* **Request Body**:
  ```json
  {
    "email": "pengguna@transtrack.id",
    "password": "user123"
  }
  ```
* **Response `200 OK`**:
  ```json
  {
    "pesan": "Login berhasil!",
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "idAkun": 4,
    "nama": "Faishal Farras",
    "email": "pengguna@transtrack.id",
    "role": "PENGGUNA",
    "statusOnline": true
  }
  ```

### D. Cek Profil Saat Ini & Logout
* **Cek Profil**: `GET /api/auth/me` *(Header: `Authorization: Bearer <token>`)*
* **Logout**: `POST /api/auth/logout` *(Header: `Authorization: Bearer <token>`)*

---

## 3. Endpoint Fitur Pengguna (`FR-02` s.d. `FR-06`)

*(Semua endpoint di bagian ini wajib membawa header `Authorization: Bearer <token>`).*

### A. Daftar Trayek Aktif & Tarif (`FR-02`, `FR-07`)
* **Endpoint**: `GET /api/transport/trayek`
* **Response `200 OK`**:
  ```json
  [
    {
      "idTrayek": 1,
      "kodeTrayek": "TRK-01",
      "namaTrayek": "Koridor 1: Cibiru - Alun-Alun Bandung",
      "titikAwal": "Bundaran Cibiru",
      "titikAkhir": "Alun-Alun Bandung",
      "tarif": [
        { "kategoriPenumpang": "UMUM", "nominal": 5000 },
        { "kategoriPenumpang": "MAHASISWA", "nominal": 3500 }
      ]
    }
  ]
  ```

### B. Pencarian Titik Halte (`FR-02`)
* **Endpoint**: `GET /api/transport/halte?keyword=cibiru` *(parameter `keyword` bersifat opsional)*
* **Response `200 OK`**:
  ```json
  [
    {
      "idHalte": 1,
      "namaHalte": "Halte Bundaran Cibiru",
      "alamat": "Jl. Soekarno-Hatta, Cibiru, Bandung",
      "latitude": -6.9398,
      "longitude": 107.7176
    }
  ]
  ```

### C. Rekomendasi Rute Tercepat (`FR-04`)
* **Endpoint**: `GET /api/transport/rute/rekomendasi` *(opsional tambah `?idTrayek=1`)*
* **Response `200 OK`** *(otomatis terurut dari `estimasiWaktuMenit` terkecil)*:
  ```json
  [
    {
      "idRute": 2,
      "namaRute": "Rute Cepat Cicaheum - Dago - Ledeng",
      "kodeTrayek": "TRK-02",
      "namaTrayek": "Koridor 2: Cicaheum - Ledeng",
      "estimasiWaktuMenit": 35,
      "jarakKm": 11.2,
      "daftarHalte": [
        {
          "urutan": 1,
          "idHalte": 3,
          "namaHalte": "Halte Terminal Cicaheum",
          "latitude": -6.9022,
          "longitude": 107.6552
        }
      ]
    }
  ]
  ```

### D. Monitoring Posisi & Kepadatan Armada (`FR-03`, `FR-05`)
* **Endpoint**: `GET /api/monitoring/armada`
* **Response `200 OK`**:
  ```json
  [
    {
      "idArmada": 1,
      "kodeArmada": "ARM-01",
      "platNomor": "D 7001 AA",
      "kodeTrayek": "TRK-01",
      "namaTrayek": "Koridor 1: Cibiru - Alun-Alun Bandung",
      "namaSupir": "Budi Santoso (Supir)",
      "kapasitasMaksimal": 40,
      "jumlahPenumpang": 18,
      "statusKepadatan": "TERSEDIA",
      "statusGps": "ONLINE",
      "latitude": -6.935,
      "longitude": 107.7175,
      "kecepatanKmh": 32.5,
      "updateTerakhir": "2026-12-02T14:00:00"
    }
  ]
  ```
  *(Nilai `statusKepadatan` otomatis dihitung backend: `TERSEDIA`, `PADAT` jika $\ge 75\%$, atau `PENUH` jika $100\%$).*

### E. Kirim Laporan Keluhan & Riwayat Laporan (`FR-06`)
* **Kirim Laporan**: `POST /api/laporan`
  ```json
  {
    "idArmada": 1,
    "kategoriMasalah": "Kepadatan Penumpang",
    "deskripsi": "Bus penuh saat jam berangkat kuliah."
  }
  ```
* **Lihat Laporan Saya**: `GET /api/laporan/saya`

---

## 4. Endpoint Khusus Administrator (`FR-07` s.d. `FR-09`)

*(Wajib login menggunakan akun ber-role `ADMIN`. Selain `ADMIN` akan ditolak dengan status `403 Forbidden`).*

* **Lihat Semua Trayek (Aktif & Nonaktif)**: `GET /api/admin/trayek`
* **Tambah Trayek Baru**: `POST /api/admin/trayek`
  ```json
  {
    "kodeTrayek": "TRK-03",
    "namaTrayek": "Koridor 3: Antapani - Stasiun Hall",
    "titikAwal": "Terminal Antapani",
    "titikAkhir": "Stasiun Hall Bandung",
    "isAktif": true
  }
  ```
* **Update Trayek / Nonaktifkan Trayek**: `PUT /api/admin/trayek/{idTrayek}`
  ```json
  {
    "namaTrayek": "Koridor 1: Cibiru - Alun-Alun (Ekspres)",
    "isAktif": true
  }
  ```
* **Atur / Ubah Tarif Trayek (`BR-08`)**: `POST /api/admin/tarif`
  ```json
  {
    "idTrayek": 1,
    "kategoriPenumpang": "UMUM",
    "nominal": 5000
  }
  ```
* **Monitoring Semua Armada Admin**: `GET /api/admin/armada`
* **Tambah Armada & Tugaskan Supir (`BR-03`)**: `POST /api/admin/armada`
  ```json
  {
    "kodeArmada": "ARM-03",
    "platNomor": "D 7003 AC",
    "idTrayek": 1,
    "idSupir": 3,
    "kapasitasMaksimal": 35
  }
  ```
* **Lihat Semua Laporan Masuk**: `GET /api/admin/laporan`
* **Tindak Lanjut Status Laporan (`FR-09` State Machine)**: `PUT /api/admin/laporan/{idLaporan}/status`
  * Urutan wajib: `PENDING` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `DITINDAKLANJUTI` $\rightarrow$ `CLOSED`.
  ```json
  {
    "statusBaru": "UNDER_REVIEW",
    "catatanAdmin": "Laporan sedang diverifikasi petugas."
  }
  ```

---

## 5. Endpoint Khusus Supir (`FR-05` & `FR-10`)

*(Wajib login menggunakan akun ber-role `SUPIR`).*

* **Info Armada yang Dipegang Supir**: `GET /api/supir/armada-saya`
* **Kirim Titik GPS & Jumlah Penumpang Terbaru**: `POST /api/supir/posisi`
  ```json
  {
    "latitude": -6.9255,
    "longitude": 107.6350,
    "kecepatanKmh": 40.5,
    "jumlahPenumpang": 25,
    "statusGps": "ONLINE"
  }
  ```
* **Ambil Notifikasi Perubahan Trayek/Tarif**: `GET /api/supir/notifikasi`
* **Tandai Notifikasi Sudah Dibaca**: `PUT /api/supir/notifikasi/{idNotifikasi}/baca`

---

## 6. Integrasi Real-Time WebSocket (STOMP)

Frontend dapat berlangganan (*subscribe*) ke broker `ws://localhost:8080/ws` menggunakan pustaka `@stomp/stompjs`:

1. **Topik Posisi Armada Real-Time**: `/topic/armada`
   * Mengirim objek JSON `ArmadaMonitoringResponse` setiap kali supir memanggil `POST /api/supir/posisi` (gunakan untuk menggerakkan marker bus di peta Leaflet.js secara langsung).
2. **Topik Notifikasi Supir**: `/topic/notifikasi/{idAkunSupir}` *(contoh: `/topic/notifikasi/2`)*
   * Mengirim objek JSON notifikasi secara langsung saat Admin mengubah tarif atau trayek.