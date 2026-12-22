package com.transtrack.service;

import com.transtrack.dto.ArmadaMonitoringResponse;
import com.transtrack.dto.NotifikasiResponse;
import com.transtrack.dto.UpdatePosisiRequest;
import com.transtrack.model.*;
import com.transtrack.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SupirService {

    private final AkunRepository akunRepository;
    private final SupirRepository supirRepository;
    private final ArmadaRepository armadaRepository;
    private final TrayekRepository trayekRepository;
    private final StatusKapasitasRepository statusKapasitasRepository;
    private final NotifikasiRepository notifikasiRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public SupirService(AkunRepository akunRepository,
                        SupirRepository supirRepository,
                        ArmadaRepository armadaRepository,
                        TrayekRepository trayekRepository,
                        StatusKapasitasRepository statusKapasitasRepository,
                        NotifikasiRepository notifikasiRepository,
                        SimpMessagingTemplate messagingTemplate) {
        this.akunRepository = akunRepository;
        this.supirRepository = supirRepository;
        this.armadaRepository = armadaRepository;
        this.trayekRepository = trayekRepository;
        this.statusKapasitasRepository = statusKapasitasRepository;
        this.notifikasiRepository = notifikasiRepository;
        this.messagingTemplate = messagingTemplate;
    }

    private Akun getAkunSupir(String email) {
        return akunRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Akun supir tidak ditemukan."));
    }

    private Supir getProfilSupir(Akun akun) {
        return supirRepository.findByIdAkun(akun.getIdAkun())
                .orElseThrow(() -> new IllegalArgumentException("Profil supir tidak ditemukan."));
    }

    private Armada getArmadaMilikSupir(Integer idSupir) {
        return armadaRepository.findAll().stream()
                .filter(a -> idSupir.equals(a.getIdSupir()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Anda belum ditugaskan pada armada mana pun."));
    }

    @Transactional(readOnly = true)
    public ArmadaMonitoringResponse getInfoArmadaSaya(String emailSupir) {
        Akun akun = getAkunSupir(emailSupir);
        Supir supir = getProfilSupir(akun);
        Armada armada = getArmadaMilikSupir(supir.getIdSupir());
        Optional<StatusKapasitas> kapOpt = statusKapasitasRepository
                .findTopByIdArmadaOrderByWaktuUpdateDesc(armada.getIdArmada());

        return buildMonitoringResponse(armada, akun.getNama(), kapOpt.orElse(null));
    }

    @Transactional
    public ArmadaMonitoringResponse updatePosisiDanPenumpang(String emailSupir, UpdatePosisiRequest req) {
        if (req.getLatitude() == null || req.getLongitude() == null) {
            throw new IllegalArgumentException("Koordinat latitude dan longitude wajib diisi.");
        }

        Akun akun = getAkunSupir(emailSupir);
        Supir supir = getProfilSupir(akun);
        Armada armada = getArmadaMilikSupir(supir.getIdSupir());

        int jumlahPenumpang = 0;
        if (req.getJumlahPenumpang() != null) {
            if (req.getJumlahPenumpang() < 0) {
                throw new IllegalArgumentException("Jumlah penumpang tidak boleh kurang dari 0.");
            }
            if (req.getJumlahPenumpang() > armada.getKapasitasMaks()) {
                throw new IllegalArgumentException(
                        "Jumlah penumpang melebihi kapasitas maksimal armada ("
                                + armada.getKapasitasMaks() + " kursi)."
                );
            }
            jumlahPenumpang = req.getJumlahPenumpang();
        }

        BigDecimal kecepatan = (req.getKecepatanKmh() != null && req.getKecepatanKmh() >= 0)
                ? BigDecimal.valueOf(req.getKecepatanKmh())
                : BigDecimal.ZERO;

        armada.setLatitudeTerkini(BigDecimal.valueOf(req.getLatitude()));
        armada.setLongitudeTerkini(BigDecimal.valueOf(req.getLongitude()));
        armada.setKecepatanKmh(kecepatan);
        armada.setStatusOperasi("beroperasi");
        armada.setLastUpdated(LocalDateTime.now());
        armadaRepository.save(armada);

        double persentase = (armada.getKapasitasMaks() > 0)
                ? (jumlahPenumpang * 100.0) / armada.getKapasitasMaks()
                : 0.0;
        String kategori = (persentase >= 95.0) ? "Penuh"
                : (persentase >= 70.0) ? "Padat"
                : (persentase >= 30.0) ? "Sedang" : "Sepi";

        StatusKapasitas sk = new StatusKapasitas();
        sk.setIdArmada(armada.getIdArmada());
        sk.setJumlahPenumpang(jumlahPenumpang);
        sk.setPersentaseKepadatan(BigDecimal.valueOf(persentase).setScale(2, RoundingMode.HALF_UP));
        sk.setKategoriKepadatan(kategori);
        sk.setWaktuUpdate(LocalDateTime.now());
        statusKapasitasRepository.save(sk);

        ArmadaMonitoringResponse response = buildMonitoringResponse(armada, akun.getNama(), sk);
        messagingTemplate.convertAndSend("/topic/armada", response);
        return response;
    }

    @Transactional
    public List<NotifikasiResponse> getNotifikasiSupir(String emailSupir) {
        Akun akun = getAkunSupir(emailSupir);
        Supir supir = getProfilSupir(akun);
        List<Notifikasi> daftarNotif = notifikasiRepository.findByIdSupirOrderByWaktuKirimDesc(supir.getIdSupir());

        for (Notifikasi n : daftarNotif) {
            if ("pending".equalsIgnoreCase(n.getStatusPengiriman())) {
                n.setStatusPengiriman("terkirim");
                n.setWaktuKirim(LocalDateTime.now());
                notifikasiRepository.save(n);
            }
        }

        return daftarNotif.stream().map(this::mapToNotifResponse).toList();
    }

    @Transactional
    public NotifikasiResponse tandaiSudahDibaca(String emailSupir, Integer idNotifikasi) {
        Akun akun = getAkunSupir(emailSupir);
        Supir supir = getProfilSupir(akun);
        Notifikasi notif = notifikasiRepository.findById(idNotifikasi)
                .orElseThrow(() -> new IllegalArgumentException("Notifikasi tidak ditemukan."));

        if (notif.getIdSupir() == null || !notif.getIdSupir().equals(supir.getIdSupir())) {
            throw new IllegalArgumentException("Anda tidak memiliki akses ke notifikasi ini.");
        }

        notif.setStatusPengiriman("dibaca");
        return mapToNotifResponse(notifikasiRepository.save(notif));
    }

    private ArmadaMonitoringResponse buildMonitoringResponse(Armada a, String namaSupir, StatusKapasitas sk) {
        Trayek trayek = trayekRepository.findById(a.getIdTrayek()).orElse(null);
        String kodeTrayek = (trayek != null) ? trayek.getKodeTrayek() : "-";
        String namaTrayek = (trayek != null) ? trayek.getNamaTrayek() : "-";

        int penumpang = (sk != null) ? sk.getJumlahPenumpang() : 0;
        String kategori = (sk != null) ? sk.getKategoriKepadatan().toUpperCase() : "SEPI";
        Double lat = (a.getLatitudeTerkini() != null) ? a.getLatitudeTerkini().doubleValue() : null;
        Double lng = (a.getLongitudeTerkini() != null) ? a.getLongitudeTerkini().doubleValue() : null;
        Double kec = (a.getKecepatanKmh() != null) ? a.getKecepatanKmh().doubleValue() : 0.0;

        return new ArmadaMonitoringResponse(
                a.getIdArmada(),
                a.getKodeArmada(),
                a.getNomorPolisi(),
                kodeTrayek,
                namaTrayek,
                namaSupir,
                a.getKapasitasMaks(),
                penumpang,
                kategori,
                a.getStatusOperasi(),
                lat,
                lng,
                kec,
                a.getLastUpdated()
        );
    }

    private NotifikasiResponse mapToNotifResponse(Notifikasi n) {
        String kodeTrayek = (n.getIdTrayek() != null)
                ? trayekRepository.findById(n.getIdTrayek()).map(Trayek::getKodeTrayek).orElse("-")
                : "-";
        return new NotifikasiResponse(
                n.getIdNotifikasi(),
                kodeTrayek,
                n.getJudulNotifikasi(),
                n.getPesan(),
                n.getStatusPengiriman(),
                n.getWaktuKirim(),
                n.getWaktuKirim()
        );
    }
}
