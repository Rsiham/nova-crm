package com.novacrm.backend.service;

import com.novacrm.backend.dto.ContactRequest;
import com.novacrm.backend.dto.ContactResponse;
import com.novacrm.backend.model.Contact;
import com.novacrm.backend.model.Company;
import com.novacrm.backend.repository.CompanyRepository;
import com.novacrm.backend.model.ContactStatus;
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
public class ContactService {

    private final TaskRepository taskRepository;

    private final ContactRepository contactRepository;
    private final OpportunityRepository opportunityRepository;

    private final CompanyRepository companyRepository;

    public ContactService(
        ContactRepository contactRepository,
        CompanyRepository companyRepository,
        OpportunityRepository opportunityRepository,
        TaskRepository taskRepository
    ) {
        this.taskRepository = taskRepository;
        this.contactRepository = contactRepository;
        this.opportunityRepository = opportunityRepository;
        this.companyRepository = companyRepository;
    }

    @Transactional(readOnly = true)
    public List<ContactResponse> getAllContacts() {
        return contactRepository.findAll()
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public ContactResponse getContactById(Long id) {
        return toResponse(findContact(id));
    }

    public ContactResponse createContact(ContactRequest request) {
        Contact contact = new Contact();
        applyRequest(contact, request);
        return toResponse(contactRepository.save(contact));
    }

    public ContactResponse updateContact(Long id, ContactRequest request) {
        Contact contact = findContact(id);
        applyRequest(contact, request);
        return toResponse(contactRepository.save(contact));
    }

    public void deleteContact(Long id) {
        Contact contact = findContact(id);

        if (opportunityRepository.existsByContact_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a contact with associated opportunities"
            );
        }

        if (taskRepository.existsByContact_Id(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cannot delete a contact with associated tasks"
            );
        }

        contactRepository.delete(contact);
    }

    private Contact findContact(Long id) {
        return contactRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Contact not found"));
    }

    private void applyRequest(Contact contact, ContactRequest request) {
        if (contact.getId() != null) {
            Long currentCompanyId = contact.getCompanyEntity() == null
                ? null : contact.getCompanyEntity().getId();

            if (!java.util.Objects.equals(currentCompanyId, request.companyId())
                && (taskRepository.existsByContact_Id(contact.getId())
                || taskRepository.existsByOpportunity_Contact_Id(contact.getId()))) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Company change conflicts with associated tasks"
                );
            }
        }


        if (contact.getId() != null) {
            Long companyId = request.companyId();

            boolean conflict = companyId == null
                ? opportunityRepository
                    .existsByContact_IdAndCompanyIsNotNull(contact.getId())
                : opportunityRepository
                    .existsByContact_IdAndCompanyIsNotNullAndCompany_IdNot(
                        contact.getId(), companyId);

            if (conflict) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Company change conflicts with associated opportunities"
                );
            }
        }

        contact.setFirstName(request.firstName());
        contact.setLastName(request.lastName());
        contact.setEmail(request.email());
        contact.setPhone(request.phone());
        if (request.companyId() != null) {
            Company company = companyRepository
                .findById(request.companyId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Company not found"));

            contact.setCompanyEntity(company);
            contact.setCompany(company.getName());
        } else {
            contact.setCompanyEntity(null);
            contact.setCompany(request.company());
        }
        contact.setJobTitle(request.jobTitle());

        if (request.status() != null) {
            contact.setStatus(request.status());
        } else if (contact.getStatus() == null) {
            contact.setStatus(ContactStatus.LEAD);
        }
    }

    private ContactResponse toResponse(Contact contact) {
        return new ContactResponse(
            contact.getId(),
            contact.getFirstName(),
            contact.getLastName(),
            contact.getEmail(),
            contact.getPhone(),
            contact.getCompanyEntity() != null
                ? contact.getCompanyEntity().getName()
                : contact.getCompany(),
            contact.getCompanyEntity() != null
                ? contact.getCompanyEntity().getId()
                : null,
            contact.getJobTitle(),
            contact.getStatus(),
            contact.getCreatedAt()
        );
    }
}
