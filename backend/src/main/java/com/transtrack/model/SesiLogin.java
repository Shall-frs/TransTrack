package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sesi_login")
public class SesiLogin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_sesi")
    private Integer idSesi;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_akun", nullable = false)
    private Akun akun;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String token;

    @Column(name = "expired_at", nullable = false)
    private LocalDateTime expiredAt;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    public SesiLogin() {}

    // Getter & Setter
    public Integer getIdSesi() { return idSesi; }
    public void setIdSesi(Integer idSesi) { this.idSesi = idSesi; }

    public Akun getAkun() { return akun; }
    public void setAkun(Akun akun) { this.akun = akun; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public LocalDateTime getExpiredAt() { return expiredAt; }
    public void setExpiredAt(LocalDateTime expiredAt) { this.expiredAt = expiredAt; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}