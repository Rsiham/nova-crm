package com.novacrm.backend.repository;

import com.novacrm.backend.model.Task;
import com.novacrm.backend.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskRepository
        extends JpaRepository<Task, Long> {

    boolean existsByCompany_Id(Long companyId);

    boolean existsByContact_Id(Long contactId);

    boolean existsByOpportunity_Id(Long opportunityId);

    boolean existsByOpportunity_Contact_Id(Long contactId);

    long countByStatus(TaskStatus status);

    java.util.List<Task> findTop5ByOrderByCreatedAtDesc();

    java.util.List<Task> findTop5ByStatusInAndDueDateIsNotNullOrderByDueDateAscIdAsc(
        java.util.Collection<TaskStatus> statuses
    );
}
