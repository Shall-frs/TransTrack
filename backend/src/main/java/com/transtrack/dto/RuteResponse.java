package com.transtrack.dto;

import java.util.List;

public class RuteResponse {
    private Integer idRute;
    private String namaRute;
    private String kodeTrayek;
    private String namaTrayek;
    private Integer estimasiWaktuMenit;
    private Double jarakKm;
    private List<HalteUrutanItem> daftarHalte;

    public RuteResponse(Integer idRute, String namaRute, String kodeTrayek,
                        String namaTrayek, Integer estimasiWaktuMenit,
                        Double jarakKm, List<HalteUrutanItem> daftarHalte) {
        this.idRute = idRute;
        this.namaRute = namaRute;
        this.kodeTrayek = kodeTrayek;
        this.namaTrayek = namaTrayek;
        this.estimasiWaktuMenit = estimasiWaktuMenit;
        this.jarakKm = jarakKm;
        this.daftarHalte = daftarHalte;
    }

    public Integer getIdRute() { return idRute; }
    public String getNamaRute() { return namaRute; }
    public String getKodeTrayek() { return kodeTrayek; }
    public String getNamaTrayek() { return namaTrayek; }
    public Integer getEstimasiWaktuMenit() { return estimasiWaktuMenit; }
    public Double getJarakKm() { return jarakKm; }
    public List<HalteUrutanItem> getDaftarHalte() { return daftarHalte; }

    public static class HalteUrutanItem {
        private Integer urutan;
        private Integer idHalte;
        private String namaHalte;
        private Double latitude;
        private Double longitude;

        public HalteUrutanItem(Integer urutan, Integer idHalte, String namaHalte,
                               Double latitude, Double longitude) {
            this.urutan = urutan;
            this.idHalte = idHalte;
            this.namaHalte = namaHalte;
            this.latitude = latitude;
            this.longitude = longitude;
        }

        public Integer getUrutan() { return urutan; }
        public Integer getIdHalte() { return idHalte; }
        public String getNamaHalte() { return namaHalte; }
        public Double getLatitude() { return latitude; }
        public Double getLongitude() { return longitude; }
    }
}