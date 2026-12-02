package com.transtrack.service;

import com.transtrack.dto.*;
import com.transtrack.model.*;
import com.transtrack.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AdminService {

    private final TrayekRepository trayekRepository;
    private final TarifRepository tarifRepository;
    private final ArmadaRepository armadaRepository;
    private final PosisiArmadaRepository posisiArmadaRepository;
    private final AkunRepository akunRepository;
    private final LaporanRepository laporanRepository;
    private final NotifikasiRepository notifikasiRepository;
    private final LaporanService laporanService;
    private final SimpMessagingTemplate messagingTemplate;

    public AdminService(TrayekRepository trayekRepository,
                        TarifRepository tarifRepository,
                        ArmadaRepository armadaRepository,
                        PosisiArmadaRepository posisiArmadaRepository,
                        AkunRepository akunRepository,
                        LaporanRepository laporanRepository,
                        NotifikasiRepository notifikasiRepository,
                        LaporanService laporanService,
                        SimpMessagingTemplate messagingTemplate) {
        this.trayekRepository = trayekRepository;
        this.tarifRepository = tarifRepository;
        this.armadaRepository = armadaRepository;
        this.posisiArmadaRepository = posisiArmadaRepository;
        this.akunRepository = akunRepository;
        this.laporanRepository = laporanRepository;
        this.notifikasiRepository = notifikasiRepository;
        this.laporanService = laporanService;
        this.messagingTemplate = messagingTemplate;
    }

    // ==================== FR-07: MANAJEMEN TRAYEK ====================

    @Transactional(readOnly = true)
    public List<Trayek> getSemuaTrayek() {
        return trayekRepository.findAll();
    }

    @Transactional
    public Trayek tambahTrayek(TrayekRequest req) {
        if (req.getKodeTrayek() == null || req.getNamaTrayek() == null
                || req.getTitikAwal() == null || req.getTitikAkhir() == null) {
            throw new IllegalArgumentException("Kode trayek, nama trayek, titik awal, dan titik akhir wajib diisi.");
        }
        if (trayekRepository.existsByKodeTrayek(req.getKodeTrayek().toUpperCase())) {
            throw new IllegalArgumentException("Kode trayek sudah digunakan.");
        }

        Trayek trayek = new Trayek();
        trayek.setKodeTrayek(req.getKodeTrayek().toUpperCase());
        trayek.setNamaTrayek(req.getNamaTrayek());
        trayek.setTitikAwal(req.getTitikAwal());
        trayek.setTitikAkhir(req.getTitikAkhir());
        trayek.setIsAktif(req.getIsAktif() != null ? req.getIsAktif() : true);

        return trayekRepository.save(trayek);
    }

    @Transactional
    public Trayek updateTrayek(Integer idTrayek, TrayekRequest req) {
        Trayek trayek = trayekRepository.findById(idTrayek)
                .orElseThrow(() -> new IllegalArgumentException("Trayek tidak ditemukan."));

        if (req.getNamaTrayek() != null && !req.getNamaTrayek().isBlank()) {
            trayek.setNamaTrayek(req.getNamaTrayek());
        }
        if (req.getTitikAwal() != null && !req.getTitikAwal().isBlank()) {
            trayek.setTitikAwal(req.getTitikAwal());
        }
        if (req.getTitikAkhir() != null && !req.getTitikAkhir().isBlank()) {
            trayek.setTitikAkhir(req.getTitikAkhir());
        }
        if (req.getIsAktif() != null) {
            trayek.setIsAktif(req.getIsAktif());
        }

        Trayek tersimpan = trayekRepository.save(trayek);

        String statusTeks = Boolean.TRUE.equals(tersimpan.getIsAktif()) ? "AKTIF" : "NONAKTIF";
        buatNotifikasiUntukSupirTrayek(
                tersimpan,
                "Pembaruan Trayek " + tersimpan.getKodeTrayek(),
                "Informasi trayek " + tersimpan.getNamaTrayek() + " diperbarui (Status: " + statusTeks + ")."
        );

        return tersimpan;
    }

    // ==================== FR-07: MANAJEMEN TARIF ====================

    @Transactional
    public Tarif simpanAtauUpdateTarif(TarifRequest req) {
        if (req.getIdTrayek() == null || req.getNominal() == null) {
            throw new IllegalArgumentException("idTrayek dan nominal tarif wajib diisi.");
        }
        if (req.getNominal() <= 0) {
            throw new IllegalArgumentException("Nominal tarif harus lebih besar dari Rp 0.");
        }

        Trayek trayek = trayekRepository.findById(req.getIdTrayek())
                .orElseThrow(() -> new IllegalArgumentException("Trayek tidak ditemukan."));

        String kategori = (req.getKategoriPenumpang() == null || req.getKategoriPenumpang().isBlank())
                ? "UMUM"
                : req.getKategoriPenumpang().toUpperCase();

        Tarif tarif = tarifRepository.findByTrayekIdTrayekAndKategoriPenumpang(trayek.getIdTrayek(), kategori)
                .orElse(new Tarif());

        tarif.setTrayek(trayek);
        tarif.setKategoriPenumpang(kategori);
        tarif.setNominal(req.getNominal());
        tarif.setUpdatedAt(LocalDateTime.now());

        Tarif tersimpan = tarifRepository.save(tarif);

        buatNotifikasiUntukSupirTrayek(
                trayek,
                "Perubahan Tarif " + trayek.getKodeTrayek(),
                "Tarif kategori " + kategori + " untuk " + trayek.getNamaTrayek()
                        + " kini menjadi Rp " + req.getNominal() + "."
        );

        return tersimpan;
    }

    private void buatNotifikasiUntukSupirTrayek(Trayek trayek, String judul, String pesan) {
        List<Armada> armadaTrayek = armadaRepository.findByTrayekIdTrayek(trayek.getIdTrayek());
        for (Armada a : armadaTrayek) {
            Akun supir = a.getSupir();
            if (supir != null) {
                Notifikasi notif = new Notifikasi();
                notif.setSupir(supir);
                notif.setTrayek(trayek);
                notif.setJudul(judul);
                notif.setPesan(pesan);

                // Jika supir sedang ONLINE, langsung kirim via WebSocket; jika OFFLINE, antrekan sebagai PENDING (BR-09)
                if (Boolean.TRUE.equals(supir.getStatusOnline())) {
                    notif.setStatusKirim("TERKIRIM");
                    notif.setSentAt(LocalDateTime.now());
                } else {
                    notif.setStatusKirim("PENDING");
                }

                Notifikasi tersimpan = notifikasiRepository.save(notif);

                if ("TERKIRIM".equals(tersimpan.getStatusKirim())) {
                    NotifikasiResponse dto = new NotifikasiResponse(
                            tersimpan.getIdNotifikasi(),
                            trayek.getKodeTrayek(),
                            tersimpan.getJudul(),
                            tersimpan.getPesan(),
                            tersimpan.getStatusKirim(),
                            tersimpan.getCreatedAt(),
                            tersimpan.getSentAt()
                    );
                    messagingTemplate.convertAndSend("/topic/notifikasi/" + supir.getIdAkun(), dto);
                }
            }
        }
    }

    // ==================== FR-08: MONITORING & KELOLA ARMADA ====================

    @Transactional(readOnly = true)
    public List<ArmadaMonitoringResponse> getSemuaArmadaAdmin() {
        List<Armada> semuaArmada = armadaRepository.findAll();
        List<ArmadaMonitoringResponse> hasil = new ArrayList<>();

        for (Armada a : semuaArmada) {
            int kapasitas = a.getKapasitasMaksimal();
            int penumpang = (a.getJumlahPenumpang() != null) ? a.getJumlahPenumpang() : 0;
            double rasio = (double) penumpang / kapasitas;

            String statusKepadatan = (penumpang >= kapasitas) ? "PENUH"
                    : (rasio >= 0.75) ? "PADAT" : "TERSEDIA";

            Optional<PosisiArmada> posisiOpt = posisiArmadaRepository
                    .findTopByArmadaIdArmadaOrderByWaktuCatatDesc(a.getIdArmada());

            hasil.add(new ArmadaMonitoringResponse(
                    a.getIdArmada(),
                    a.getKodeArmada(),
                    a.getPlatNomor(),
                    a.getTrayek().getKodeTrayek(),
                    a.getTrayek().getNamaTrayek(),
                    (a.getSupir() != null) ? a.getSupir().getNama() : "Belum Ditugaskan",
                    kapasitas,
                    penumpang,
                    statusKepadatan,
                    a.getStatusGps(),
                    posisiOpt.map(PosisiArmada::getLatitude).orElse(null),
                    posisiOpt.map(PosisiArmada::getLongitude).orElse(null),
                    posisiOpt.map(PosisiArmada::getKecepatanKmh).orElse(0.0),
                    posisiOpt.map(PosisiArmada::getWaktuCatat).orElse(null)
            ));
        }
        return hasil;
    }

    @Transactional
    public Armada tambahArmada(ArmadaRequest req) {
        if (req.getKodeArmada() == null || req.getPlatNomor() == null
                || req.getIdTrayek() == null || req.getKapasitasMaksimal() == null) {
            throw new IllegalArgumentException("kodeArmada, platNomor, idTrayek, dan kapasitasMaksimal wajib diisi.");
        }
        if (req.getKapasitasMaksimal() <= 0) {
            throw new IllegalArgumentException("Kapasitas maksimal harus lebih dari 0.");
        }

        Trayek trayek = trayekRepository.findById(req.getIdTrayek())
                .orElseThrow(() -> new IllegalArgumentException("Trayek tidak ditemukan."));

        Armada armada = new Armada();
        armada.setKodeArmada(req.getKodeArmada().toUpperCase());
        armada.setPlatNomor(req.getPlatNomor().toUpperCase());
        armada.setTrayek(trayek);
        armada.setKapasitasMaksimal(req.getKapasitasMaksimal());
        armada.setJumlahPenumpang(0);
        armada.setStatusGps("OFFLINE");

        if (req.getIdSupir() != null) {
            Akun supir = akunRepository.findById(req.getIdSupir())
                    .orElseThrow(() -> new IllegalArgumentException("Akun supir tidak ditemukan."));

            if (!"SUPIR".equals(supir.getRole())) {
                throw new IllegalArgumentException("Akun yang dipilih bukan memiliki role SUPIR.");
            }
            if (armadaRepository.existsBySupirIdAkun(supir.getIdAkun())) {
                throw new IllegalArgumentException("Supir tersebut sudah ditugaskan pada armada lain (BR-03).");
            }
            armada.setSupir(supir);
        }

        return armadaRepository.save(armada);
    }

    // ==================== FR-09: TINDAK LANJUT LAPORAN (STATE MACHINE) ====================

    @Transactional(readOnly = true)
    public List<LaporanResponse> getSemuaLaporan() {
        return laporanRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(laporanService::mapToResponse)
                .toList();
    }

    @Transactional
    public LaporanResponse ubahStatusLaporan(Integer idLaporan, UpdateLaporanStatusRequest req) {
        if (req.getStatusBaru() == null || req.getStatusBaru().isBlank()) {
            throw new IllegalArgumentException("statusBaru wajib diisi.");
        }

        Laporan laporan = laporanRepository.findById(idLaporan)
                .orElseThrow(() -> new IllegalArgumentException("Laporan dengan ID tersebut tidak ditemukan."));

        String statusSaatIni = laporan.getStatusLaporan();
        String statusTujuan = req.getStatusBaru().toUpperCase();

        boolean transisiValid = switch (statusSaatIni) {
            case "PENDING" -> statusTujuan.equals("UNDER_REVIEW");
            case "UNDER_REVIEW" -> statusTujuan.equals("DITINDAKLANJUTI") || statusTujuan.equals("CLOSED");
            case "DITINDAKLANJUTI" -> statusTujuan.equals("CLOSED");
            case "CLOSED" -> false;
            default -> false;
        };

        if (!transisiValid) {
            throw new IllegalArgumentException(
                    "Transisi status tidak valid dari '" + statusSaatIni + "' ke '" + statusTujuan + "'. "
                    + "Ikuti urutan State Machine: PENDING -> UNDER_REVIEW -> DITINDAKLANJUTI -> CLOSED."
            );
        }

        laporan.setStatusLaporan(statusTujuan);
        if (req.getCatatanAdmin() != null && !req.getCatatanAdmin().isBlank()) {
            laporan.setCatatanAdmin(req.getCatatanAdmin());
        }
        laporan.setUpdatedAt(LocalDateTime.now());

        Laporan tersimpan = laporanRepository.save(laporan);
        return laporanService.mapToResponse(tersimpan);
    }
}