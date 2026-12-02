package com.transtrack.dto;

import java.time.LocalDateTime;

public class NotifikasiResponse {
    private Integer idNotifikasi;
    private String kodeTrayek;
    private String judul;
    private String pesan;
    private String statusKirim; // PENDING, TERKIRIM, atau DIBACA
    private LocalDateTime createdAt;
    private LocalDateTime sentAt;

    public NotifikasiResponse(Integer idNotifikasi, String kodeTrayek, String judul,
                              String pesan, String statusKirim,
                              LocalDateTime createdAt, LocalDateTime sentAt) {
        this.idNotifikasi = idNotifikasi;
        this.kodeTrayek = kodeTrayek;
        this.judul = judul;
        this.pesan = pesan;
        this.statusKirim = statusKirim;
        this.createdAt = createdAt;
        this.sentAt = sentAt;
    }

    public Integer getIdNotifikasi() { return idNotifikasi; }
    public String getKodeTrayek() { return kodeTrayek; }
    public String getJudul() { return judul; }
    public String getPesan() { return pesan; }
    public String getStatusKirim() { return statusKirim; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getSentAt() { return sentAt; }
}