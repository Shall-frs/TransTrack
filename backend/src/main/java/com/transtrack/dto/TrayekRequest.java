package com.transtrack.dto;

public class TrayekRequest {
    private String kodeTrayek;
    private String namaTrayek;
    private String titikAwal;
    private String titikAkhir;
    private Boolean isAktif;

    public String getKodeTrayek() { return kodeTrayek; }
    public void setKodeTrayek(String kodeTrayek) { this.kodeTrayek = kodeTrayek; }

    public String getNamaTrayek() { return namaTrayek; }
    public void setNamaTrayek(String namaTrayek) { this.namaTrayek = namaTrayek; }

    public String getTitikAwal() { return titikAwal; }
    public void setTitikAwal(String titikAwal) { this.titikAwal = titikAwal; }

    public String getTitikAkhir() { return titikAkhir; }
    public void setTitikAkhir(String titikAkhir) { this.titikAkhir = titikAkhir; }

    public Boolean getIsAktif() { return isAktif; }
    public void setIsAktif(Boolean isAktif) { this.isAktif = isAktif; }
}