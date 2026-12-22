package com.transtrack.repository;

import com.transtrack.model.Rute;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RuteRepository extends JpaRepository<Rute, Integer> {
    java.util.List<Rute> findByIdTrayek(Integer idTrayek);
}
