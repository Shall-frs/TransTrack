package com.transtrack.repository;

import com.transtrack.model.Notifikasi;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotifikasiRepository extends JpaRepository<Notifikasi, Integer> {
    java.util.List<Notifikasi> findByIdSupirOrderByWaktuKirimDesc(Integer idSupir);
}
