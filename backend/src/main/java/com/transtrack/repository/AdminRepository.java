package com.transtrack.repository;

import com.transtrack.model.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminRepository extends JpaRepository<Admin, Integer> {
    java.util.Optional<Admin> findByIdAkun(Integer idAkun);
}
