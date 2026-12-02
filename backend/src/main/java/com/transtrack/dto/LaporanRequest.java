package com.transtrack.dto;

public class LaporanRequest {
    private Integer idArmada;
    private String kategoriMasalah;
    private String deskripsi;

    public Integer getIdArmada() { return idArmada; }
    public void setIdArmada(Integer idArmada) { this.idArmada = idArmada; }

    public String getKategoriMasalah() { return kategoriMasalah; }
    public void setKategoriMasalah(String kategoriMasalah) { this.kategoriMasalah = kategoriMasalah; }

    public String getDeskripsi() { return deskripsi; }
    public void setDeskripsi(String deskripsi) { this.deskripsi = deskripsi; }
}