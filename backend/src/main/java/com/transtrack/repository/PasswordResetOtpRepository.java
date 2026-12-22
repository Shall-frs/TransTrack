package com.transtrack.repository;

import com.transtrack.model.PasswordResetOtp;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Integer> {
    java.util.Optional<PasswordResetOtp> findTopByIdAkunAndKodeOtpAndIsUsedFalseOrderByCreatedAtDesc(Integer idAkun, String kodeOtp);
}
