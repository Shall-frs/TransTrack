package com.transtrack.repository;

import com.transtrack.model.Laporan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LaporanRepository extends JpaRepository<Laporan, Integer> {
    java.util.List<Laporan> findByIdPenggunaOrderByWaktuLaporDesc(Integer idPengguna);
    java.util.List<Laporan> findByStatusLaporan(String statusLaporan);
}
