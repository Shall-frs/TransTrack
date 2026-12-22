package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "password_reset_otp")
public class PasswordResetOtp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_otp")
    private Integer idOtp;

    @Column(name = "id_akun", nullable = false)
    private Integer idAkun;

    @Column(name = "kode_otp", nullable = false, length = 6)
    private String kodeOtp;

    @Column(name = "metode_kirim", nullable = false, length = 20)
    private String metodeKirim; // email, sms

    @Column(name = "expired_at", nullable = false)
    private LocalDateTime expiredAt;

    @Column(name = "is_used", nullable = false)
    private Boolean isUsed = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Integer getIdOtp() { return idOtp; }
    public void setIdOtp(Integer idOtp) { this.idOtp = idOtp; }
    public Integer getIdAkun() { return idAkun; }
    public void setIdAkun(Integer idAkun) { this.idAkun = idAkun; }
    public String getKodeOtp() { return kodeOtp; }
    public void setKodeOtp(String kodeOtp) { this.kodeOtp = kodeOtp; }
    public String getMetodeKirim() { return metodeKirim; }
    public void setMetodeKirim(String metodeKirim) { this.metodeKirim = metodeKirim; }
    public LocalDateTime getExpiredAt() { return expiredAt; }
    public void setExpiredAt(LocalDateTime expiredAt) { this.expiredAt = expiredAt; }
    public Boolean getIsUsed() { return isUsed; }
    public void setIsUsed(Boolean isUsed) { this.isUsed = isUsed; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
