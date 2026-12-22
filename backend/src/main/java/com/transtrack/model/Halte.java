package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "halte")
public class Halte {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_halte")
    private Integer idHalte;

    @Column(name = "id_rute", nullable = false)
    private Integer idRute;

    @Column(name = "nama_halte", nullable = false, length = 120)
    private String namaHalte;

    @Column(name = "urutan_halte", nullable = false)
    private Integer urutanHalte = 1;

    @Column(name = "latitude", nullable = false, precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(name = "longitude", nullable = false, precision = 10, scale = 7)
    private BigDecimal longitude;

    public Integer getIdHalte() { return idHalte; }
    public void setIdHalte(Integer idHalte) { this.idHalte = idHalte; }
    public Integer getIdRute() { return idRute; }
    public void setIdRute(Integer idRute) { this.idRute = idRute; }
    public String getNamaHalte() { return namaHalte; }
    public void setNamaHalte(String namaHalte) { this.namaHalte = namaHalte; }
    public Integer getUrutanHalte() { return urutanHalte; }
    public void setUrutanHalte(Integer urutanHalte) { this.urutanHalte = urutanHalte; }
    public BigDecimal getLatitude() { return latitude; }
    public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }
}
