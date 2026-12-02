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

    @Column(name = "nama_trayek", nullable = false, length = 100)
    private String namaTrayek;

    @Column(name = "titik_awal", nullable = false, length = 100)
    private String titikAwal;

    @Column(name = "titik_akhir", nullable = false, length = 100)
    private String titikAkhir;

    @Column(name = "is_aktif", nullable = false)
    private Boolean isAktif = true;

    public Trayek() {}

    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }

    public String getKodeTrayek() { return kodeTrayek; }
    public void setKodeTrayek(String kodeTrayek) { this.kodeTrayek = kodeTrayek; }

    public String getNamaTrayek() { return namaTrayek; }
    public void setNamaTrayek(String namaTrayek) { this.namaTrayek = namaTrayek; }

    public String getTitikAwal() { return titikAwal; }
    public void setTitikAwal(String titikAwal) { this.titikAwal = titikAwal; }

    public String getTitikAkhir() { return titikAkhir; }
    public void setTitikAkhir(String titikAkhir) { this.titikAkhir = titikAkhir; }

    public Boolean getIsAktif() { return isAktif; }
    public void setIsAktif(Boolean isAktif) { this.isAktif = isAktif; }
}