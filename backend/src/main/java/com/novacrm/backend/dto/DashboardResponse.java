package com.novacrm.backend.dto;

import com.novacrm.backend.model.OpportunityStage;
import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
    long totalContacts,
    long totalCompanies,
    long totalOpportunities,
    long openDeals,
    long wonDeals,
    long lostDeals,
    BigDecimal wonRevenue,
    BigDecimal pipelineValue,
    long totalTasks,
    long pendingTasks,
    long inProgressTasks,
    long completedTasks,
    long cancelledTasks,
    List<PipelineStageStats> pipeline,
    List<RecentActivity> recentActivities,
    List<UpcomingTask> upcomingTasks
) {
    public record PipelineStageStats(
        OpportunityStage stage,
        long count,
        BigDecimal amount
    ) {}

    public record RecentActivity(
        Long id,
        String type,
        String title,
        java.time.LocalDateTime createdAt
    ) {}

    public record UpcomingTask(
        Long id,
        String title,
        java.time.LocalDate dueDate,
        com.novacrm.backend.model.TaskStatus status,
        com.novacrm.backend.model.TaskPriority priority
    ) {}
}
