package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "laporan")
public class Laporan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_laporan")
    private Integer idLaporan;

    @Column(name = "nomor_tiket", nullable = false, unique = true, length = 30)
    private String nomorTiket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_pengguna", nullable = false)
    private Akun pengguna;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_armada", nullable = false)
    private Armada armada;

    @Column(name = "kategori_masalah", nullable = false, length = 50)
    private String kategoriMasalah;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String deskripsi;

    @Column(name = "status_laporan", nullable = false, length = 25)
    private String statusLaporan = "PENDING";

    @Column(name = "catatan_admin", columnDefinition = "TEXT")
    private String catatanAdmin;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Laporan() {}

    public Integer getIdLaporan() { return idLaporan; }
    public void setIdLaporan(Integer idLaporan) { this.idLaporan = idLaporan; }

    public String getNomorTiket() { return nomorTiket; }
    public void setNomorTiket(String nomorTiket) { this.nomorTiket = nomorTiket; }

    public Akun getPengguna() { return pengguna; }
    public void setPengguna(Akun pengguna) { this.pengguna = pengguna; }

    public Armada getArmada() { return armada; }
    public void setArmada(Armada armada) { this.armada = armada; }

    public String getKategoriMasalah() { return kategoriMasalah; }
    public void setKategoriMasalah(String kategoriMasalah) { this.kategoriMasalah = kategoriMasalah; }

    public String getDeskripsi() { return deskripsi; }
    public void setDeskripsi(String deskripsi) { this.deskripsi = deskripsi; }

    public String getStatusLaporan() { return statusLaporan; }
    public void setStatusLaporan(String statusLaporan) { this.statusLaporan = statusLaporan; }

    public String getCatatanAdmin() { return catatanAdmin; }
    public void setCatatanAdmin(String catatanAdmin) { this.catatanAdmin = catatanAdmin; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}