package com.transtrack.service;

import com.transtrack.dto.LaporanRequest;
import com.transtrack.dto.LaporanResponse;
import com.transtrack.model.Akun;
import com.transtrack.model.Armada;
import com.transtrack.model.Laporan;
import com.transtrack.model.Pengguna;
import com.transtrack.repository.AkunRepository;
import com.transtrack.repository.ArmadaRepository;
import com.transtrack.repository.LaporanRepository;
import com.transtrack.repository.PenggunaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class LaporanService {

    private final LaporanRepository laporanRepository;
    private final AkunRepository akunRepository;
    private final PenggunaRepository penggunaRepository;
    private final ArmadaRepository armadaRepository;

    public LaporanService(LaporanRepository laporanRepository,
                          AkunRepository akunRepository,
                          PenggunaRepository penggunaRepository,
                          ArmadaRepository armadaRepository) {
        this.laporanRepository = laporanRepository;
        this.akunRepository = akunRepository;
        this.penggunaRepository = penggunaRepository;
        this.armadaRepository = armadaRepository;
    }

    @Transactional
    public LaporanResponse buatLaporan(String emailPengguna, LaporanRequest req) {
        if (req.getIdArmada() == null || req.getKategoriMasalah() == null || req.getKategoriMasalah().isBlank()
                || req.getDeskripsi() == null || req.getDeskripsi().isBlank()) {
            throw new IllegalArgumentException("idArmada, kategoriMasalah, dan deskripsi wajib diisi.");
        }

        Akun akun = akunRepository.findByEmail(emailPengguna)
                .orElseThrow(() -> new IllegalArgumentException("Akun pelapor tidak ditemukan."));

        Pengguna pengguna = penggunaRepository.findByIdAkun(akun.getIdAkun())
                .orElseThrow(() -> new IllegalArgumentException("Profil pengguna tidak ditemukan."));

        Armada armada = armadaRepository.findById(req.getIdArmada())
                .orElseThrow(() -> new IllegalArgumentException("Armada dengan ID tersebut tidak ditemukan."));

        Laporan laporan = new Laporan();
        laporan.setIdPengguna(pengguna.getIdPengguna());
        laporan.setIdArmada(armada.getIdArmada());
        laporan.setKategoriMasalah(req.getKategoriMasalah());
        laporan.setDeskripsiLaporan(req.getDeskripsi());
        laporan.setStatusLaporan("menunggu");
        laporan.setWaktuLapor(LocalDateTime.now());

        Laporan tersimpan = laporanRepository.save(laporan);
        return mapToResponse(tersimpan);
    }

    @Transactional(readOnly = true)
    public List<LaporanResponse> getLaporanSaya(String emailPengguna) {
        Akun akun = akunRepository.findByEmail(emailPengguna)
                .orElseThrow(() -> new IllegalArgumentException("Akun tidak ditemukan."));

        Pengguna pengguna = penggunaRepository.findByIdAkun(akun.getIdAkun())
                .orElseThrow(() -> new IllegalArgumentException("Profil pengguna tidak ditemukan."));

        return laporanRepository.findByIdPenggunaOrderByWaktuLaporDesc(pengguna.getIdPengguna())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public LaporanResponse mapToResponse(Laporan l) {
        String namaPelapor = penggunaRepository.findById(l.getIdPengguna())
                .flatMap(p -> akunRepository.findById(p.getIdAkun()))
                .map(Akun::getNama)
                .orElse("Pengguna #" + l.getIdPengguna());

        Armada armada = (l.getIdArmada() != null)
                ? armadaRepository.findById(l.getIdArmada()).orElse(null)
                : null;

        String kodeArmada = (armada != null) ? armada.getKodeArmada() : "-";
        String platNomor = (armada != null) ? armada.getNomorPolisi() : "-";

        String tanggal = (l.getWaktuLapor() != null ? l.getWaktuLapor().toLocalDate() : LocalDate.now())
                .format(DateTimeFormatter.BASIC_ISO_DATE);
        String nomorTiket = String.format("TKT-%s-%03d", tanggal, l.getIdLaporan());

        return new LaporanResponse(
                l.getIdLaporan(),
                nomorTiket,
                namaPelapor,
                kodeArmada,
                platNomor,
                l.getKategoriMasalah(),
                l.getDeskripsiLaporan(),
                l.getStatusLaporan(),
                l.getCatatanAdmin(),
                l.getWaktuLapor()
        );
    }
}
