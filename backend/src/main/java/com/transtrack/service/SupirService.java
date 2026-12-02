package com.transtrack.service;

import com.transtrack.dto.ArmadaMonitoringResponse;
import com.transtrack.dto.NotifikasiResponse;
import com.transtrack.dto.UpdatePosisiRequest;
import com.transtrack.model.Akun;
import com.transtrack.model.Armada;
import com.transtrack.model.Notifikasi;
import com.transtrack.model.PosisiArmada;
import com.transtrack.repository.AkunRepository;
import com.transtrack.repository.ArmadaRepository;
import com.transtrack.repository.NotifikasiRepository;
import com.transtrack.repository.PosisiArmadaRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SupirService {

    private final AkunRepository akunRepository;
    private final ArmadaRepository armadaRepository;
    private final PosisiArmadaRepository posisiArmadaRepository;
    private final NotifikasiRepository notifikasiRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public SupirService(AkunRepository akunRepository,
                        ArmadaRepository armadaRepository,
                        PosisiArmadaRepository posisiArmadaRepository,
                        NotifikasiRepository notifikasiRepository,
                        SimpMessagingTemplate messagingTemplate) {
        this.akunRepository = akunRepository;
        this.armadaRepository = armadaRepository;
        this.posisiArmadaRepository = posisiArmadaRepository;
        this.notifikasiRepository = notifikasiRepository;
        this.messagingTemplate = messagingTemplate;
    }

    private Akun getAkunSupir(String email) {
        return akunRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Akun supir tidak ditemukan."));
    }

    private Armada getArmadaMilikSupir(Integer idSupir) {
        return armadaRepository.findBySupirIdAkun(idSupir)
                .orElseThrow(() -> new IllegalArgumentException("Anda belum ditugaskan pada armada mana pun."));
    }

    @Transactional(readOnly = true)
    public ArmadaMonitoringResponse getInfoArmadaSaya(String emailSupir) {
        Akun supir = getAkunSupir(emailSupir);
        Armada armada = getArmadaMilikSupir(supir.getIdAkun());
        Optional<PosisiArmada> posisiOpt = posisiArmadaRepository
                .findTopByArmadaIdArmadaOrderByWaktuCatatDesc(armada.getIdArmada());

        return buildMonitoringResponse(
                armada,
                posisiOpt.map(PosisiArmada::getLatitude).orElse(null),
                posisiOpt.map(PosisiArmada::getLongitude).orElse(null),
                posisiOpt.map(PosisiArmada::getKecepatanKmh).orElse(0.0),
                posisiOpt.map(PosisiArmada::getWaktuCatat).orElse(null)
        );
    }

    @Transactional
    public ArmadaMonitoringResponse updatePosisiDanPenumpang(String emailSupir, UpdatePosisiRequest req) {
        if (req.getLatitude() == null || req.getLongitude() == null) {
            throw new IllegalArgumentException("Koordinat latitude dan longitude wajib diisi.");
        }

        Akun supir = getAkunSupir(emailSupir);
        Armada armada = getArmadaMilikSupir(supir.getIdAkun());

        // Validasi dan perbarui jumlah penumpang jika dikirim
        if (req.getJumlahPenumpang() != null) {
            if (req.getJumlahPenumpang() < 0) {
                throw new IllegalArgumentException("Jumlah penumpang tidak boleh kurang dari 0.");
            }
            if (req.getJumlahPenumpang() > armada.getKapasitasMaksimal()) {
                throw new IllegalArgumentException(
                        "Jumlah penumpang melebihi kapasitas maksimal armada ("
                        + armada.getKapasitasMaksimal() + " kursi)."
                );
            }
            armada.setJumlahPenumpang(req.getJumlahPenumpang());
        }

        // Validasi dan perbarui status GPS jika dikirim
        if (req.getStatusGps() != null && !req.getStatusGps().isBlank()) {
            String status = req.getStatusGps().toUpperCase();
            if (!List.of("ONLINE", "OFFLINE").contains(status)) {
                throw new IllegalArgumentException("statusGps harus bernilai ONLINE atau OFFLINE.");
            }
            armada.setStatusGps(status);
        } else {
            armada.setStatusGps("ONLINE");
        }

        armadaRepository.save(armada);

        // Simpan riwayat titik koordinat baru ke tabel posisi_armada (FR-05)
        double kecepatan = (req.getKecepatanKmh() != null && req.getKecepatanKmh() >= 0)
                ? req.getKecepatanKmh()
                : 0.0;

        PosisiArmada posisiBaru = new PosisiArmada();
        posisiBaru.setArmada(armada);
        posisiBaru.setLatitude(req.getLatitude());
        posisiBaru.setLongitude(req.getLongitude());
        posisiBaru.setKecepatanKmh(kecepatan);
        posisiBaru.setWaktuCatat(LocalDateTime.now());
        posisiArmadaRepository.save(posisiBaru);

        ArmadaMonitoringResponse response = buildMonitoringResponse(
                armada,
                posisiBaru.getLatitude(),
                posisiBaru.getLongitude(),
                posisiBaru.getKecepatanKmh(),
                posisiBaru.getWaktuCatat()
        );

        // Siarkan posisi & kepadatan terbaru secara real-time via WebSocket (FR-05 & FR-08)
        messagingTemplate.convertAndSend("/topic/armada", response);

        return response;
    }

    @Transactional
    public List<NotifikasiResponse> getNotifikasiSupir(String emailSupir) {
        Akun supir = getAkunSupir(emailSupir);
        List<Notifikasi> daftarNotif = notifikasiRepository.findBySupirIdAkunOrderByCreatedAtDesc(supir.getIdAkun());

        // Proses antrean offline (BR-09): ubah semua status PENDING menjadi TERKIRIM saat supir terhubung
        LocalDateTime sekarang = LocalDateTime.now();
        for (Notifikasi n : daftarNotif) {
            if ("PENDING".equals(n.getStatusKirim())) {
                n.setStatusKirim("TERKIRIM");
                n.setSentAt(sekarang);
                notifikasiRepository.save(n);
            }
        }

        return daftarNotif.stream().map(this::mapToNotifResponse).toList();
    }

    @Transactional
    public NotifikasiResponse tandaiSudahDibaca(String emailSupir, Integer idNotifikasi) {
        Akun supir = getAkunSupir(emailSupir);
        Notifikasi notif = notifikasiRepository.findById(idNotifikasi)
                .orElseThrow(() -> new IllegalArgumentException("Notifikasi tidak ditemukan."));

        if (!notif.getSupir().getIdAkun().equals(supir.getIdAkun())) {
            throw new IllegalArgumentException("Anda tidak memiliki akses ke notifikasi ini.");
        }

        notif.setStatusKirim("DIBACA");
        if (notif.getSentAt() == null) {
            notif.setSentAt(LocalDateTime.now());
        }

        return mapToNotifResponse(notifikasiRepository.save(notif));
    }

    private ArmadaMonitoringResponse buildMonitoringResponse(Armada a, Double lat, Double lng,
                                                             Double kec, LocalDateTime waktu) {
        int kapasitas = a.getKapasitasMaksimal();
        int penumpang = (a.getJumlahPenumpang() != null) ? a.getJumlahPenumpang() : 0;
        double rasio = (double) penumpang / kapasitas;

        String statusKepadatan = (penumpang >= kapasitas) ? "PENUH"
                : (rasio >= 0.75) ? "PADAT" : "TERSEDIA";

        return new ArmadaMonitoringResponse(
                a.getIdArmada(),
                a.getKodeArmada(),
                a.getPlatNomor(),
                a.getTrayek().getKodeTrayek(),
                a.getTrayek().getNamaTrayek(),
                a.getSupir().getNama(),
                kapasitas,
                penumpang,
                statusKepadatan,
                a.getStatusGps(),
                lat,
                lng,
                kec,
                waktu
        );
    }

    private NotifikasiResponse mapToNotifResponse(Notifikasi n) {
        String kodeTrayek = (n.getTrayek() != null) ? n.getTrayek().getKodeTrayek() : "-";
        return new NotifikasiResponse(
                n.getIdNotifikasi(),
                kodeTrayek,
                n.getJudul(),
                n.getPesan(),
                n.getStatusKirim(),
                n.getCreatedAt(),
                n.getSentAt()
        );
    }
}