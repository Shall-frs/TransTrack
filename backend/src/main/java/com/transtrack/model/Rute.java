package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "rute")
public class Rute {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rute")
    private Integer idRute;

    @Column(name = "id_trayek", nullable = false)
    private Integer idTrayek;

    @Column(name = "nama_rute", nullable = false, length = 150)
    private String namaRute;

    @Column(name = "estimasi_waktu_menit", nullable = false)
    private Integer estimasiWaktuMenit;

    @Column(name = "jarak_km", nullable = false, precision = 6, scale = 2)
    private BigDecimal jarakKm;

    public Integer getIdRute() { return idRute; }
    public void setIdRute(Integer idRute) { this.idRute = idRute; }
    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }
    public String getNamaRute() { return namaRute; }
    public void setNamaRute(String namaRute) { this.namaRute = namaRute; }
    public Integer getEstimasiWaktuMenit() { return estimasiWaktuMenit; }
    public void setEstimasiWaktuMenit(Integer estimasiWaktuMenit) { this.estimasiWaktuMenit = estimasiWaktuMenit; }
    public BigDecimal getJarakKm() { return jarakKm; }
    public void setJarakKm(BigDecimal jarakKm) { this.jarakKm = jarakKm; }
}
