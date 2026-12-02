package com.transtrack.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class HealthCheckController {

    private final DataSource dataSource;

    public HealthCheckController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping("/health")
    public Map<String, Object> cekKesehatanSistem() {
        Map<String, Object> hasil = new HashMap<>();
        hasil.put("aplikasi", "TransTrack Backend Services");
        hasil.put("statusServer", "ONLINE");
        hasil.put("waktuServer", LocalDateTime.now().toString());

        try (Connection koneksi = dataSource.getConnection()) {
            hasil.put("statusDatabase", "TERHUBUNG");
            hasil.put("jenisDatabase", koneksi.getMetaData().getDatabaseProductName());
            hasil.put("namaDatabase", koneksi.getCatalog());

            // Mengecek jumlah tabel yang sudah dibuat di database
            String sql = "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'";
            try (PreparedStatement stmt = koneksi.prepareStatement(sql);
                 ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    hasil.put("jumlahTabel", rs.getInt(1));
                }
            }
        } catch (Exception e) {
            hasil.put("statusDatabase", "GAGAL TERHUBUNG");
            hasil.put("pesanError", e.getMessage());
        }

        return hasil;
    }
}