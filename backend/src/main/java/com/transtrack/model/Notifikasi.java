package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifikasi")
public class Notifikasi {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_notifikasi")
    private Integer idNotifikasi;

    @Column(name = "id_supir")
    private Integer idSupir;

    @Column(name = "id_trayek")
    private Integer idTrayek;

    @Column(name = "judul_notifikasi", nullable = false, length = 150)
    private String judulNotifikasi;

    @Column(name = "pesan", nullable = false, columnDefinition = "TEXT")
    private String pesan;

    @Column(name = "jenis_perubahan", nullable = false, length = 50)
    private String jenisPerubahan;

    @Column(name = "status_pengiriman", nullable = false, length = 20)
    private String statusPengiriman = "terkirim"; // pending, terkirim, dibaca, gagal

    @Column(name = "waktu_kirim", nullable = false)
    private LocalDateTime waktuKirim = LocalDateTime.now();

    public Integer getIdNotifikasi() { return idNotifikasi; }
    public void setIdNotifikasi(Integer idNotifikasi) { this.idNotifikasi = idNotifikasi; }
    public Integer getIdSupir() { return idSupir; }
    public void setIdSupir(Integer idSupir) { this.idSupir = idSupir; }
    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }
    public String getJudulNotifikasi() { return judulNotifikasi; }
    public void setJudulNotifikasi(String judulNotifikasi) { this.judulNotifikasi = judulNotifikasi; }
    public String getPesan() { return pesan; }
    public void setPesan(String pesan) { this.pesan = pesan; }
    public String getJenisPerubahan() { return jenisPerubahan; }
    public void setJenisPerubahan(String jenisPerubahan) { this.jenisPerubahan = jenisPerubahan; }
    public String getStatusPengiriman() { return statusPengiriman; }
    public void setStatusPengiriman(String statusPengiriman) { this.statusPengiriman = statusPengiriman; }
    public LocalDateTime getWaktuKirim() { return waktuKirim; }
    public void setWaktuKirim(LocalDateTime waktuKirim) { this.waktuKirim = waktuKirim; }
}
