package com.transtrack.repository;

import com.transtrack.model.Trayek;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrayekRepository extends JpaRepository<Trayek, Integer> {
    java.util.List<Trayek> findByStatusAktifTrue();
}
