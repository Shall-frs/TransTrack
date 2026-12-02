package com.transtrack.repository;

import com.transtrack.model.RuteHalte;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RuteHalteRepository extends JpaRepository<RuteHalte, Integer> {
    List<RuteHalte> findByRuteIdRuteOrderByUrutanHalteAsc(Integer idRute);
}