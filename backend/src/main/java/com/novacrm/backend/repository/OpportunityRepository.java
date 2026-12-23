package com.novacrm.backend.repository;

import com.novacrm.backend.model.Opportunity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OpportunityRepository
        extends JpaRepository<Opportunity, Long> {

    boolean existsByCompany_Id(Long companyId);

    boolean existsByContact_Id(Long contactId);

    boolean existsByContact_IdAndCompanyIsNotNull(Long contactId);

    boolean existsByContact_IdAndCompanyIsNotNullAndCompany_IdNot(
        Long contactId, Long companyId);

}
