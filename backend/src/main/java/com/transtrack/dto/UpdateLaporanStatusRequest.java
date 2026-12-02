package com.transtrack.dto;

public class UpdateLaporanStatusRequest {
    private String statusBaru; // UNDER_REVIEW, DITINDAKLANJUTI, atau CLOSED
    private String catatanAdmin;

    public String getStatusBaru() { return statusBaru; }
    public void setStatusBaru(String statusBaru) { this.statusBaru = statusBaru; }

    public String getCatatanAdmin() { return catatanAdmin; }
    public void setCatatanAdmin(String catatanAdmin) { this.catatanAdmin = catatanAdmin; }
}