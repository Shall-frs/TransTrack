package com.transtrack.controller;

import com.transtrack.service.TransportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class TransportController {

    private final TransportService transportService;

    public TransportController(TransportService transportService) {
        this.transportService = transportService;
    }

    // FR-02 & FR-07: Daftar trayek aktif beserta tarifnya
    @GetMapping("/transport/trayek")
    public ResponseEntity<?> getTrayekAktif() {
        return ResponseEntity.ok(transportService.getDaftarTrayekAktif());
    }

    // FR-02: Daftar & pencarian halte
    @GetMapping("/transport/halte")
    public ResponseEntity<?> getHalte(@RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(transportService.cariHalte(keyword));
    }

    // FR-04: Rekomendasi rute tercepat & urutan halte
    @GetMapping("/transport/rute/rekomendasi")
    public ResponseEntity<?> getRekomendasiRute(@RequestParam(required = false) Integer idTrayek) {
        return ResponseEntity.ok(transportService.getRekomendasiRuteTercepat(idTrayek));
    }

    // FR-03 & FR-05: Monitoring posisi GPS & kepadatan penumpang armada
    @GetMapping("/monitoring/armada")
    public ResponseEntity<?> getMonitoringArmada() {
        return ResponseEntity.ok(transportService.getMonitoringSemuaArmada());
    }
}