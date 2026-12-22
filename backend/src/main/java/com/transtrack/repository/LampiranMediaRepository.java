package com.transtrack.repository;

import com.transtrack.model.LampiranMedia;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LampiranMediaRepository extends JpaRepository<LampiranMedia, Integer> {
    java.util.List<LampiranMedia> findByIdLaporan(Integer idLaporan);
}
