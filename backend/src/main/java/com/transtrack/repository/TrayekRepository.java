package com.transtrack.repository;

import com.transtrack.model.Trayek;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrayekRepository extends JpaRepository<Trayek, Integer> {
    List<Trayek> findByIsAktifTrue();
    boolean existsByKodeTrayek(String kodeTrayek);
}