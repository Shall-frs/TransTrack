package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "armada")
public class Armada {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_armada")
    private Integer idArmada;

    @Column(name = "id_trayek", nullable = false)
    private Integer idTrayek;

    @Column(name = "id_supir")
    private Integer idSupir;

    @Column(name = "nomor_polisi", nullable = false, unique = true, length = 20)
    private String nomorPolisi;

    @Column(name = "kode_armada", nullable = false, unique = true, length = 30)
    private String kodeArmada;

    @Column(name = "jenis_kendaraan", nullable = false, length = 50)
    private String jenisKendaraan;

    @Column(name = "kapasitas_maks", nullable = false)
    private Integer kapasitasMaks;

    @Column(name = "latitude_terkini", precision = 10, scale = 7)
    private BigDecimal latitudeTerkini;

    @Column(name = "longitude_terkini", precision = 10, scale = 7)
    private BigDecimal longitudeTerkini;

    @Column(name = "kecepatan_kmh", precision = 5, scale = 2)
    private BigDecimal kecepatanKmh = BigDecimal.ZERO;

    @Column(name = "status_operasi", nullable = false, length = 25)
    private String statusOperasi = "beroperasi";

    @Column(name = "last_updated", nullable = false)
    private LocalDateTime lastUpdated = LocalDateTime.now();

    public Integer getIdArmada() { return idArmada; }
    public void setIdArmada(Integer idArmada) { this.idArmada = idArmada; }
    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }
    public Integer getIdSupir() { return idSupir; }
    public void setIdSupir(Integer idSupir) { this.idSupir = idSupir; }
    public String getNomorPolisi() { return nomorPolisi; }
    public void setNomorPolisi(String nomorPolisi) { this.nomorPolisi = nomorPolisi; }
    public String getKodeArmada() { return kodeArmada; }
    public void setKodeArmada(String kodeArmada) { this.kodeArmada = kodeArmada; }
    public String getJenisKendaraan() { return jenisKendaraan; }
    public void setJenisKendaraan(String jenisKendaraan) { this.jenisKendaraan = jenisKendaraan; }
    public Integer getKapasitasMaks() { return kapasitasMaks; }
    public void setKapasitasMaks(Integer kapasitasMaks) { this.kapasitasMaks = kapasitasMaks; }
    public BigDecimal getLatitudeTerkini() { return latitudeTerkini; }
    public void setLatitudeTerkini(BigDecimal latitudeTerkini) { this.latitudeTerkini = latitudeTerkini; }
    public BigDecimal getLongitudeTerkini() { return longitudeTerkini; }
    public void setLongitudeTerkini(BigDecimal longitudeTerkini) { this.longitudeTerkini = longitudeTerkini; }
    public BigDecimal getKecepatanKmh() { return kecepatanKmh; }
    public void setKecepatanKmh(BigDecimal kecepatanKmh) { this.kecepatanKmh = kecepatanKmh; }
    public String getStatusOperasi() { return statusOperasi; }
    public void setStatusOperasi(String statusOperasi) { this.statusOperasi = statusOperasi; }
    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }
}
