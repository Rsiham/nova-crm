package com.novacrm.backend.repository;

import com.novacrm.backend.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository
        extends JpaRepository<Company, Long> {

    java.util.List<Company> findTop5ByOrderByCreatedAtDesc();
}
