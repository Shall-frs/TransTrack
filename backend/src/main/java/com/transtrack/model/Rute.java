package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "rute")
public class Rute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rute")
    private Integer idRute;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_trayek", nullable = false)
    private Trayek trayek;

    @Column(name = "nama_rute", nullable = false, length = 120)
    private String namaRute;

    @Column(name = "estimasi_waktu_menit", nullable = false)
    private Integer estimasiWaktuMenit;

    @Column(name = "jarak_km", nullable = false)
    private Double jarakKm;

    public Rute() {}

    public Integer getIdRute() { return idRute; }
    public void setIdRute(Integer idRute) { this.idRute = idRute; }

    public Trayek getTrayek() { return trayek; }
    public void setTrayek(Trayek trayek) { this.trayek = trayek; }

    public String getNamaRute() { return namaRute; }
    public void setNamaRute(String namaRute) { this.namaRute = namaRute; }

    public Integer getEstimasiWaktuMenit() { return estimasiWaktuMenit; }
    public void setEstimasiWaktuMenit(Integer estimasiWaktuMenit) { this.estimasiWaktuMenit = estimasiWaktuMenit; }

    public Double getJarakKm() { return jarakKm; }
    public void setJarakKm(Double jarakKm) { this.jarakKm = jarakKm; }
}