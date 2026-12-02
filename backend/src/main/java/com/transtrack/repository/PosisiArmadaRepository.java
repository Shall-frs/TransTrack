package com.transtrack.repository;

import com.transtrack.model.PosisiArmada;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PosisiArmadaRepository extends JpaRepository<PosisiArmada, Integer> {
    Optional<PosisiArmada> findTopByArmadaIdArmadaOrderByWaktuCatatDesc(Integer idArmada);
}