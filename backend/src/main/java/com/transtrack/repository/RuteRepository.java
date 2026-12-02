package com.transtrack.repository;

import com.transtrack.model.Rute;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RuteRepository extends JpaRepository<Rute, Integer> {
    List<Rute> findAllByOrderByEstimasiWaktuMenitAsc();
    List<Rute> findByTrayekIdTrayekOrderByEstimasiWaktuMenitAsc(Integer idTrayek);
}