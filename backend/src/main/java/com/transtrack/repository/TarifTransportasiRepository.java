package com.transtrack.repository;

import com.transtrack.model.TarifTransportasi;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TarifTransportasiRepository extends JpaRepository<TarifTransportasi, Integer> {
    java.util.List<TarifTransportasi> findByIdTrayek(Integer idTrayek);
}
