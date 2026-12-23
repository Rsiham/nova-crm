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

    @Query("""
        SELECT YEAR(o.expectedCloseDate),
               MONTH(o.expectedCloseDate),
               SUM(o.amount),
               COUNT(o)
        FROM Opportunity o
        WHERE o.expectedCloseDate IS NOT NULL
          AND o.stage NOT IN :closedStages
          AND o.expectedCloseDate >= :startDate
          AND o.expectedCloseDate < :endDate
        GROUP BY YEAR(o.expectedCloseDate),
                 MONTH(o.expectedCloseDate)
        ORDER BY YEAR(o.expectedCloseDate),
                 MONTH(o.expectedCloseDate)
        """)
    java.util.List<Object[]> findSalesForecast(
        @Param("closedStages")
        Collection<OpportunityStage> closedStages,

        @Param("startDate")
        java.time.LocalDate startDate,

        @Param("endDate")
        java.time.LocalDate endDate
    );
}
