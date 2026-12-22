package com.transtrack.repository;

import com.transtrack.model.Armada;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArmadaRepository extends JpaRepository<Armada, Integer> {
    java.util.List<Armada> findByIdTrayek(Integer idTrayek);
}
