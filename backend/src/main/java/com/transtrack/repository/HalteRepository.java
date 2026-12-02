package com.transtrack.repository;

import com.transtrack.model.Halte;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HalteRepository extends JpaRepository<Halte, Integer> {
    List<Halte> findByNamaHalteContainingIgnoreCaseOrAlamatContainingIgnoreCase(String nama, String alamat);
}