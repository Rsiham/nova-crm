package com.novacrm.backend.service;

import com.novacrm.backend.dto.OpportunityRequest;
import com.novacrm.backend.dto.OpportunityResponse;
import com.novacrm.backend.model.*;
import com.novacrm.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@Transactional
public class OpportunityService {

    private final TaskRepository taskRepository;

    private final OpportunityRepository repository;
    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;

    public OpportunityService(
        OpportunityRepository repository,
        CompanyRepository companyRepository,
        ContactRepository contactRepository,
        TaskRepository taskRepository
    ) {
        this.taskRepository = taskRepository;
        this.repository = repository;
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
    }

    @Transactional(readOnly = true)
    public List<OpportunityResponse> getAllOpportunities() {
        return repository.findAll()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public OpportunityResponse getOpportunityById(Long id) {
        return toResponse(findOpportunity(id));
    }

    public OpportunityResponse createOpportunity(
        OpportunityRequest request
    ) {
        Opportunity opportunity = new Opportunity();
        applyRequest(opportunity, request);
        return toResponse(repository.saveAndFlush(opportunity));
    }

    public OpportunityResponse updateOpportunity(
        Long id,
        OpportunityRequest request
    ) {
        Opportunity opportunity = findOpportunity(id);
        applyRequest(opportunity, request);
        return toResponse(repository.saveAndFlush(opportunity));
    }

    public OpportunityResponse updateStage(
        Long id,
        OpportunityStage stage
    ) {
        Opportunity opportunity = findOpportunity(id);
        opportunity.setStage(stage);
        return toResponse(repository.saveAndFlush(opportunity));
    }

    public void deleteOpportunity(Long id) {
        Opportunity opportunity = findOpportunity(id);

        if (taskRepository.existsByOpportunity_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a opportunity with associated tasks"
            );
        }

        repository.delete(opportunity);
    }

    private Opportunity findOpportunity(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Opportunity not found"
            ));
    }

    private void applyRequest(
        Opportunity opportunity,
        OpportunityRequest request
    ) {
        if (opportunity.getId() != null) {
            Long currentCompanyId = opportunity.getCompany() == null
                ? null : opportunity.getCompany().getId();

            Long currentContactId = opportunity.getContact() == null
                ? null : opportunity.getContact().getId();

            boolean associationChanged =
                !java.util.Objects.equals(currentCompanyId, request.companyId())
                || !java.util.Objects.equals(currentContactId, request.contactId());

            if (associationChanged
                && taskRepository.existsByOpportunity_Id(opportunity.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Association change conflicts with associated tasks"
                );
            }
        }

        Company company = null;
        Contact contact = null;

        if (request.companyId() != null) {
            company = companyRepository
                .findById(request.companyId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Company not found"
                ));
        }

        if (request.contactId() != null) {
            contact = contactRepository
                .findById(request.contactId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Contact not found"
                ));
        }

        if (company != null && contact != null) {
            Company contactCompany = contact.getCompanyEntity();

            if (contactCompany == null ||
                !company.getId().equals(contactCompany.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Contact does not belong to the selected company"
                );
            }
        }

        opportunity.setTitle(request.title().trim());
        opportunity.setDescription(request.description());
        opportunity.setAmount(request.amount());
        opportunity.setStage(request.stage());
        opportunity.setCompany(company);
        opportunity.setContact(contact);
        opportunity.setExpectedCloseDate(
            request.expectedCloseDate()
        );
    }

    private OpportunityResponse toResponse(
        Opportunity opportunity
    ) {
        Company company = opportunity.getCompany();
        Contact contact = opportunity.getContact();

        return new OpportunityResponse(
            opportunity.getId(),
            opportunity.getTitle(),
            opportunity.getDescription(),
            opportunity.getAmount(),
            opportunity.getStage(),
            company != null ? company.getId() : null,
            company != null ? company.getName() : null,
            contact != null ? contact.getId() : null,
            contact != null
                ? contact.getFirstName() + " " + contact.getLastName()
                : null,
            opportunity.getExpectedCloseDate(),
            opportunity.getCreatedAt(),
            opportunity.getUpdatedAt()
        );
    }
}
