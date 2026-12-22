-- ============================================================================
-- SCHEMA DATABASE TRANSTRACK (PostgreSQL)
-- Sistem Informasi Pelacakan & Operasional Transportasi Publik
-- ============================================================================

BEGIN;

-- Hapus tabel jika sudah ada (urutan terbalik dari dependensi foreign key)
DROP TABLE IF EXISTS password_reset_otp CASCADE;
DROP TABLE IF EXISTS lampiran_media CASCADE;
DROP TABLE IF EXISTS notifikasi CASCADE;
DROP TABLE IF EXISTS laporan CASCADE;
DROP TABLE IF EXISTS status_kapasitas CASCADE;
DROP TABLE IF EXISTS armada CASCADE;
DROP TABLE IF EXISTS tarif_transportasi CASCADE;
DROP TABLE IF EXISTS halte CASCADE;
DROP TABLE IF EXISTS rute CASCADE;
DROP TABLE IF EXISTS trayek CASCADE;
DROP TABLE IF EXISTS supir CASCADE;
DROP TABLE IF EXISTS admin CASCADE;
DROP TABLE IF EXISTS pengguna CASCADE;
DROP TABLE IF EXISTS akun CASCADE;

-- 1. Tabel Akun
CREATE TABLE akun (
    id_akun SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    no_hp VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('PENGGUNA', 'ADMIN', 'SUPIR')),
    status_online BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Pengguna (Penumpang)
CREATE TABLE pengguna (
    id_pengguna SERIAL PRIMARY KEY,
    id_akun INT UNIQUE NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    preferensi_notifikasi BOOLEAN NOT NULL DEFAULT TRUE,
    preferensi_bahasa VARCHAR(10) NOT NULL DEFAULT 'id',
    preferensi_rute_favorit VARCHAR(100)
);

-- 3. Tabel Admin
CREATE TABLE admin (
    id_admin SERIAL PRIMARY KEY,
    id_akun INT UNIQUE NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    jabatan VARCHAR(80) NOT NULL,
    unit_kerja VARCHAR(80) NOT NULL
);

-- 4. Tabel Supir
CREATE TABLE supir (
    id_supir SERIAL PRIMARY KEY,
    id_akun INT UNIQUE NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    no_sim VARCHAR(30) UNIQUE NOT NULL,
    no_telepon VARCHAR(20) NOT NULL,
    status_perangkat VARCHAR(20) NOT NULL DEFAULT 'offline' CHECK (status_perangkat IN ('online', 'offline', 'gangguan'))
);

-- 5. Tabel Trayek
CREATE TABLE trayek (
    id_trayek SERIAL PRIMARY KEY,
    kode_trayek VARCHAR(20) UNIQUE NOT NULL,
    nama_trayek VARCHAR(150) NOT NULL,
    status_aktif BOOLEAN NOT NULL DEFAULT TRUE
);

-- 6. Tabel Rute
CREATE TABLE rute (
    id_rute SERIAL PRIMARY KEY,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek) ON DELETE CASCADE,
    nama_rute VARCHAR(150) NOT NULL,
    estimasi_waktu_menit INT NOT NULL CHECK (estimasi_waktu_menit > 0),
    jarak_km NUMERIC(6, 2) NOT NULL CHECK (jarak_km > 0)
);

-- 7. Tabel Halte
CREATE TABLE halte (
    id_halte SERIAL PRIMARY KEY,
    id_rute INT NOT NULL REFERENCES rute(id_rute) ON DELETE CASCADE,
    nama_halte VARCHAR(120) NOT NULL,
    urutan_halte INT NOT NULL DEFAULT 1,
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL
);

-- 8. Tabel Tarif Transportasi
CREATE TABLE tarif_transportasi (
    id_tarif SERIAL PRIMARY KEY,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek) ON DELETE CASCADE,
    kategori_penumpang VARCHAR(50) NOT NULL CHECK (kategori_penumpang IN ('Umum', 'Pelajar/Mahasiswa', 'Lansia/Disabilitas')),
    nominal_tarif NUMERIC(10, 2) NOT NULL CHECK (nominal_tarif >= 0),
    berlaku_sejak DATE NOT NULL,
    status_tarif VARCHAR(20) NOT NULL DEFAULT 'aktif' CHECK (status_tarif IN ('aktif', 'nonaktif'))
);

-- 9. Tabel Armada
CREATE TABLE armada (
    id_armada SERIAL PRIMARY KEY,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek) ON DELETE RESTRICT,
    id_supir INT REFERENCES supir(id_supir) ON DELETE SET NULL,
    nomor_polisi VARCHAR(20) UNIQUE NOT NULL,
    kode_armada VARCHAR(30) UNIQUE NOT NULL,
    jenis_kendaraan VARCHAR(50) NOT NULL,
    kapasitas_maks INT NOT NULL CHECK (kapasitas_maks > 0),
    latitude_terkini NUMERIC(10, 7),
    longitude_terkini NUMERIC(10, 7),
    kecepatan_kmh NUMERIC(5, 2) DEFAULT 0,
    status_operasi VARCHAR(25) NOT NULL DEFAULT 'beroperasi' CHECK (status_operasi IN ('beroperasi', 'standby', 'perawatan', 'nonaktif')),
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Tabel Status Kapasitas
CREATE TABLE status_kapasitas (
    id_status SERIAL PRIMARY KEY,
    id_armada INT NOT NULL REFERENCES armada(id_armada) ON DELETE CASCADE,
    jumlah_penumpang INT NOT NULL CHECK (jumlah_penumpang >= 0),
    persentase_kepadatan NUMERIC(5, 2) NOT NULL CHECK (persentase_kepadatan >= 0),
    kategori_kepadatan VARCHAR(20) NOT NULL CHECK (kategori_kepadatan IN ('Sepi', 'Sedang', 'Padat', 'Penuh')),
    waktu_update TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. Tabel Laporan
CREATE TABLE laporan (
    id_laporan SERIAL PRIMARY KEY,
    id_pengguna INT NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
    id_armada INT REFERENCES armada(id_armada) ON DELETE SET NULL,
    id_admin INT REFERENCES admin(id_admin) ON DELETE SET NULL,
    kategori_masalah VARCHAR(60) NOT NULL,
    deskripsi_laporan TEXT NOT NULL,
    latitude_kejadian NUMERIC(10, 7),
    longitude_kejadian NUMERIC(10, 7),
    status_laporan VARCHAR(25) NOT NULL DEFAULT 'menunggu' CHECK (status_laporan IN ('menunggu', 'diproses', 'selesai', 'ditolak')),
    waktu_lapor TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    catatan_admin TEXT
);

-- 12. Tabel Notifikasi
CREATE TABLE notifikasi (
    id_notifikasi SERIAL PRIMARY KEY,
    id_supir INT REFERENCES supir(id_supir) ON DELETE CASCADE,
    id_trayek INT REFERENCES trayek(id_trayek) ON DELETE CASCADE,
    judul_notifikasi VARCHAR(150) NOT NULL,
    pesan TEXT NOT NULL,
    jenis_perubahan VARCHAR(50) NOT NULL,
    status_pengiriman VARCHAR(20) NOT NULL DEFAULT 'terkirim' CHECK (status_pengiriman IN ('pending', 'terkirim', 'dibaca', 'gagal')),
    waktu_kirim TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Tabel Lampiran Media
CREATE TABLE lampiran_media (
    id_lampiran SERIAL PRIMARY KEY,
    id_laporan INT REFERENCES laporan(id_laporan) ON DELETE CASCADE,
    nama_file VARCHAR(255) NOT NULL,
    ukuran_bytes BIGINT NOT NULL CHECK (ukuran_bytes > 0),
    tipe_file VARCHAR(50) NOT NULL,
    kategori_referensi VARCHAR(50) NOT NULL,
    keterangan TEXT,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 14. Tabel Pendukung Autentikasi: Password Reset OTP
CREATE TABLE password_reset_otp (
    id_otp SERIAL PRIMARY KEY,
    id_akun INT NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    kode_otp VARCHAR(6) NOT NULL,
    metode_kirim VARCHAR(20) NOT NULL CHECK (metode_kirim IN ('email', 'sms')),
    expired_at TIMESTAMP NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabel ke-15: Revokasi JWT & manajemen sesi aktif di server
CREATE TABLE IF NOT EXISTS sesi_login (
    id_sesi         SERIAL PRIMARY KEY,
    id_akun         INTEGER NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    token_jwt       TEXT NOT NULL UNIQUE,
    status_sesi     VARCHAR(20) NOT NULL DEFAULT 'aktif'
                    CHECK (status_sesi IN ('aktif', 'logout', 'kadaluarsa')),
    waktu_login     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    waktu_expired   TIMESTAMP NOT NULL,
    waktu_logout    TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sesi_login_id_akun
    ON sesi_login(id_akun);

CREATE INDEX IF NOT EXISTS idx_sesi_login_token_aktif
    ON sesi_login(token_jwt)
    WHERE status_sesi = 'aktif';

-- Indeks untuk optimasi query pelacakan & autentikasi
CREATE INDEX idx_akun_email ON akun(email);
CREATE INDEX idx_akun_no_hp ON akun(no_hp);
CREATE INDEX idx_rute_trayek ON rute(id_trayek);
CREATE INDEX idx_halte_rute ON halte(id_rute);
CREATE INDEX idx_armada_trayek ON armada(id_trayek);
CREATE INDEX idx_status_kapasitas_armada ON status_kapasitas(id_armada, waktu_update DESC);
CREATE INDEX idx_laporan_status ON laporan(status_laporan);
CREATE INDEX idx_notifikasi_trayek ON notifikasi(id_trayek);
CREATE INDEX idx_otp_akun ON password_reset_otp(id_akun, is_used);

COMMIT;
