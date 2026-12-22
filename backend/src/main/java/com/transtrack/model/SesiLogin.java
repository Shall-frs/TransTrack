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

    @Column(name = "id_akun", nullable = false)
    private Integer idAkun;

    @Column(name = "token_jwt", nullable = false, unique = true, columnDefinition = "TEXT")
    private String tokenJwt;

    @Column(name = "status_sesi", nullable = false, length = 20)
    private String statusSesi = "aktif"; // aktif, logout, kadaluarsa

    @Column(name = "waktu_login", nullable = false)
    private LocalDateTime waktuLogin = LocalDateTime.now();

    @Column(name = "waktu_expired", nullable = false)
    private LocalDateTime waktuExpired;

    @Column(name = "waktu_logout")
    private LocalDateTime waktuLogout;

    public Integer getIdSesi() { return idSesi; }
    public void setIdSesi(Integer idSesi) { this.idSesi = idSesi; }
    public Integer getIdAkun() { return idAkun; }
    public void setIdAkun(Integer idAkun) { this.idAkun = idAkun; }
    public String getTokenJwt() { return tokenJwt; }
    public void setTokenJwt(String tokenJwt) { this.tokenJwt = tokenJwt; }
    public String getStatusSesi() { return statusSesi; }
    public void setStatusSesi(String statusSesi) { this.statusSesi = statusSesi; }
    public LocalDateTime getWaktuLogin() { return waktuLogin; }
    public void setWaktuLogin(LocalDateTime waktuLogin) { this.waktuLogin = waktuLogin; }
    public LocalDateTime getWaktuExpired() { return waktuExpired; }
    public void setWaktuExpired(LocalDateTime waktuExpired) { this.waktuExpired = waktuExpired; }
    public LocalDateTime getWaktuLogout() { return waktuLogout; }
    public void setWaktuLogout(LocalDateTime waktuLogout) { this.waktuLogout = waktuLogout; }
}
