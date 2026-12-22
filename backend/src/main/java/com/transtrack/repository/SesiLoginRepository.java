package com.transtrack.repository;

import com.transtrack.model.SesiLogin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SesiLoginRepository extends JpaRepository<SesiLogin, Integer> {
    java.util.Optional<SesiLogin> findByTokenJwt(String tokenJwt);
    java.util.Optional<SesiLogin> findByTokenJwtAndStatusSesi(String tokenJwt, String statusSesi);
}
