package com.transtrack.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tarif")
public class Tarif {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tarif")
    private Integer idTarif;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_trayek", nullable = false)
    private Trayek trayek;

    @Column(name = "kategori_penumpang", nullable = false, length = 50)
    private String kategoriPenumpang = "UMUM";

    @Column(nullable = false)
    private Integer nominal;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Tarif() {}

    public Integer getIdTarif() { return idTarif; }
    public void setIdTarif(Integer idTarif) { this.idTarif = idTarif; }

    public Trayek getTrayek() { return trayek; }
    public void setTrayek(Trayek trayek) { this.trayek = trayek; }

    public String getKategoriPenumpang() { return kategoriPenumpang; }
    public void setKategoriPenumpang(String kategoriPenumpang) { this.kategoriPenumpang = kategoriPenumpang; }

    public Integer getNominal() { return nominal; }
    public void setNominal(Integer nominal) { this.nominal = nominal; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}