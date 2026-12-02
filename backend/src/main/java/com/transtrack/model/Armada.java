package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "armada")
public class Armada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_armada")
    private Integer idArmada;

    @Column(name = "kode_armada", nullable = false, unique = true, length = 20)
    private String kodeArmada;

    @Column(name = "plat_nomor", nullable = false, unique = true, length = 20)
    private String platNomor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_trayek", nullable = false)
    private Trayek trayek;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_supir", unique = true)
    private Akun supir;

    @Column(name = "kapasitas_maksimal", nullable = false)
    private Integer kapasitasMaksimal;

    @Column(name = "jumlah_penumpang")
    private Integer jumlahPenumpang = 0;

    @Column(name = "status_gps", nullable = false, length = 20)
    private String statusGps = "ONLINE";

    public Armada() {}

    public Integer getIdArmada() { return idArmada; }
    public void setIdArmada(Integer idArmada) { this.idArmada = idArmada; }

    public String getKodeArmada() { return kodeArmada; }
    public void setKodeArmada(String kodeArmada) { this.kodeArmada = kodeArmada; }

    public String getPlatNomor() { return platNomor; }
    public void setPlatNomor(String platNomor) { this.platNomor = platNomor; }

    public Trayek getTrayek() { return trayek; }
    public void setTrayek(Trayek trayek) { this.trayek = trayek; }

    public Akun getSupir() { return supir; }
    public void setSupir(Akun supir) { this.supir = supir; }

    public Integer getKapasitasMaksimal() { return kapasitasMaksimal; }
    public void setKapasitasMaksimal(Integer kapasitasMaksimal) { this.kapasitasMaksimal = kapasitasMaksimal; }

    public Integer getJumlahPenumpang() { return jumlahPenumpang; }
    public void setJumlahPenumpang(Integer jumlahPenumpang) { this.jumlahPenumpang = jumlahPenumpang; }

    public String getStatusGps() { return statusGps; }
    public void setStatusGps(String statusGps) { this.statusGps = statusGps; }
}