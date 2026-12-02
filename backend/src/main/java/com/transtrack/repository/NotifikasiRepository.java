package com.transtrack.repository;

import com.transtrack.model.Notifikasi;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotifikasiRepository extends JpaRepository<Notifikasi, Integer> {
    List<Notifikasi> findBySupirIdAkunOrderByCreatedAtDesc(Integer idSupir);
    List<Notifikasi> findBySupirIdAkunAndStatusKirim(Integer idSupir, String statusKirim);
}