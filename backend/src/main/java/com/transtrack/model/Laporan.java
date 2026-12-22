package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "laporan")
public class Laporan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_laporan")
    private Integer idLaporan;

    @Column(name = "id_pengguna", nullable = false)
    private Integer idPengguna;

    @Column(name = "id_armada")
    private Integer idArmada;

    @Column(name = "id_admin")
    private Integer idAdmin;

    @Column(name = "kategori_masalah", nullable = false, length = 60)
    private String kategoriMasalah;

    @Column(name = "deskripsi_laporan", nullable = false, columnDefinition = "TEXT")
    private String deskripsiLaporan;

    @Column(name = "latitude_kejadian", precision = 10, scale = 7)
    private BigDecimal latitudeKejadian;

    @Column(name = "longitude_kejadian", precision = 10, scale = 7)
    private BigDecimal longitudeKejadian;

    @Column(name = "status_laporan", nullable = false, length = 25)
    private String statusLaporan = "menunggu"; // menunggu, diproses, selesai, ditolak

    @Column(name = "waktu_lapor", nullable = false)
    private LocalDateTime waktuLapor = LocalDateTime.now();

    @Column(name = "catatan_admin", columnDefinition = "TEXT")
    private String catatanAdmin;

    public Integer getIdLaporan() { return idLaporan; }
    public void setIdLaporan(Integer idLaporan) { this.idLaporan = idLaporan; }
    public Integer getIdPengguna() { return idPengguna; }
    public void setIdPengguna(Integer idPengguna) { this.idPengguna = idPengguna; }
    public Integer getIdArmada() { return idArmada; }
    public void setIdArmada(Integer idArmada) { this.idArmada = idArmada; }
    public Integer getIdAdmin() { return idAdmin; }
    public void setIdAdmin(Integer idAdmin) { this.idAdmin = idAdmin; }
    public String getKategoriMasalah() { return kategoriMasalah; }
    public void setKategoriMasalah(String kategoriMasalah) { this.kategoriMasalah = kategoriMasalah; }
    public String getDeskripsiLaporan() { return deskripsiLaporan; }
    public void setDeskripsiLaporan(String deskripsiLaporan) { this.deskripsiLaporan = deskripsiLaporan; }
    public BigDecimal getLatitudeKejadian() { return latitudeKejadian; }
    public void setLatitudeKejadian(BigDecimal latitudeKejadian) { this.latitudeKejadian = latitudeKejadian; }
    public BigDecimal getLongitudeKejadian() { return longitudeKejadian; }
    public void setLongitudeKejadian(BigDecimal longitudeKejadian) { this.longitudeKejadian = longitudeKejadian; }
    public String getStatusLaporan() { return statusLaporan; }
    public void setStatusLaporan(String statusLaporan) { this.statusLaporan = statusLaporan; }
    public LocalDateTime getWaktuLapor() { return waktuLapor; }
    public void setWaktuLapor(LocalDateTime waktuLapor) { this.waktuLapor = waktuLapor; }
    public String getCatatanAdmin() { return catatanAdmin; }
    public void setCatatanAdmin(String catatanAdmin) { this.catatanAdmin = catatanAdmin; }
}
