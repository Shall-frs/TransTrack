package com.transtrack.controller;

import com.transtrack.dto.UpdatePosisiRequest;
import com.transtrack.service.SupirService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/supir")
@PreAuthorize("hasRole('SUPIR')")
public class SupirController {

    private final SupirService supirService;

    public SupirController(SupirService supirService) {
        this.supirService = supirService;
    }

    // Melihat armada yang ditugaskan kepada supir yang sedang login
    @GetMapping("/armada-saya")
    public ResponseEntity<?> getArmadaSaya(Authentication authentication) {
        try {
            return ResponseEntity.ok(supirService.getInfoArmadaSaya(authentication.getName()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // FR-05: Mengirim koordinat GPS terbaru & update jumlah penumpang (broadcast real-time)
    @PostMapping("/posisi")
    public ResponseEntity<?> updatePosisi(Authentication authentication, @RequestBody UpdatePosisiRequest request) {
        try {
            return ResponseEntity.ok(supirService.updatePosisiDanPenumpang(authentication.getName(), request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // FR-10 & BR-09: Mengambil daftar notifikasi & memproses antrean PENDING -> TERKIRIM
    @GetMapping("/notifikasi")
    public ResponseEntity<?> getNotifikasi(Authentication authentication) {
        try {
            return ResponseEntity.ok(supirService.getNotifikasiSupir(authentication.getName()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Menandai notifikasi sudah dibaca oleh supir
    @PutMapping("/notifikasi/{idNotifikasi}/baca")
    public ResponseEntity<?> tandaiDibaca(Authentication authentication, @PathVariable Integer idNotifikasi) {
        try {
            return ResponseEntity.ok(supirService.tandaiSudahDibaca(authentication.getName(), idNotifikasi));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}