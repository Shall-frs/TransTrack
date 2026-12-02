package com.transtrack.repository;

import com.transtrack.model.Laporan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LaporanRepository extends JpaRepository<Laporan, Integer> {
    List<Laporan> findByPenggunaIdAkunOrderByCreatedAtDesc(Integer idAkun);
    List<Laporan> findAllByOrderByCreatedAtDesc();
}