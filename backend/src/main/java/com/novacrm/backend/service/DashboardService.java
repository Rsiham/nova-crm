package com.novacrm.backend.service;

import com.novacrm.backend.dto.DashboardResponse;
import com.novacrm.backend.dto.DashboardResponse.PipelineStageStats;
import com.novacrm.backend.model.OpportunityStage;
import com.novacrm.backend.model.TaskStatus;
import com.novacrm.backend.repository.ContactRepository;
import com.novacrm.backend.repository.CompanyRepository;
import com.novacrm.backend.repository.OpportunityRepository;
import com.novacrm.backend.repository.TaskRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final ContactRepository contactRepository;
    private final CompanyRepository companyRepository;
    private final OpportunityRepository opportunityRepository;
    private final TaskRepository taskRepository;

    public DashboardService(
        ContactRepository contactRepository,
        CompanyRepository companyRepository,
        OpportunityRepository opportunityRepository,
        TaskRepository taskRepository
    ) {
        this.contactRepository = contactRepository;
        this.companyRepository = companyRepository;
        this.opportunityRepository = opportunityRepository;
        this.taskRepository = taskRepository;
    }

    public DashboardResponse getDashboard() {

        List<OpportunityStage> closedStages = List.of(
            OpportunityStage.WON,
            OpportunityStage.LOST
        );

        List<PipelineStageStats> pipeline =
            Arrays.stream(OpportunityStage.values())
                .map(stage -> new PipelineStageStats(
                    stage,
                    opportunityRepository.countByStage(stage),
                    zeroIfNull(
                        opportunityRepository.sumAmountByStage(stage)
                    )
                ))
                .toList();

        return new DashboardResponse(
            contactRepository.count(),
            companyRepository.count(),
            opportunityRepository.count(),

            opportunityRepository.countByStageNotIn(closedStages),

            opportunityRepository.countByStage(OpportunityStage.WON),
            opportunityRepository.countByStage(OpportunityStage.LOST),

            zeroIfNull(
                opportunityRepository.sumAmountByStage(
                    OpportunityStage.WON
                )
            ),

            zeroIfNull(
                opportunityRepository.sumAmountByStageNotIn(closedStages)
            ),

            taskRepository.count(),
            taskRepository.countByStatus(TaskStatus.PENDING),
            taskRepository.countByStatus(TaskStatus.IN_PROGRESS),
            taskRepository.countByStatus(TaskStatus.COMPLETED),
            taskRepository.countByStatus(TaskStatus.CANCELLED),

            pipeline,
            getRecentActivities(),
            getUpcomingTasks()
        );
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private List<DashboardResponse.RecentActivity> getRecentActivities() {

        var activities =
            new java.util.ArrayList<DashboardResponse.RecentActivity>();

        contactRepository.findTop5ByOrderByCreatedAtDesc()
            .forEach(c -> activities.add(
                new DashboardResponse.RecentActivity(
                    c.getId(),
                    "CONTACT",
                    c.getFirstName() + " " + c.getLastName(),
                    c.getCreatedAt()
                )
            ));

        companyRepository.findTop5ByOrderByCreatedAtDesc()
            .forEach(c -> activities.add(
                new DashboardResponse.RecentActivity(
                    c.getId(),
                    "COMPANY",
                    c.getName(),
                    c.getCreatedAt()
                )
            ));

        opportunityRepository.findTop5ByOrderByCreatedAtDesc()
            .forEach(o -> activities.add(
                new DashboardResponse.RecentActivity(
                    o.getId(),
                    "OPPORTUNITY",
                    o.getTitle(),
                    o.getCreatedAt()
                )
            ));

        taskRepository.findTop5ByOrderByCreatedAtDesc()
            .forEach(t -> activities.add(
                new DashboardResponse.RecentActivity(
                    t.getId(),
                    "TASK",
                    t.getTitle(),
                    t.getCreatedAt()
                )
            ));

        return activities.stream()
            .sorted(java.util.Comparator.comparing(
                DashboardResponse.RecentActivity::createdAt
            ).reversed())
            .limit(5)
            .toList();
    }

    private List<DashboardResponse.UpcomingTask> getUpcomingTasks() {
        return taskRepository
            .findTop5ByStatusInAndDueDateIsNotNullOrderByDueDateAscIdAsc(
                List.of(TaskStatus.PENDING, TaskStatus.IN_PROGRESS)
            )
            .stream()
            .map(t -> new DashboardResponse.UpcomingTask(
                t.getId(),
                t.getTitle(),
                t.getDueDate(),
                t.getStatus(),
                t.getPriority()
            ))
            .toList();
    }
}
