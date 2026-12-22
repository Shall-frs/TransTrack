package com.transtrack.repository;

import com.transtrack.model.StatusKapasitas;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StatusKapasitasRepository extends JpaRepository<StatusKapasitas, Integer> {
    java.util.Optional<StatusKapasitas> findTopByIdArmadaOrderByWaktuUpdateDesc(Integer idArmada);
}
