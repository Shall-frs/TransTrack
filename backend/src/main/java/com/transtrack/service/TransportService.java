package com.transtrack.service;

import com.transtrack.dto.ArmadaMonitoringResponse;
import com.transtrack.dto.RuteResponse;
import com.transtrack.dto.TrayekResponse;
import com.transtrack.model.*;
import com.transtrack.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class TransportService {

    private final TrayekRepository trayekRepository;
    private final HalteRepository halteRepository;
    private final RuteRepository ruteRepository;
    private final TarifTransportasiRepository tarifTransportasiRepository;
    private final ArmadaRepository armadaRepository;
    private final StatusKapasitasRepository statusKapasitasRepository;
    private final SupirRepository supirRepository;
    private final AkunRepository akunRepository;

    public TransportService(TrayekRepository trayekRepository,
                            HalteRepository halteRepository,
                            RuteRepository ruteRepository,
                            TarifTransportasiRepository tarifTransportasiRepository,
                            ArmadaRepository armadaRepository,
                            StatusKapasitasRepository statusKapasitasRepository,
                            SupirRepository supirRepository,
                            AkunRepository akunRepository) {
        this.trayekRepository = trayekRepository;
        this.halteRepository = halteRepository;
        this.ruteRepository = ruteRepository;
        this.tarifTransportasiRepository = tarifTransportasiRepository;
        this.armadaRepository = armadaRepository;
        this.statusKapasitasRepository = statusKapasitasRepository;
        this.supirRepository = supirRepository;
        this.akunRepository = akunRepository;
    }

    @Transactional(readOnly = true)
    public List<TrayekResponse> getDaftarTrayekAktif() {
        List<Trayek> daftarTrayek = trayekRepository.findByStatusAktifTrue();
        List<TrayekResponse> hasil = new ArrayList<>();

        for (Trayek t : daftarTrayek) {
            List<TrayekResponse.TarifItem> daftarTarif = new ArrayList<>();
            for (TarifTransportasi tr : tarifTransportasiRepository.findByIdTrayek(t.getIdTrayek())) {
                daftarTarif.add(new TrayekResponse.TarifItem(
                        tr.getKategoriPenumpang(),
                        tr.getNominalTarif().intValue()
                ));
            }
            List<Rute> rutes = ruteRepository.findByIdTrayek(t.getIdTrayek());
            String titikAwal = rutes.isEmpty() ? "-" : rutes.get(0).getNamaRute();
            String titikAkhir = t.getNamaTrayek();

            hasil.add(new TrayekResponse(
                    t.getIdTrayek(),
                    t.getKodeTrayek(),
                    t.getNamaTrayek(),
                    titikAwal,
                    titikAkhir,
                    daftarTarif
            ));
        }
        return hasil;
    }

    @Transactional(readOnly = true)
    public List<Halte> cariHalte(String keyword) {
        List<Halte> semua = halteRepository.findAll();
        if (keyword == null || keyword.isBlank()) {
            return semua;
        }
        String kw = keyword.toLowerCase();
        return semua.stream()
                .filter(h -> h.getNamaHalte() != null && h.getNamaHalte().toLowerCase().contains(kw))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RuteResponse> getRekomendasiRuteTercepat(Integer idTrayek) {
        List<Rute> daftarRute = (idTrayek != null)
                ? ruteRepository.findByIdTrayek(idTrayek)
                : ruteRepository.findAll();

        daftarRute = daftarRute.stream()
                .sorted(Comparator.comparing(Rute::getEstimasiWaktuMenit))
                .toList();

        List<RuteResponse> hasil = new ArrayList<>();
        for (Rute r : daftarRute) {
            Trayek t = trayekRepository.findById(r.getIdTrayek()).orElse(null);
            if (t == null || !Boolean.TRUE.equals(t.getStatusAktif())) {
                continue;
            }

            List<RuteResponse.HalteUrutanItem> urutanHalte = new ArrayList<>();
            for (Halte h : halteRepository.findByIdRuteOrderByUrutanHalteAsc(r.getIdRute())) {
                urutanHalte.add(new RuteResponse.HalteUrutanItem(
                        h.getUrutanHalte(),
                        h.getIdHalte(),
                        h.getNamaHalte(),
                        h.getLatitude().doubleValue(),
                        h.getLongitude().doubleValue()
                ));
            }

            hasil.add(new RuteResponse(
                    r.getIdRute(),
                    r.getNamaRute(),
                    t.getKodeTrayek(),
                    t.getNamaTrayek(),
                    r.getEstimasiWaktuMenit(),
                    r.getJarakKm().doubleValue(),
                    urutanHalte
            ));
        }
        return hasil;
    }

    @Transactional(readOnly = true)
    public List<ArmadaMonitoringResponse> getMonitoringSemuaArmada() {
        List<Armada> daftarArmada = armadaRepository.findAll();
        List<ArmadaMonitoringResponse> hasil = new ArrayList<>();

        for (Armada a : daftarArmada) {
            Trayek t = trayekRepository.findById(a.getIdTrayek()).orElse(null);
            if (t == null || !Boolean.TRUE.equals(t.getStatusAktif())) {
                continue;
            }

            Optional<StatusKapasitas> kapOpt = statusKapasitasRepository
                    .findTopByIdArmadaOrderByWaktuUpdateDesc(a.getIdArmada());

            int penumpang = kapOpt.map(StatusKapasitas::getJumlahPenumpang).orElse(0);
            String kategori = kapOpt.map(s -> s.getKategoriKepadatan().toUpperCase()).orElse("SEPI");

            String namaSupir = "Belum Ditugaskan";
            if (a.getIdSupir() != null) {
                namaSupir = supirRepository.findById(a.getIdSupir())
                        .flatMap(s -> akunRepository.findById(s.getIdAkun()))
                        .map(Akun::getNama)
                        .orElse("Supir #" + a.getIdSupir());
            }

            Double lat = (a.getLatitudeTerkini() != null) ? a.getLatitudeTerkini().doubleValue() : null;
            Double lng = (a.getLongitudeTerkini() != null) ? a.getLongitudeTerkini().doubleValue() : null;
            Double kec = (a.getKecepatanKmh() != null) ? a.getKecepatanKmh().doubleValue() : 0.0;

            hasil.add(new ArmadaMonitoringResponse(
                    a.getIdArmada(),
                    a.getKodeArmada(),
                    a.getNomorPolisi(),
                    t.getKodeTrayek(),
                    t.getNamaTrayek(),
                    namaSupir,
                    a.getKapasitasMaks(),
                    penumpang,
                    kategori,
                    a.getStatusOperasi(),
                    lat,
                    lng,
                    kec,
                    a.getLastUpdated()
            ));
        }
        return hasil;
    }
}
