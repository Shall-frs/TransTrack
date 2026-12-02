package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "posisi_armada")
public class PosisiArmada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_posisi")
    private Integer idPosisi;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_armada", nullable = false)
    private Armada armada;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(name = "kecepatan_kmh")
    private Double kecepatanKmh = 0.0;

    @Column(name = "waktu_catat", nullable = false)
    private LocalDateTime waktuCatat = LocalDateTime.now();

    public PosisiArmada() {}

    public Integer getIdPosisi() { return idPosisi; }
    public void setIdPosisi(Integer idPosisi) { this.idPosisi = idPosisi; }

    public Armada getArmada() { return armada; }
    public void setArmada(Armada armada) { this.armada = armada; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getKecepatanKmh() { return kecepatanKmh; }
    public void setKecepatanKmh(Double kecepatanKmh) { this.kecepatanKmh = kecepatanKmh; }

    public LocalDateTime getWaktuCatat() { return waktuCatat; }
    public void setWaktuCatat(LocalDateTime waktuCatat) { this.waktuCatat = waktuCatat; }
}