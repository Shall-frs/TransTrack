package com.transtrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "admin")
public class Admin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_admin")
    private Integer idAdmin;

    @Column(name = "id_akun", nullable = false, unique = true)
    private Integer idAkun;

    @Column(name = "jabatan", nullable = false, length = 80)
    private String jabatan;

    @Column(name = "unit_kerja", nullable = false, length = 80)
    private String unitKerja;

    public Integer getIdAdmin() { return idAdmin; }
    public void setIdAdmin(Integer idAdmin) { this.idAdmin = idAdmin; }
    public Integer getIdAkun() { return idAkun; }
    public void setIdAkun(Integer idAkun) { this.idAkun = idAkun; }
    public String getJabatan() { return jabatan; }
    public void setJabatan(String jabatan) { this.jabatan = jabatan; }
    public String getUnitKerja() { return unitKerja; }
    public void setUnitKerja(String unitKerja) { this.unitKerja = unitKerja; }
}
