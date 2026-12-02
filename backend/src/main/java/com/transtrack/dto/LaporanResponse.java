package com.transtrack.dto;

import java.time.LocalDateTime;

public class LaporanResponse {
    private Integer idLaporan;
    private String nomorTiket;
    private String namaPelapor;
    private String kodeArmada;
    private String platNomor;
    private String kategoriMasalah;
    private String deskripsi;
    private String statusLaporan;
    private String catatanAdmin;
    private LocalDateTime createdAt;

    public LaporanResponse(Integer idLaporan, String nomorTiket, String namaPelapor,
                           String kodeArmada, String platNomor, String kategoriMasalah,
                           String deskripsi, String statusLaporan, String catatanAdmin,
                           LocalDateTime createdAt) {
        this.idLaporan = idLaporan;
        this.nomorTiket = nomorTiket;
        this.namaPelapor = namaPelapor;
        this.kodeArmada = kodeArmada;
        this.platNomor = platNomor;
        this.kategoriMasalah = kategoriMasalah;
        this.deskripsi = deskripsi;
        this.statusLaporan = statusLaporan;
        this.catatanAdmin = catatanAdmin;
        this.createdAt = createdAt;
    }

    public Integer getIdLaporan() { return idLaporan; }
    public String getNomorTiket() { return nomorTiket; }
    public String getNamaPelapor() { return namaPelapor; }
    public String getKodeArmada() { return kodeArmada; }
    public String getPlatNomor() { return platNomor; }
    public String getKategoriMasalah() { return kategoriMasalah; }
    public String getDeskripsi() { return deskripsi; }
    public String getStatusLaporan() { return statusLaporan; }
    public String getCatatanAdmin() { return catatanAdmin; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}