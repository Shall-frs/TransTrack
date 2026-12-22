package com.transtrack.repository;

import com.transtrack.model.Pengguna;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PenggunaRepository extends JpaRepository<Pengguna, Integer> {
    java.util.Optional<Pengguna> findByIdAkun(Integer idAkun);
}
