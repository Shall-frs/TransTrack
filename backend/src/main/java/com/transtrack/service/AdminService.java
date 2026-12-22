package com.transtrack.service;

import com.transtrack.dto.*;
import com.transtrack.model.*;
import com.transtrack.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AdminService {

    private final TrayekRepository trayekRepository;
    private final TarifTransportasiRepository tarifTransportasiRepository;
    private final ArmadaRepository armadaRepository;
    private final StatusKapasitasRepository statusKapasitasRepository;
    private final SupirRepository supirRepository;
    private final AkunRepository akunRepository;
    private final LaporanRepository laporanRepository;
    private final NotifikasiRepository notifikasiRepository;
    private final LaporanService laporanService;
    private final SimpMessagingTemplate messagingTemplate;

    public AdminService(TrayekRepository trayekRepository,
                        TarifTransportasiRepository tarifTransportasiRepository,
                        ArmadaRepository armadaRepository,
                        StatusKapasitasRepository statusKapasitasRepository,
                        SupirRepository supirRepository,
                        AkunRepository akunRepository,
                        LaporanRepository laporanRepository,
                        NotifikasiRepository notifikasiRepository,
                        LaporanService laporanService,
                        SimpMessagingTemplate messagingTemplate) {
        this.trayekRepository = trayekRepository;
        this.tarifTransportasiRepository = tarifTransportasiRepository;
        this.armadaRepository = armadaRepository;
        this.statusKapasitasRepository = statusKapasitasRepository;
        this.supirRepository = supirRepository;
        this.akunRepository = akunRepository;
        this.laporanRepository = laporanRepository;
        this.notifikasiRepository = notifikasiRepository;
        this.laporanService = laporanService;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<Trayek> getSemuaTrayek() {
        return trayekRepository.findAll();
    }

    @Transactional
    public Trayek tambahTrayek(TrayekRequest req) {
        if (req.getKodeTrayek() == null || req.getNamaTrayek() == null) {
            throw new IllegalArgumentException("Kode trayek dan nama trayek wajib diisi.");
        }
        String kode = req.getKodeTrayek().toUpperCase();
        boolean exists = trayekRepository.findAll().stream().anyMatch(t -> kode.equalsIgnoreCase(t.getKodeTrayek()));
        if (exists) {
            throw new IllegalArgumentException("Kode trayek sudah digunakan.");
        }

        Trayek trayek = new Trayek();
        trayek.setKodeTrayek(kode);
        trayek.setNamaTrayek(req.getNamaTrayek());
        trayek.setStatusAktif(req.getIsAktif() != null ? req.getIsAktif() : true);
        return trayekRepository.save(trayek);
    }

    @Transactional
    public Trayek updateTrayek(Integer idTrayek, TrayekRequest req) {
        Trayek trayek = trayekRepository.findById(idTrayek)
                .orElseThrow(() -> new IllegalArgumentException("Trayek tidak ditemukan."));

        if (req.getNamaTrayek() != null && !req.getNamaTrayek().isBlank()) {
            trayek.setNamaTrayek(req.getNamaTrayek());
        }
        if (req.getIsAktif() != null) {
            trayek.setStatusAktif(req.getIsAktif());
        }

        Trayek tersimpan = trayekRepository.save(trayek);
        String statusTeks = Boolean.TRUE.equals(tersimpan.getStatusAktif()) ? "AKTIF" : "NONAKTIF";
        buatNotifikasiUntukSupirTrayek(
                tersimpan,
                "Pembaruan Trayek " + tersimpan.getKodeTrayek(),
                "Informasi trayek " + tersimpan.getNamaTrayek() + " diperbarui (Status: " + statusTeks + ")."
        );
        return tersimpan;
    }

    @Transactional
    public TarifTransportasi simpanAtauUpdateTarif(TarifRequest req) {
        if (req.getIdTrayek() == null || req.getNominal() == null) {
            throw new IllegalArgumentException("idTrayek dan nominal tarif wajib diisi.");
        }
        if (req.getNominal() <= 0) {
            throw new IllegalArgumentException("Nominal tarif harus lebih besar dari Rp 0.");
        }

        Trayek trayek = trayekRepository.findById(req.getIdTrayek())
                .orElseThrow(() -> new IllegalArgumentException("Trayek tidak ditemukan."));

        String rawKategori = (req.getKategoriPenumpang() == null || req.getKategoriPenumpang().isBlank())
        ? "UMUM"
        : req.getKategoriPenumpang().trim().toUpperCase();

        String kategori = switch (rawKategori) {
         case "PELAJAR", "MAHASISWA", "PELAJAR/MAHASISWA" -> "Pelajar/Mahasiswa";
         case "LANSIA", "DISABILITAS", "LANSIA/DISABILITAS" -> "Lansia/Disabilitas";
         default -> "Umum";
        };

        TarifTransportasi tarif = tarifTransportasiRepository.findByIdTrayek(trayek.getIdTrayek()).stream()
                .filter(tr -> kategori.equalsIgnoreCase(tr.getKategoriPenumpang()))
                .findFirst()
                .orElse(new TarifTransportasi());

        tarif.setIdTrayek(trayek.getIdTrayek());
        tarif.setKategoriPenumpang(kategori);
        tarif.setNominalTarif(BigDecimal.valueOf(req.getNominal()));
        if (tarif.getBerlakuSejak() == null) {
            tarif.setBerlakuSejak(LocalDate.now());
        }
        tarif.setStatusTarif("aktif");

        TarifTransportasi tersimpan = tarifTransportasiRepository.save(tarif);

        buatNotifikasiUntukSupirTrayek(
                trayek,
                "Perubahan Tarif " + trayek.getKodeTrayek(),
                "Tarif kategori " + kategori + " untuk " + trayek.getNamaTrayek()
                        + " kini menjadi Rp " + req.getNominal() + "."
        );
        return tersimpan;
    }

    private void buatNotifikasiUntukSupirTrayek(Trayek trayek, String judul, String pesan) {
        List<Armada> armadaTrayek = armadaRepository.findByIdTrayek(trayek.getIdTrayek());
        for (Armada a : armadaTrayek) {
            if (a.getIdSupir() != null) {
                Supir supir = supirRepository.findById(a.getIdSupir()).orElse(null);
                Akun akunSupir = (supir != null) ? akunRepository.findById(supir.getIdAkun()).orElse(null) : null;

                Notifikasi notif = new Notifikasi();
                notif.setIdSupir(a.getIdSupir());
                notif.setIdTrayek(trayek.getIdTrayek());
                notif.setJudulNotifikasi(judul);
                notif.setPesan(pesan);
                notif.setJenisPerubahan("perubahan_trayek_tarif");

                boolean online = akunSupir != null && Boolean.TRUE.equals(akunSupir.getStatusOnline());
                notif.setStatusPengiriman(online ? "terkirim" : "pending");
                notif.setWaktuKirim(LocalDateTime.now());

                Notifikasi tersimpan = notifikasiRepository.save(notif);
                if (online && akunSupir != null) {
                    NotifikasiResponse dto = new NotifikasiResponse(
                            tersimpan.getIdNotifikasi(),
                            trayek.getKodeTrayek(),
                            tersimpan.getJudulNotifikasi(),
                            tersimpan.getPesan(),
                            tersimpan.getStatusPengiriman(),
                            tersimpan.getWaktuKirim(),
                            tersimpan.getWaktuKirim()
                    );
                    messagingTemplate.convertAndSend("/topic/notifikasi/" + akunSupir.getIdAkun(), dto);
                }
            }
        }
    }

    @Transactional(readOnly = true)
    public List<ArmadaMonitoringResponse> getSemuaArmadaAdmin() {
        List<Armada> semuaArmada = armadaRepository.findAll();
        List<ArmadaMonitoringResponse> hasil = new ArrayList<>();

        for (Armada a : semuaArmada) {
            Trayek t = trayekRepository.findById(a.getIdTrayek()).orElse(null);
            Optional<StatusKapasitas> kapOpt = statusKapasitasRepository
                    .findTopByIdArmadaOrderByWaktuUpdateDesc(a.getIdArmada());

            String namaSupir = "Belum Ditugaskan";
            if (a.getIdSupir() != null) {
                namaSupir = supirRepository.findById(a.getIdSupir())
                        .flatMap(s -> akunRepository.findById(s.getIdAkun()))
                        .map(Akun::getNama)
                        .orElse("Supir #" + a.getIdSupir());
            }

            hasil.add(new ArmadaMonitoringResponse(
                    a.getIdArmada(),
                    a.getKodeArmada(),
                    a.getNomorPolisi(),
                    t != null ? t.getKodeTrayek() : "-",
                    t != null ? t.getNamaTrayek() : "-",
                    namaSupir,
                    a.getKapasitasMaks(),
                    kapOpt.map(StatusKapasitas::getJumlahPenumpang).orElse(0),
                    kapOpt.map(s -> s.getKategoriKepadatan().toUpperCase()).orElse("SEPI"),
                    a.getStatusOperasi(),
                    a.getLatitudeTerkini() != null ? a.getLatitudeTerkini().doubleValue() : null,
                    a.getLongitudeTerkini() != null ? a.getLongitudeTerkini().doubleValue() : null,
                    a.getKecepatanKmh() != null ? a.getKecepatanKmh().doubleValue() : 0.0,
                    a.getLastUpdated()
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
        armada.setNomorPolisi(req.getPlatNomor().toUpperCase());
        armada.setIdTrayek(trayek.getIdTrayek());
        armada.setJenisKendaraan("Bus Kota");
        armada.setKapasitasMaks(req.getKapasitasMaksimal());
        armada.setStatusOperasi("beroperasi");
        armada.setLastUpdated(LocalDateTime.now());

        if (req.getIdSupir() != null) {
            Akun akunSupir = akunRepository.findById(req.getIdSupir())
                    .orElseThrow(() -> new IllegalArgumentException("Akun supir tidak ditemukan."));
            if (!"SUPIR".equalsIgnoreCase(akunSupir.getRole())) {
                throw new IllegalArgumentException("Akun yang dipilih bukan memiliki role SUPIR.");
            }
            Supir supir = supirRepository.findByIdAkun(akunSupir.getIdAkun())
                    .orElseThrow(() -> new IllegalArgumentException("Profil supir tidak ditemukan."));
            boolean sudahDitugaskan = armadaRepository.findAll().stream()
                    .anyMatch(a -> supir.getIdSupir().equals(a.getIdSupir()));
            if (sudahDitugaskan) {
                throw new IllegalArgumentException("Supir tersebut sudah ditugaskan pada armada lain (BR-03).");
            }
            armada.setIdSupir(supir.getIdSupir());
        }

        return armadaRepository.save(armada);
    }

    @Transactional(readOnly = true)
    public List<LaporanResponse> getSemuaLaporan() {
        return laporanRepository.findAll().stream()
                .sorted((a, b) -> b.getWaktuLapor().compareTo(a.getWaktuLapor()))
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

        String statusSaatIni = laporan.getStatusLaporan().toLowerCase();
        String statusTujuan = req.getStatusBaru().toLowerCase();

        boolean transisiValid = switch (statusSaatIni) {
            case "menunggu" -> statusTujuan.equals("diproses") || statusTujuan.equals("ditolak");
            case "diproses" -> statusTujuan.equals("selesai") || statusTujuan.equals("ditolak");
            case "selesai", "ditolak" -> false;
            default -> false;
        };

        if (!transisiValid) {
            throw new IllegalArgumentException(
                    "Transisi status tidak valid dari '" + statusSaatIni + "' ke '" + statusTujuan + "'."
            );
        }

        laporan.setStatusLaporan(statusTujuan);
        if (req.getCatatanAdmin() != null && !req.getCatatanAdmin().isBlank()) {
            laporan.setCatatanAdmin(req.getCatatanAdmin());
        }

        Laporan tersimpan = laporanRepository.save(laporan);
        return laporanService.mapToResponse(tersimpan);
    }
}
