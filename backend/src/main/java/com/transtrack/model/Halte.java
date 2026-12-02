package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "halte")
public class Halte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_halte")
    private Integer idHalte;

    @Column(name = "nama_halte", nullable = false, length = 100)
    private String namaHalte;

    @Column(nullable = false, length = 200)
    private String alamat;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    public Halte() {}

    public Integer getIdHalte() { return idHalte; }
    public void setIdHalte(Integer idHalte) { this.idHalte = idHalte; }

    public String getNamaHalte() { return namaHalte; }
    public void setNamaHalte(String namaHalte) { this.namaHalte = namaHalte; }

    public String getAlamat() { return alamat; }
    public void setAlamat(String alamat) { this.alamat = alamat; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}