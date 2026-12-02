package com.transtrack.controller;

import com.transtrack.dto.*;
import com.transtrack.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // ==================== FR-07: TRAYEK & TARIF ====================

    @GetMapping("/trayek")
    public ResponseEntity<?> getSemuaTrayek() {
        return ResponseEntity.ok(adminService.getSemuaTrayek());
    }

    @PostMapping("/trayek")
    public ResponseEntity<?> tambahTrayek(@RequestBody TrayekRequest request) {
        try {
            return ResponseEntity.ok(adminService.tambahTrayek(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/trayek/{idTrayek}")
    public ResponseEntity<?> updateTrayek(@PathVariable Integer idTrayek, @RequestBody TrayekRequest request) {
        try {
            return ResponseEntity.ok(adminService.updateTrayek(idTrayek, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/tarif")
    public ResponseEntity<?> simpanAtauUpdateTarif(@RequestBody TarifRequest request) {
        try {
            return ResponseEntity.ok(adminService.simpanAtauUpdateTarif(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ==================== FR-08: ARMADA ====================

    @GetMapping("/armada")
    public ResponseEntity<?> getSemuaArmada() {
        return ResponseEntity.ok(adminService.getSemuaArmadaAdmin());
    }

    @PostMapping("/armada")
    public ResponseEntity<?> tambahArmada(@RequestBody ArmadaRequest request) {
        try {
            return ResponseEntity.ok(adminService.tambahArmada(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ==================== FR-09: TINDAK LANJUT LAPORAN ====================

    @GetMapping("/laporan")
    public ResponseEntity<?> getSemuaLaporan() {
        return ResponseEntity.ok(adminService.getSemuaLaporan());
    }

    @PutMapping("/laporan/{idLaporan}/status")
    public ResponseEntity<?> ubahStatusLaporan(@PathVariable Integer idLaporan,
                                               @RequestBody UpdateLaporanStatusRequest request) {
        try {
            return ResponseEntity.ok(adminService.ubahStatusLaporan(idLaporan, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}