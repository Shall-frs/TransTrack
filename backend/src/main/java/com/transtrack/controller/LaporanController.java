package com.transtrack.controller;

import com.transtrack.dto.LaporanRequest;
import com.transtrack.service.LaporanService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/laporan")
public class LaporanController {

    private final LaporanService laporanService;

    public LaporanController(LaporanService laporanService) {
        this.laporanService = laporanService;
    }

    // FR-06: Mengirim laporan keluhan/masukan baru
    @PostMapping
    public ResponseEntity<?> kirimLaporan(Authentication authentication, @RequestBody LaporanRequest request) {
        try {
            return ResponseEntity.ok(laporanService.buatLaporan(authentication.getName(), request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // FR-06: Melihat daftar laporan milik pengguna yang sedang login
    @GetMapping("/saya")
    public ResponseEntity<?> getLaporanSaya(Authentication authentication) {
        try {
            return ResponseEntity.ok(laporanService.getLaporanSaya(authentication.getName()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}