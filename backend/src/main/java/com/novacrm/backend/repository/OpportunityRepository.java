package com.novacrm.backend.repository;

import com.novacrm.backend.model.Opportunity;
import com.novacrm.backend.model.OpportunityStage;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.Collection;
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


    long countByStage(OpportunityStage stage);

    long countByStageNotIn(
        Collection<OpportunityStage> stages
    );

    @Query("SELECT SUM(o.amount) FROM Opportunity o WHERE o.stage = :stage")
    BigDecimal sumAmountByStage(
        @Param("stage") OpportunityStage stage
    );

    @Query("SELECT SUM(o.amount) FROM Opportunity o WHERE o.stage NOT IN :stages")
    BigDecimal sumAmountByStageNotIn(
        @Param("stages") Collection<OpportunityStage> stages
    );

    java.util.List<Opportunity> findTop5ByOrderByCreatedAtDesc();
}
