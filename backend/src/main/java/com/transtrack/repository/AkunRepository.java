package com.transtrack.repository;

import com.transtrack.model.Akun;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AkunRepository extends JpaRepository<Akun, Integer> {
    Optional<Akun> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByNoHp(String noHp);
}