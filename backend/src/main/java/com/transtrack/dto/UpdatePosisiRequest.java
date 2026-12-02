package com.transtrack.dto;

public class UpdatePosisiRequest {
    private Double latitude;
    private Double longitude;
    private Double kecepatanKmh;
    private Integer jumlahPenumpang;
    private String statusGps; // ONLINE atau OFFLINE

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getKecepatanKmh() { return kecepatanKmh; }
    public void setKecepatanKmh(Double kecepatanKmh) { this.kecepatanKmh = kecepatanKmh; }

    public Integer getJumlahPenumpang() { return jumlahPenumpang; }
    public void setJumlahPenumpang(Integer jumlahPenumpang) { this.jumlahPenumpang = jumlahPenumpang; }

    public String getStatusGps() { return statusGps; }
    public void setStatusGps(String statusGps) { this.statusGps = statusGps; }
}