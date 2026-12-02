package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "rute_halte")
public class RuteHalte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rute_halte")
    private Integer idRuteHalte;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_rute", nullable = false)
    private Rute rute;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_halte", nullable = false)
    private Halte halte;

    @Column(name = "urutan_halte", nullable = false)
    private Integer urutanHalte;

    public RuteHalte() {}

    public Integer getIdRuteHalte() { return idRuteHalte; }
    public void setIdRuteHalte(Integer idRuteHalte) { this.idRuteHalte = idRuteHalte; }

    public Rute getRute() { return rute; }
    public void setRute(Rute rute) { this.rute = rute; }

    public Halte getHalte() { return halte; }
    public void setHalte(Halte halte) { this.halte = halte; }

    public Integer getUrutanHalte() { return urutanHalte; }
    public void setUrutanHalte(Integer urutanHalte) { this.urutanHalte = urutanHalte; }
}