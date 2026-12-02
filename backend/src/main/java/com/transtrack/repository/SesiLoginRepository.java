package com.transtrack.repository;

import com.transtrack.model.SesiLogin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SesiLoginRepository extends JpaRepository<SesiLogin, Integer> {
    Optional<SesiLogin> findByTokenAndIsActiveTrue(String token);
}