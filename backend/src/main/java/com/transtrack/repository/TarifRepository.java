package com.transtrack.repository;

import com.transtrack.model.Tarif;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TarifRepository extends JpaRepository<Tarif, Integer> {
    List<Tarif> findByTrayekIdTrayek(Integer idTrayek);
    Optional<Tarif> findByTrayekIdTrayekAndKategoriPenumpang(Integer idTrayek, String kategoriPenumpang);
}