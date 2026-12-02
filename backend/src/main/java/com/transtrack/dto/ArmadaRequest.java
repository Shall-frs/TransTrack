package com.transtrack.dto;

public class ArmadaRequest {
    private String kodeArmada;
    private String platNomor;
    private Integer idTrayek;
    private Integer idSupir;
    private Integer kapasitasMaksimal;

    public String getKodeArmada() { return kodeArmada; }
    public void setKodeArmada(String kodeArmada) { this.kodeArmada = kodeArmada; }

    public String getPlatNomor() { return platNomor; }
    public void setPlatNomor(String platNomor) { this.platNomor = platNomor; }

    public Integer getIdTrayek() { return idTrayek; }
    public void setIdTrayek(Integer idTrayek) { this.idTrayek = idTrayek; }

    public Integer getIdSupir() { return idSupir; }
    public void setIdSupir(Integer idSupir) { this.idSupir = idSupir; }

    public Integer getKapasitasMaksimal() { return kapasitasMaksimal; }
    public void setKapasitasMaksimal(Integer kapasitasMaksimal) { this.kapasitasMaksimal = kapasitasMaksimal; }
}