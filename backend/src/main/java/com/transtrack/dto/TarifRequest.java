package com.transtrack.dto;

public class TarifRequest {
    private Integer idTrayek;
    private String kategoriPenumpang; // Misal: UMUM, MAHASISWA, PELAJAR
    private Integer nominal;

    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }

    public String getKategoriPenumpang() { return kategoriPenumpang; }
    public void setKategoriPenumpang(String kategoriPenumpang) { this.kategoriPenumpang = kategoriPenumpang; }

    public Integer getNominal() { return nominal; }
    public void setNominal(Integer nominal) { this.nominal = nominal; }
}