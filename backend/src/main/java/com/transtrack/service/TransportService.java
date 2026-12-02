package com.transtrack.service;

import com.transtrack.dto.ArmadaMonitoringResponse;
import com.transtrack.dto.RuteResponse;
import com.transtrack.dto.TrayekResponse;
import com.transtrack.model.*;
import com.transtrack.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TransportService {

    private final TrayekRepository trayekRepository;
    private final HalteRepository halteRepository;
    private final RuteRepository ruteRepository;
    private final RuteHalteRepository ruteHalteRepository;
    private final TarifRepository tarifRepository;
    private final ArmadaRepository armadaRepository;
    private final PosisiArmadaRepository posisiArmadaRepository;

    public TransportService(TrayekRepository trayekRepository,
                            HalteRepository halteRepository,
                            RuteRepository ruteRepository,
                            RuteHalteRepository ruteHalteRepository,
                            TarifRepository tarifRepository,
                            ArmadaRepository armadaRepository,
                            PosisiArmadaRepository posisiArmadaRepository) {
        this.trayekRepository = trayekRepository;
        this.halteRepository = halteRepository;
        this.ruteRepository = ruteRepository;
        this.ruteHalteRepository = ruteHalteRepository;
        this.tarifRepository = tarifRepository;
        this.armadaRepository = armadaRepository;
        this.posisiArmadaRepository = posisiArmadaRepository;
    }

    @Transactional(readOnly = true)
    public List<TrayekResponse> getDaftarTrayekAktif() {
        List<Trayek> daftarTrayek = trayekRepository.findByIsAktifTrue();
        List<TrayekResponse> hasil = new ArrayList<>();

        for (Trayek t : daftarTrayek) {
            List<TrayekResponse.TarifItem> daftarTarif = new ArrayList<>();
            for (Tarif tr : tarifRepository.findByTrayekIdTrayek(t.getIdTrayek())) {
                daftarTarif.add(new TrayekResponse.TarifItem(
                        tr.getKategoriPenumpang(),
                        tr.getNominal()
                ));
            }
            hasil.add(new TrayekResponse(
                    t.getIdTrayek(),
                    t.getKodeTrayek(),
                    t.getNamaTrayek(),
                    t.getTitikAwal(),
                    t.getTitikAkhir(),
                    daftarTarif
            ));
        }
        return hasil;
    }

    @Transactional(readOnly = true)
    public List<Halte> cariHalte(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return halteRepository.findAll();
        }
        return halteRepository.findByNamaHalteContainingIgnoreCaseOrAlamatContainingIgnoreCase(keyword, keyword);
    }

    @Transactional(readOnly = true)
    public List<RuteResponse> getRekomendasiRuteTercepat(Integer idTrayek) {
        List<Rute> daftarRute = (idTrayek != null)
                ? ruteRepository.findByTrayekIdTrayekOrderByEstimasiWaktuMenitAsc(idTrayek)
                : ruteRepository.findAllByOrderByEstimasiWaktuMenitAsc();

        List<RuteResponse> hasil = new ArrayList<>();
        for (Rute r : daftarRute) {
            if (!Boolean.TRUE.equals(r.getTrayek().getIsAktif())) {
                continue;
            }

            List<RuteResponse.HalteUrutanItem> urutanHalte = new ArrayList<>();
            for (RuteHalte rh : ruteHalteRepository.findByRuteIdRuteOrderByUrutanHalteAsc(r.getIdRute())) {
                Halte h = rh.getHalte();
                urutanHalte.add(new RuteResponse.HalteUrutanItem(
                        rh.getUrutanHalte(),
                        h.getIdHalte(),
                        h.getNamaHalte(),
                        h.getLatitude(),
                        h.getLongitude()
                ));
            }

            hasil.add(new RuteResponse(
                    r.getIdRute(),
                    r.getNamaRute(),
                    r.getTrayek().getKodeTrayek(),
                    r.getTrayek().getNamaTrayek(),
                    r.getEstimasiWaktuMenit(),
                    r.getJarakKm(),
                    urutanHalte
            ));
        }
        return hasil;
    }

    @Transactional(readOnly = true)
    public List<ArmadaMonitoringResponse> getMonitoringSemuaArmada() {
        List<Armada> daftarArmada = armadaRepository.findByTrayekIsAktifTrue();
        List<ArmadaMonitoringResponse> hasil = new ArrayList<>();

        for (Armada a : daftarArmada) {
            int kapasitas = a.getKapasitasMaksimal();
            int penumpang = (a.getJumlahPenumpang() != null) ? a.getJumlahPenumpang() : 0;
            double rasio = (double) penumpang / kapasitas;

            String statusKepadatan;
            if (penumpang >= kapasitas) {
                statusKepadatan = "PENUH";
            } else if (rasio >= 0.75) {
                statusKepadatan = "PADAT";
            } else {
                statusKepadatan = "TERSEDIA";
            }

            Optional<PosisiArmada> posisiOpt = posisiArmadaRepository
                    .findTopByArmadaIdArmadaOrderByWaktuCatatDesc(a.getIdArmada());

            Double lat = posisiOpt.map(PosisiArmada::getLatitude).orElse(null);
            Double lng = posisiOpt.map(PosisiArmada::getLongitude).orElse(null);
            Double kec = posisiOpt.map(PosisiArmada::getKecepatanKmh).orElse(0.0);
            var waktu = posisiOpt.map(PosisiArmada::getWaktuCatat).orElse(null);

            String namaSupir = (a.getSupir() != null) ? a.getSupir().getNama() : "Belum Ditugaskan";

            hasil.add(new ArmadaMonitoringResponse(
                    a.getIdArmada(),
                    a.getKodeArmada(),
                    a.getPlatNomor(),
                    a.getTrayek().getKodeTrayek(),
                    a.getTrayek().getNamaTrayek(),
                    namaSupir,
                    kapasitas,
                    penumpang,
                    statusKepadatan,
                    a.getStatusGps(),
                    lat,
                    lng,
                    kec,
                    waktu
            ));
        }
        return hasil;
    }
}