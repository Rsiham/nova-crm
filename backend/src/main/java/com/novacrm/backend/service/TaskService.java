package com.novacrm.backend.service;

import com.novacrm.backend.dto.TaskRequest;
import com.novacrm.backend.dto.TaskResponse;
import com.novacrm.backend.model.*;
import com.novacrm.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class TaskService {

    private final TaskRepository repository;
    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final OpportunityRepository opportunityRepository;

    public TaskService(
        TaskRepository repository,
        CompanyRepository companyRepository,
        ContactRepository contactRepository,
        OpportunityRepository opportunityRepository
    ) {
        this.repository = repository;
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.opportunityRepository = opportunityRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks() {
        return repository.findAll()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long id) {
        return toResponse(findTask(id));
    }

    public TaskResponse createTask(TaskRequest request) {
        Task task = new Task();
        applyRequest(task, request);
        return toResponse(repository.saveAndFlush(task));
    }

    public TaskResponse updateTask(Long id, TaskRequest request) {
        Task task = findTask(id);
        applyRequest(task, request);
        return toResponse(repository.saveAndFlush(task));
    }

    public TaskResponse updateStatus(Long id, TaskStatus status) {
        Task task = findTask(id);
        task.setStatus(status);
        return toResponse(repository.saveAndFlush(task));
    }

    public void deleteTask(Long id) {
        repository.delete(findTask(id));
    }

    private Task findTask(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"));
    }

    private void applyRequest(Task task, TaskRequest request) {

        Company company = request.companyId() == null
            ? null
            : companyRepository.findById(request.companyId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Company not found"));

        Contact contact = request.contactId() == null
            ? null
            : contactRepository.findById(request.contactId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Contact not found"));

        Opportunity opportunity = request.opportunityId() == null
            ? null
            : opportunityRepository.findById(request.opportunityId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Opportunity not found"));

        if (company != null && contact != null &&
            (contact.getCompanyEntity() == null ||
            !Objects.equals(
                contact.getCompanyEntity().getId(),
                company.getId()))) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Contact does not belong to the selected company");
        }

        if (opportunity != null) {

            if (company != null &&
                opportunity.getCompany() != null &&
                !Objects.equals(
                    company.getId(),
                    opportunity.getCompany().getId())) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Opportunity belongs to another company");
            }

            if (contact != null &&
                opportunity.getContact() != null &&
                !Objects.equals(
                    contact.getId(),
                    opportunity.getContact().getId())) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Opportunity belongs to another contact");
            }

            if (contact != null &&
                opportunity.getCompany() != null &&
                (contact.getCompanyEntity() == null ||
                !Objects.equals(
                    contact.getCompanyEntity().getId(),
                    opportunity.getCompany().getId()))) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Contact and opportunity companies do not match");
            }

            if (company != null &&
                opportunity.getContact() != null &&
                (opportunity.getContact().getCompanyEntity() == null ||
                !Objects.equals(
                    company.getId(),
                    opportunity.getContact()
                        .getCompanyEntity().getId()))) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Company and opportunity contact do not match");
            }
        }

        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setStatus(request.status());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        task.setCompany(company);
        task.setContact(contact);
        task.setOpportunity(opportunity);
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
            task.getId(),
            task.getTitle(),
            task.getDescription(),
            task.getStatus(),
            task.getPriority(),
            task.getDueDate(),

            task.getCompany() != null
                ? task.getCompany().getId() : null,

            task.getCompany() != null
                ? task.getCompany().getName() : null,

            task.getContact() != null
                ? task.getContact().getId() : null,

            task.getContact() != null
                ? task.getContact().getFirstName() + " " +
                  task.getContact().getLastName() : null,

            task.getOpportunity() != null
                ? task.getOpportunity().getId() : null,

            task.getOpportunity() != null
                ? task.getOpportunity().getTitle() : null,

            task.getCreatedAt(),
            task.getUpdatedAt(),
            task.getCompletedAt()
        );
    }
}
