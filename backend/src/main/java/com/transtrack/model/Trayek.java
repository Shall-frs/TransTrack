package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "trayek")
public class Trayek {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_trayek")
    private Integer idTrayek;

    @Column(name = "kode_trayek", nullable = false, unique = true, length = 20)
    private String kodeTrayek;

    @Column(name = "nama_trayek", nullable = false, length = 150)
    private String namaTrayek;

    @Column(name = "status_aktif", nullable = false)
    private Boolean statusAktif = true;

    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }
    public String getKodeTrayek() { return kodeTrayek; }
    public void setKodeTrayek(String kodeTrayek) { this.kodeTrayek = kodeTrayek; }
    public String getNamaTrayek() { return namaTrayek; }
    public void setNamaTrayek(String namaTrayek) { this.namaTrayek = namaTrayek; }
    public Boolean getStatusAktif() { return statusAktif; }
    public void setStatusAktif(Boolean statusAktif) { this.statusAktif = statusAktif; }
}
