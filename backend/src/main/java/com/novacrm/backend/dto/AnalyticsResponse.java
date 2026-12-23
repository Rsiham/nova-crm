package com.novacrm.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record AnalyticsResponse(
    BigDecimal winRate,
    BigDecimal averageWonDeal,
    BigDecimal customerRate,
    BigDecimal taskCompletionRate,
    long totalContacts,
    long totalCompanies,
    long totalOpportunities,
    BigDecimal totalWonRevenue,
    BigDecimal openPipelineValue,
    List<Distribution> contactDistribution,
    List<Distribution> dealDistribution,
    List<Distribution> industryDistribution,
    List<Distribution> taskDistribution,
    List<MonthlyForecast> salesForecast
) {
    public record Distribution(
        String label,
        long count
    ) {}

    public record MonthlyForecast(
        String month,
        BigDecimal amount,
        long count
    ) {}
}
