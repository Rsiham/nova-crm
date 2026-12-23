package com.novacrm.backend.service;

import com.novacrm.backend.dto.CompanyRequest;
import com.novacrm.backend.dto.CompanyResponse;
import com.novacrm.backend.model.Company;
import com.novacrm.backend.repository.CompanyRepository;
import com.novacrm.backend.repository.ContactRepository;

import com.novacrm.backend.repository.OpportunityRepository;
import com.novacrm.backend.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@Transactional
public class CompanyService {

    private final TaskRepository taskRepository;

    private final CompanyRepository repository;

    private final ContactRepository contactRepository;
    private final OpportunityRepository opportunityRepository;

    public CompanyService(
        CompanyRepository repository,
        ContactRepository contactRepository,
        OpportunityRepository opportunityRepository,
        TaskRepository taskRepository
    ) {
        this.taskRepository = taskRepository;
        this.repository = repository;
        this.contactRepository = contactRepository;
        this.opportunityRepository = opportunityRepository;
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> getAllCompanies() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CompanyResponse getCompanyById(Long id) {
        return toResponse(findCompany(id));
    }

    public CompanyResponse createCompany(CompanyRequest request) {
        Company company = new Company();
        updateFields(company, request);
        return toResponse(repository.save(company));
    }

    public CompanyResponse updateCompany(Long id, CompanyRequest request) {
        Company company = findCompany(id);
        updateFields(company, request);
        return toResponse(repository.save(company));
    }

    public void deleteCompany(Long id) {
        Company company = findCompany(id);
        if (contactRepository.existsByCompanyEntity_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a company with associated contacts"
            );
        }

        if (opportunityRepository.existsByCompany_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a company with associated opportunities"
            );
        }

        if (taskRepository.existsByCompany_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a company with associated tasks"
            );
        }

        repository.delete(company);
    }

    private Company findCompany(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Company not found"
                ));
    }

    private void updateFields(Company company, CompanyRequest request) {
        company.setName(request.name().trim());
        company.setIndustry(request.industry());
        company.setWebsite(request.website());
        company.setEmail(request.email());
        company.setPhone(request.phone());
        company.setAddress(request.address());
    }

    private CompanyResponse toResponse(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                company.getIndustry(),
                company.getWebsite(),
                company.getEmail(),
                company.getPhone(),
                company.getAddress(),
                company.getCreatedAt()
        );
    }
}
