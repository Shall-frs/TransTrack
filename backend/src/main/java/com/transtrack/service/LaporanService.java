package com.transtrack.service;

import com.transtrack.dto.LaporanRequest;
import com.transtrack.dto.LaporanResponse;
import com.transtrack.model.Akun;
import com.transtrack.model.Armada;
import com.transtrack.model.Laporan;
import com.transtrack.repository.AkunRepository;
import com.transtrack.repository.ArmadaRepository;
import com.transtrack.repository.LaporanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class LaporanService {

    private final LaporanRepository laporanRepository;
    private final AkunRepository akunRepository;
    private final ArmadaRepository armadaRepository;

    public LaporanService(LaporanRepository laporanRepository,
                          AkunRepository akunRepository,
                          ArmadaRepository armadaRepository) {
        this.laporanRepository = laporanRepository;
        this.akunRepository = akunRepository;
        this.armadaRepository = armadaRepository;
    }

    @Transactional
    public LaporanResponse buatLaporan(String emailPengguna, LaporanRequest req) {
        if (req.getIdArmada() == null || req.getKategoriMasalah() == null || req.getKategoriMasalah().isBlank()
                || req.getDeskripsi() == null || req.getDeskripsi().isBlank()) {
            throw new IllegalArgumentException("idArmada, kategoriMasalah, dan deskripsi wajib diisi.");
        }

        Akun pelapor = akunRepository.findByEmail(emailPengguna)
                .orElseThrow(() -> new IllegalArgumentException("Akun pelapor tidak ditemukan."));

        Armada armada = armadaRepository.findById(req.getIdArmada())
                .orElseThrow(() -> new IllegalArgumentException("Armada dengan ID tersebut tidak ditemukan."));

        String tanggal = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        long urutan = laporanRepository.count() + 1;
        String nomorTiket = String.format("TKT-%s-%03d", tanggal, urutan);

        Laporan laporan = new Laporan();
        laporan.setNomorTiket(nomorTiket);
        laporan.setPengguna(pelapor);
        laporan.setArmada(armada);
        laporan.setKategoriMasalah(req.getKategoriMasalah());
        laporan.setDeskripsi(req.getDeskripsi());
        laporan.setStatusLaporan("PENDING");

        Laporan tersimpan = laporanRepository.save(laporan);
        return mapToResponse(tersimpan);
    }

    @Transactional(readOnly = true)
    public List<LaporanResponse> getLaporanSaya(String emailPengguna) {
        Akun pelapor = akunRepository.findByEmail(emailPengguna)
                .orElseThrow(() -> new IllegalArgumentException("Akun tidak ditemukan."));

        return laporanRepository.findByPenggunaIdAkunOrderByCreatedAtDesc(pelapor.getIdAkun())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public LaporanResponse mapToResponse(Laporan l) {
        return new LaporanResponse(
                l.getIdLaporan(),
                l.getNomorTiket(),
                l.getPengguna().getNama(),
                l.getArmada().getKodeArmada(),
                l.getArmada().getPlatNomor(),
                l.getKategoriMasalah(),
                l.getDeskripsi(),
                l.getStatusLaporan(),
                l.getCatatanAdmin(),
                l.getCreatedAt()
        );
    }
}