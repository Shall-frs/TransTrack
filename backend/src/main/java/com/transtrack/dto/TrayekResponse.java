package com.transtrack.dto;

import java.util.List;

public class TrayekResponse {
    private Integer idTrayek;
    private String kodeTrayek;
    private String namaTrayek;
    private String titikAwal;
    private String titikAkhir;
    private List<TarifItem> tarif;

    public TrayekResponse(Integer idTrayek, String kodeTrayek, String namaTrayek,
                          String titikAwal, String titikAkhir, List<TarifItem> tarif) {
        this.idTrayek = idTrayek;
        this.kodeTrayek = kodeTrayek;
        this.namaTrayek = namaTrayek;
        this.titikAwal = titikAwal;
        this.titikAkhir = titikAkhir;
        this.tarif = tarif;
    }

    public Integer getIdTrayek() { return idTrayek; }
    public String getKodeTrayek() { return kodeTrayek; }
    public String getNamaTrayek() { return namaTrayek; }
    public String getTitikAwal() { return titikAwal; }
    public String getTitikAkhir() { return titikAkhir; }
    public List<TarifItem> getTarif() { return tarif; }

    public static class TarifItem {
        private String kategoriPenumpang;
        private Integer nominal;

        public TarifItem(String kategoriPenumpang, Integer nominal) {
            this.kategoriPenumpang = kategoriPenumpang;
            this.nominal = nominal;
        }

        public String getKategoriPenumpang() { return kategoriPenumpang; }
        public Integer getNominal() { return nominal; }
    }
}