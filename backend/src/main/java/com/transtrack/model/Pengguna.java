package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "pengguna")
public class Pengguna {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pengguna")
    private Integer idPengguna;

    @Column(name = "id_akun", nullable = false, unique = true)
    private Integer idAkun;

    @Column(name = "preferensi_notifikasi", nullable = false)
    private Boolean preferensiNotifikasi = true;

    @Column(name = "preferensi_bahasa", nullable = false, length = 10)
    private String preferensiBahasa = "id";

    @Column(name = "preferensi_rute_favorit", length = 100)
    private String preferensiRuteFavorit;

    public Integer getIdPengguna() { return idPengguna; }
    public void setIdPengguna(Integer idPengguna) { this.idPengguna = idPengguna; }
    public Integer getIdAkun() { return idAkun; }
    public void setIdAkun(Integer idAkun) { this.idAkun = idAkun; }
    public Boolean getPreferensiNotifikasi() { return preferensiNotifikasi; }
    public void setPreferensiNotifikasi(Boolean preferensiNotifikasi) { this.preferensiNotifikasi = preferensiNotifikasi; }
    public String getPreferensiBahasa() { return preferensiBahasa; }
    public void setPreferensiBahasa(String preferensiBahasa) { this.preferensiBahasa = preferensiBahasa; }
    public String getPreferensiRuteFavorit() { return preferensiRuteFavorit; }
    public void setPreferensiRuteFavorit(String preferensiRuteFavorit) { this.preferensiRuteFavorit = preferensiRuteFavorit; }
}
