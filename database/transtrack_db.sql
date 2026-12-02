-- ============================================================================
-- SKEMA BASIS DATA TRANSTRACK (PostgreSQL)
-- Menyelaraskan Class Diagram, State Machine Diagram, & Business Rules
-- ============================================================================

-- 1. Tabel Akun (Eksklusif: PENGGUNA, ADMIN, atau SUPIR - BR-01)
CREATE TABLE IF NOT EXISTS akun (
    id_akun SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    no_hp VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('PENGGUNA', 'ADMIN', 'SUPIR')),
    status_online BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Sesi Login (Komposisi dengan Akun - FR-01)
CREATE TABLE IF NOT EXISTS sesi_login (
    id_sesi SERIAL PRIMARY KEY,
    id_akun INT NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expired_at TIMESTAMP NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. Tabel Trayek (BR-04: memiliki status aktif/nonaktif)
CREATE TABLE IF NOT EXISTS trayek (
    id_trayek SERIAL PRIMARY KEY,
    kode_trayek VARCHAR(20) UNIQUE NOT NULL,
    nama_trayek VARCHAR(100) NOT NULL,
    titik_awal VARCHAR(100) NOT NULL,
    titik_akhir VARCHAR(100) NOT NULL,
    is_aktif BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Tabel Halte
CREATE TABLE IF NOT EXISTS halte (
    id_halte SERIAL PRIMARY KEY,
    nama_halte VARCHAR(100) NOT NULL,
    alamat VARCHAR(200) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL
);

-- 5. Tabel Rute (Menyimpan estimasi waktu tercepat - FR-04)
CREATE TABLE IF NOT EXISTS rute (
    id_rute SERIAL PRIMARY KEY,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek) ON DELETE CASCADE,
    nama_rute VARCHAR(120) NOT NULL,
    estimasi_waktu_menit INT NOT NULL CHECK (estimasi_waktu_menit > 0),
    jarak_km DOUBLE PRECISION NOT NULL CHECK (jarak_km > 0)
);

-- 6. Tabel Rute_Halte (Urutan halte pada setiap rute)
CREATE TABLE IF NOT EXISTS rute_halte (
    id_rute_halte SERIAL PRIMARY KEY,
    id_rute INT NOT NULL REFERENCES rute(id_rute) ON DELETE CASCADE,
    id_halte INT NOT NULL REFERENCES halte(id_halte) ON DELETE CASCADE,
    urutan_halte INT NOT NULL CHECK (urutan_halte >= 1)
);

-- 7. Tabel Tarif (BR-08: nominal wajib bernilai positif)
CREATE TABLE IF NOT EXISTS tarif (
    id_tarif SERIAL PRIMARY KEY,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek) ON DELETE CASCADE,
    kategori_penumpang VARCHAR(50) NOT NULL DEFAULT 'UMUM',
    nominal INT NOT NULL CHECK (nominal > 0),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tabel Armada (BR-03 & BR-05: 1 armada beroperasi pada 1 trayek)
CREATE TABLE IF NOT EXISTS armada (
    id_armada SERIAL PRIMARY KEY,
    kode_armada VARCHAR(20) UNIQUE NOT NULL,
    plat_nomor VARCHAR(20) UNIQUE NOT NULL,
    id_trayek INT NOT NULL REFERENCES trayek(id_trayek),
    id_supir INT UNIQUE REFERENCES akun(id_akun),
    kapasitas_maksimal INT NOT NULL CHECK (kapasitas_maksimal > 0),
    jumlah_penumpang INT DEFAULT 0 CHECK (jumlah_penumpang >= 0),
    status_gps VARCHAR(20) NOT NULL DEFAULT 'ONLINE' CHECK (status_gps IN ('ONLINE', 'OFFLINE'))
);

-- 9. Tabel Posisi Armada (Komposisi dengan Armada - FR-05 & FR-08)
CREATE TABLE IF NOT EXISTS posisi_armada (
    id_posisi SERIAL PRIMARY KEY,
    id_armada INT NOT NULL REFERENCES armada(id_armada) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    kecepatan_kmh DOUBLE PRECISION DEFAULT 0,
    waktu_catat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Tabel Laporan (State Machine & BR-07: siklus status terkunci)
CREATE TABLE IF NOT EXISTS laporan (
    id_laporan SERIAL PRIMARY KEY,
    nomor_tiket VARCHAR(30) UNIQUE NOT NULL,
    id_pengguna INT NOT NULL REFERENCES akun(id_akun),
    id_armada INT NOT NULL REFERENCES armada(id_armada),
    kategori_masalah VARCHAR(50) NOT NULL,
    deskripsi TEXT NOT NULL,
    status_laporan VARCHAR(25) NOT NULL DEFAULT 'PENDING'
        CHECK (status_laporan IN ('PENDING', 'UNDER_REVIEW', 'DITINDAKLANJUTI', 'CLOSED')),
    catatan_admin TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. Tabel Notifikasi Supir (FR-10 & BR-09: antrean offline PENDING -> TERKIRIM)
CREATE TABLE IF NOT EXISTS notifikasi (
    id_notifikasi SERIAL PRIMARY KEY,
    id_supir INT NOT NULL REFERENCES akun(id_akun) ON DELETE CASCADE,
    id_trayek INT REFERENCES trayek(id_trayek) ON DELETE SET NULL,
    judul VARCHAR(120) NOT NULL,
    pesan TEXT NOT NULL,
    status_kirim VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status_kirim IN ('PENDING', 'TERKIRIM', 'DIBACA')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP
);

-- ============================================================================
-- DATA AWAL SIMULASI (DUMMY DATA) UNTUK PENGUJIAN FITUR TRANSTRACK
-- ============================================================================

INSERT INTO akun (id_akun, nama, email, no_hp, password_hash, role, status_online) VALUES
(1, 'Admin TransTrack', 'admin@transtrack.id', '08110000001', 'admin123', 'ADMIN', TRUE),
(2, 'Budi Santoso (Supir)', 'supir1@transtrack.id', '08110000002', 'supir123', 'SUPIR', TRUE),
(3, 'Dedi Supriyadi (Supir)', 'supir2@transtrack.id', '08110000003', 'supir123', 'SUPIR', FALSE),
(4, 'Faishal Farras', 'pengguna@transtrack.id', '08110000004', 'user123', 'PENGGUNA', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO trayek (id_trayek, kode_trayek, nama_trayek, titik_awal, titik_akhir, is_aktif) VALUES
(1, 'TRK-01', 'Koridor 1: Cibiru - Alun-Alun Bandung', 'Bundaran Cibiru', 'Alun-Alun Bandung', TRUE),
(2, 'TRK-02', 'Koridor 2: Cicaheum - Ledeng', 'Terminal Cicaheum', 'Terminal Ledeng', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO halte (id_halte, nama_halte, alamat, latitude, longitude) VALUES
(1, 'Halte Bundaran Cibiru', 'Jl. Soekarno-Hatta, Cibiru, Bandung', -6.9398, 107.7176),
(2, 'Halte UIN SGD Bandung', 'Jl. A.H. Nasution No.105, Cibiru', -6.9311, 107.7174),
(3, 'Halte Terminal Cicaheum', 'Jl. Jend. Ahmad Yani, Cicaheum', -6.9022, 107.6552),
(4, 'Halte Alun-Alun Bandung', 'Jl. Asia Afrika, Regol, Bandung', -6.9218, 107.6071)
ON CONFLICT DO NOTHING;

INSERT INTO rute (id_rute, id_trayek, nama_rute, estimasi_waktu_menit, jarak_km) VALUES
(1, 1, 'Rute Reguler Cibiru - Asia Afrika', 45, 14.5),
(2, 2, 'Rute Cepat Cicaheum - Dago - Ledeng', 35, 11.2)
ON CONFLICT DO NOTHING;

INSERT INTO rute_halte (id_rute_halte, id_rute, id_halte, urutan_halte) VALUES
(1, 1, 1, 1),
(2, 1, 2, 2),
(3, 1, 4, 3),
(4, 2, 3, 1),
(5, 2, 4, 2)
ON CONFLICT DO NOTHING;

INSERT INTO tarif (id_tarif, id_trayek, kategori_penumpang, nominal) VALUES
(1, 1, 'UMUM', 5000),
(2, 2, 'UMUM', 5000)
ON CONFLICT DO NOTHING;

INSERT INTO armada (id_armada, kode_armada, plat_nomor, id_trayek, id_supir, kapasitas_maksimal, jumlah_penumpang, status_gps) VALUES
(1, 'ARM-01', 'D 7001 AA', 1, 2, 40, 18, 'ONLINE'),
(2, 'ARM-02', 'D 7002 AB', 2, 3, 30, 27, 'OFFLINE')
ON CONFLICT DO NOTHING;

INSERT INTO posisi_armada (id_posisi, id_armada, latitude, longitude, kecepatan_kmh) VALUES
(1, 1, -6.9350, 107.7175, 32.5),
(2, 2, -6.9022, 107.6552, 0.0)
ON CONFLICT DO NOTHING;

INSERT INTO laporan (id_laporan, nomor_tiket, id_pengguna, id_armada, kategori_masalah, deskripsi, status_laporan) VALUES
(1, 'TKT-20261201-001', 4, 1, 'Kepadatan Penumpang', 'Bus cukup penuh pada jam berangkat kuliah di sekitar Cibiru.', 'PENDING')
ON CONFLICT DO NOTHING;

-- Menyelaraskan urutan auto-increment (SEQUENCE) setelah insert manual di atas
SELECT setval('akun_id_akun_seq', (SELECT MAX(id_akun) FROM akun));
SELECT setval('trayek_id_trayek_seq', (SELECT MAX(id_trayek) FROM trayek));
SELECT setval('halte_id_halte_seq', (SELECT MAX(id_halte) FROM halte));
SELECT setval('rute_id_rute_seq', (SELECT MAX(id_rute) FROM rute));
SELECT setval('rute_halte_id_rute_halte_seq', (SELECT MAX(id_rute_halte) FROM rute_halte));
SELECT setval('tarif_id_tarif_seq', (SELECT MAX(id_tarif) FROM tarif));
SELECT setval('armada_id_armada_seq', (SELECT MAX(id_armada) FROM armada));
SELECT setval('posisi_armada_id_posisi_seq', (SELECT MAX(id_posisi) FROM posisi_armada));
SELECT setval('laporan_id_laporan_seq', (SELECT MAX(id_laporan) FROM laporan));