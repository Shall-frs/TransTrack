package com.transtrack.repository;

import com.transtrack.model.Armada;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ArmadaRepository extends JpaRepository<Armada, Integer> {
    List<Armada> findByTrayekIsAktifTrue();
    List<Armada> findByTrayekIdTrayek(Integer idTrayek);
    boolean existsBySupirIdAkun(Integer idSupir);
    Optional<Armada> findBySupirIdAkun(Integer idSupir);
}