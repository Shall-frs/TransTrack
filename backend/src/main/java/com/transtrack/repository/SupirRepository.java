package com.transtrack.repository;

import com.transtrack.model.Supir;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupirRepository extends JpaRepository<Supir, Integer> {
    java.util.Optional<Supir> findByIdAkun(Integer idAkun);
}
