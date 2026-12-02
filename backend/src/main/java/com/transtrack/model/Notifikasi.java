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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_supir", nullable = false)
    private Akun supir;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_trayek")
    private Trayek trayek;

    @Column(nullable = false, length = 120)
    private String judul;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String pesan;

    @Column(name = "status_kirim", nullable = false, length = 20)
    private String statusKirim = "PENDING"; // PENDING, TERKIRIM, atau DIBACA

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    public Notifikasi() {}

    public Integer getIdNotifikasi() { return idNotifikasi; }
    public void setIdNotifikasi(Integer idNotifikasi) { this.idNotifikasi = idNotifikasi; }

    public Akun getSupir() { return supir; }
    public void setSupir(Akun supir) { this.supir = supir; }

    public Trayek getTrayek() { return trayek; }
    public void setTrayek(Trayek trayek) { this.trayek = trayek; }

    public String getJudul() { return judul; }
    public void setJudul(String judul) { this.judul = judul; }

    public String getPesan() { return pesan; }
    public void setPesan(String pesan) { this.pesan = pesan; }

    public String getStatusKirim() { return statusKirim; }
    public void setStatusKirim(String statusKirim) { this.statusKirim = statusKirim; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }
}