package com.transtrack.dto;

public class AuthResponse {
    private String pesan;
    private String token;
    private Integer idAkun;
    private String nama;
    private String email;
    private String role;
    private Boolean statusOnline;

    public AuthResponse(String pesan, String token, Integer idAkun, String nama, String email, String role, Boolean statusOnline) {
        this.pesan = pesan;
        this.token = token;
        this.idAkun = idAkun;
        this.nama = nama;
        this.email = email;
        this.role = role;
        this.statusOnline = statusOnline;
    }

    public String getPesan() { return pesan; }
    public String getToken() { return token; }
    public Integer getIdAkun() { return idAkun; }
    public String getNama() { return nama; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public Boolean getStatusOnline() { return statusOnline; }
}