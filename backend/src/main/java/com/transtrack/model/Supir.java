package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "supir")
public class Supir {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_supir")
    private Integer idSupir;

    @Column(name = "id_akun", nullable = false, unique = true)
    private Integer idAkun;

    @Column(name = "no_sim", nullable = false, unique = true, length = 30)
    private String noSim;

    @Column(name = "no_telepon", nullable = false, length = 20)
    private String noTelepon;

    @Column(name = "status_perangkat", nullable = false, length = 20)
    private String statusPerangkat = "offline"; // online, offline, gangguan

    public Integer getIdSupir() { return idSupir; }
    public void setIdSupir(Integer idSupir) { this.idSupir = idSupir; }
    public Integer getIdAkun() { return idAkun; }
    public void setIdAkun(Integer idAkun) { this.idAkun = idAkun; }
    public String getNoSim() { return noSim; }
    public void setNoSim(String noSim) { this.noSim = noSim; }
    public String getNoTelepon() { return noTelepon; }
    public void setNoTelepon(String noTelepon) { this.noTelepon = noTelepon; }
    public String getStatusPerangkat() { return statusPerangkat; }
    public void setStatusPerangkat(String statusPerangkat) { this.statusPerangkat = statusPerangkat; }
}
