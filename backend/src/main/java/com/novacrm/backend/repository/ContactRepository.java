package com.novacrm.backend.repository;

import com.novacrm.backend.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    boolean existsByCompanyEntity_Id(Long companyId);


    java.util.List<Contact> findTop5ByOrderByCreatedAtDesc();

    long countByStatus(
        com.novacrm.backend.model.ContactStatus status
    );
}
