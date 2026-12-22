package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lampiran_media")
public class LampiranMedia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_lampiran")
    private Integer idLampiran;

    @Column(name = "id_laporan")
    private Integer idLaporan;

    @Column(name = "nama_file", nullable = false, length = 255)
    private String namaFile;

    @Column(name = "ukuran_bytes", nullable = false)
    private Long ukuranBytes;

    @Column(name = "tipe_file", nullable = false, length = 50)
    private String tipeFile;

    @Column(name = "kategori_referensi", nullable = false, length = 50)
    private String kategoriReferensi;

    @Column(name = "keterangan", columnDefinition = "TEXT")
    private String keterangan;

    @Column(name = "uploaded_at", nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public Integer getIdLampiran() { return idLampiran; }
    public void setIdLampiran(Integer idLampiran) { this.idLampiran = idLampiran; }
    public Integer getIdLaporan() { return idLaporan; }
    public void setIdLaporan(Integer idLaporan) { this.idLaporan = idLaporan; }
    public String getNamaFile() { return namaFile; }
    public void setNamaFile(String namaFile) { this.namaFile = namaFile; }
    public Long getUkuranBytes() { return ukuranBytes; }
    public void setUkuranBytes(Long ukuranBytes) { this.ukuranBytes = ukuranBytes; }
    public String getTipeFile() { return tipeFile; }
    public void setTipeFile(String tipeFile) { this.tipeFile = tipeFile; }
    public String getKategoriReferensi() { return kategoriReferensi; }
    public void setKategoriReferensi(String kategoriReferensi) { this.kategoriReferensi = kategoriReferensi; }
    public String getKeterangan() { return keterangan; }
    public void setKeterangan(String keterangan) { this.keterangan = keterangan; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
}
