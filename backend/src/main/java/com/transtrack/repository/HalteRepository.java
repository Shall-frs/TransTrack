package com.transtrack.repository;

import com.transtrack.model.Halte;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HalteRepository extends JpaRepository<Halte, Integer> {
    java.util.List<Halte> findByIdRuteOrderByUrutanHalteAsc(Integer idRute);
}
