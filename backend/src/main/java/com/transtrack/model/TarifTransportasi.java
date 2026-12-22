package com.transtrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "tarif_transportasi")
public class TarifTransportasi {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tarif")
    private Integer idTarif;

    @Column(name = "id_trayek", nullable = false)
    private Integer idTrayek;

    @Column(name = "kategori_penumpang", nullable = false, length = 50)
    private String kategoriPenumpang;

    @Column(name = "nominal_tarif", nullable = false, precision = 10, scale = 2)
    private BigDecimal nominalTarif;

    @Column(name = "berlaku_sejak", nullable = false)
    private LocalDate berlakuSejak;

    @Column(name = "status_tarif", nullable = false, length = 20)
    private String statusTarif = "aktif";

    public Integer getIdTarif() { return idTarif; }
    public void setIdTarif(Integer idTarif) { this.idTarif = idTarif; }
    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }
    public String getKategoriPenumpang() { return kategoriPenumpang; }
    public void setKategoriPenumpang(String kategoriPenumpang) { this.kategoriPenumpang = kategoriPenumpang; }
    public BigDecimal getNominalTarif() { return nominalTarif; }
    public void setNominalTarif(BigDecimal nominalTarif) { this.nominalTarif = nominalTarif; }
    public LocalDate getBerlakuSejak() { return berlakuSejak; }
    public void setBerlakuSejak(LocalDate berlakuSejak) { this.berlakuSejak = berlakuSejak; }
    public String getStatusTarif() { return statusTarif; }
    public void setStatusTarif(String statusTarif) { this.statusTarif = statusTarif; }
}
