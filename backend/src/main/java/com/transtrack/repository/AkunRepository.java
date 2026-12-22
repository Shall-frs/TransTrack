package com.transtrack.repository;

import com.transtrack.model.Akun;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AkunRepository extends JpaRepository<Akun, Integer> {
    java.util.Optional<Akun> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByNoHp(String noHp);
}
