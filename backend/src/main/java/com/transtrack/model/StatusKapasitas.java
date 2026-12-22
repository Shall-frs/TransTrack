package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "status_kapasitas")
public class StatusKapasitas {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_status")
    private Integer idStatus;

    @Column(name = "id_armada", nullable = false)
    private Integer idArmada;

    @Column(name = "jumlah_penumpang", nullable = false)
    private Integer jumlahPenumpang;

    @Column(name = "persentase_kepadatan", nullable = false, precision = 5, scale = 2)
    private BigDecimal persentaseKepadatan;

    @Column(name = "kategori_kepadatan", nullable = false, length = 20)
    private String kategoriKepadatan; // Sepi, Sedang, Padat, Penuh

    @Column(name = "waktu_update", nullable = false)
    private LocalDateTime waktuUpdate = LocalDateTime.now();

    public Integer getIdStatus() { return idStatus; }
    public void setIdStatus(Integer idStatus) { this.idStatus = idStatus; }
    public Integer getIdArmada() { return idArmada; }
    public void setIdArmada(Integer idArmada) { this.idArmada = idArmada; }
    public Integer getJumlahPenumpang() { return jumlahPenumpang; }
    public void setJumlahPenumpang(Integer jumlahPenumpang) { this.jumlahPenumpang = jumlahPenumpang; }
    public BigDecimal getPersentaseKepadatan() { return persentaseKepadatan; }
    public void setPersentaseKepadatan(BigDecimal persentaseKepadatan) { this.persentaseKepadatan = persentaseKepadatan; }
    public String getKategoriKepadatan() { return kategoriKepadatan; }
    public void setKategoriKepadatan(String kategoriKepadatan) { this.kategoriKepadatan = kategoriKepadatan; }
    public LocalDateTime getWaktuUpdate() { return waktuUpdate; }
    public void setWaktuUpdate(LocalDateTime waktuUpdate) { this.waktuUpdate = waktuUpdate; }
}
