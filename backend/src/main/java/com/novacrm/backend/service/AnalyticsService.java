package com.novacrm.backend.service;

import com.novacrm.backend.dto.AnalyticsResponse;
import com.novacrm.backend.dto.AnalyticsResponse.Distribution;
import com.novacrm.backend.model.ContactStatus;
import com.novacrm.backend.repository.ContactRepository;
import com.novacrm.backend.repository.CompanyRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.List;
import java.util.TreeMap;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import com.novacrm.backend.model.OpportunityStage;
import com.novacrm.backend.repository.OpportunityRepository;
import com.novacrm.backend.dto.AnalyticsResponse.MonthlyForecast;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final DashboardService dashboardService;
    private final ContactRepository contactRepository;
    private final CompanyRepository companyRepository;
    private final OpportunityRepository opportunityRepository;

    public AnalyticsService(
        DashboardService dashboardService,
        ContactRepository contactRepository,
        CompanyRepository companyRepository,
        OpportunityRepository opportunityRepository
    ) {
        this.dashboardService = dashboardService;
        this.contactRepository = contactRepository;
        this.companyRepository = companyRepository;
        this.opportunityRepository = opportunityRepository;
    }

    public AnalyticsResponse getAnalytics() {

        var dashboard = dashboardService.getDashboard();

        long customers = contactRepository.countByStatus(
            ContactStatus.CUSTOMER
        );

        long closedDeals =
            dashboard.wonDeals() + dashboard.lostDeals();

        var contactDistribution =
            Arrays.stream(ContactStatus.values())
                .map(status -> new Distribution(
                    status.name(),
                    contactRepository.countByStatus(status)
                ))
                .toList();

        var dealDistribution = List.of(
            new Distribution("OPEN", dashboard.openDeals()),
            new Distribution("WON", dashboard.wonDeals()),
            new Distribution("LOST", dashboard.lostDeals())
        );

        var taskDistribution = List.of(
            new Distribution("PENDING", dashboard.pendingTasks()),
            new Distribution("IN_PROGRESS", dashboard.inProgressTasks()),
            new Distribution("COMPLETED", dashboard.completedTasks()),
            new Distribution("CANCELLED", dashboard.cancelledTasks())
        );

        var industries = new TreeMap<String, Long>();

        for (Object[] row : companyRepository.countByIndustryGrouped()) {
            String label = row[0] == null
                ? "Unspecified"
                : row[0].toString().trim();

            if (label.isBlank()) {
                label = "Unspecified";
            }

            industries.merge(
                label,
                ((Number) row[1]).longValue(),
                Long::sum
            );
        }

        var industryDistribution = industries.entrySet()
            .stream()
            .map(entry -> new Distribution(
                entry.getKey(),
                entry.getValue()
            ))
            .toList();

        return new AnalyticsResponse(
            percentage(dashboard.wonDeals(), closedDeals),

            average(
                dashboard.wonRevenue(),
                dashboard.wonDeals()
            ),

            percentage(customers, dashboard.totalContacts()),

            percentage(
                dashboard.completedTasks(),
                dashboard.totalTasks()
            ),

            dashboard.totalContacts(),
            dashboard.totalCompanies(),
            dashboard.totalOpportunities(),
            dashboard.wonRevenue(),
            dashboard.pipelineValue(),
            contactDistribution,
            dealDistribution,
            industryDistribution,
            taskDistribution,
            getSalesForecast()
        );
    }

    private BigDecimal percentage(long part, long total) {
        if (total == 0) {
            return BigDecimal.ZERO;
        }

        return BigDecimal.valueOf(part)
            .multiply(BigDecimal.valueOf(100))
            .divide(
                BigDecimal.valueOf(total),
                2,
                RoundingMode.HALF_UP
            );
    }

    private BigDecimal average(BigDecimal amount, long count) {
        if (count == 0) {
            return BigDecimal.ZERO;
        }

        return amount.divide(
            BigDecimal.valueOf(count),
            2,
            RoundingMode.HALF_UP
        );
    }

    private List<MonthlyForecast> getSalesForecast() {

        YearMonth start = YearMonth.now().plusMonths(1);
        YearMonth end = start.plusMonths(6);

        var rows = opportunityRepository.findSalesForecast(
            List.of(
                OpportunityStage.WON,
                OpportunityStage.LOST
            ),
            start.atDay(1),
            end.atDay(1)
        );

        var grouped = new HashMap<YearMonth, MonthlyForecast>();

        for (Object[] row : rows) {

            YearMonth month = YearMonth.of(
                ((Number) row[0]).intValue(),
                ((Number) row[1]).intValue()
            );

            grouped.put(
                month,
                new MonthlyForecast(
                    month.toString(),
                    (BigDecimal) row[2],
                    ((Number) row[3]).longValue()
                )
            );
        }

        var result = new ArrayList<MonthlyForecast>();

        for (int i = 0; i < 6; i++) {

            YearMonth month = start.plusMonths(i);

            result.add(
                grouped.getOrDefault(
                    month,
                    new MonthlyForecast(
                        month.toString(),
                        BigDecimal.ZERO,
                        0
                    )
                )
            );
        }

        return result;
    }
}
