package com.transtrack.dto;

import java.time.LocalDateTime;

public class ArmadaMonitoringResponse {
    private Integer idArmada;
    private String kodeArmada;
    private String platNomor;
    private String kodeTrayek;
    private String namaTrayek;
    private String namaSupir;
    private Integer kapasitasMaksimal;
    private Integer jumlahPenumpang;
    private String statusKepadatan; // TERSEDIA, PADAT, atau PENUH
    private String statusGps;
    private Double latitude;
    private Double longitude;
    private Double kecepatanKmh;
    private LocalDateTime updateTerakhir;

    public ArmadaMonitoringResponse(Integer idArmada, String kodeArmada, String platNomor,
                                    String kodeTrayek, String namaTrayek, String namaSupir,
                                    Integer kapasitasMaksimal, Integer jumlahPenumpang,
                                    String statusKepadatan, String statusGps,
                                    Double latitude, Double longitude, Double kecepatanKmh,
                                    LocalDateTime updateTerakhir) {
        this.idArmada = idArmada;
        this.kodeArmada = kodeArmada;
        this.platNomor = platNomor;
        this.kodeTrayek = kodeTrayek;
        this.namaTrayek = namaTrayek;
        this.namaSupir = namaSupir;
        this.kapasitasMaksimal = kapasitasMaksimal;
        this.jumlahPenumpang = jumlahPenumpang;
        this.statusKepadatan = statusKepadatan;
        this.statusGps = statusGps;
        this.latitude = latitude;
        this.longitude = longitude;
        this.kecepatanKmh = kecepatanKmh;
        this.updateTerakhir = updateTerakhir;
    }

    public Integer getIdArmada() { return idArmada; }
    public String getKodeArmada() { return kodeArmada; }
    public String getPlatNomor() { return platNomor; }
    public String getKodeTrayek() { return kodeTrayek; }
    public String getNamaTrayek() { return namaTrayek; }
    public String getNamaSupir() { return namaSupir; }
    public Integer getKapasitasMaksimal() { return kapasitasMaksimal; }
    public Integer getJumlahPenumpang() { return jumlahPenumpang; }
    public String getStatusKepadatan() { return statusKepadatan; }
    public String getStatusGps() { return statusGps; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Double getKecepatanKmh() { return kecepatanKmh; }
    public LocalDateTime getUpdateTerakhir() { return updateTerakhir; }
}