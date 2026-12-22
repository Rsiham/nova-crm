package com.novacrm.backend.service;

import com.novacrm.backend.dto.ContactRequest;
import com.novacrm.backend.dto.ContactResponse;
import com.novacrm.backend.model.Contact;
import com.novacrm.backend.model.ContactStatus;
import com.novacrm.backend.repository.ContactRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
@Transactional
public class ContactService {

    private final ContactRepository contactRepository;

    public ContactService(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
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
        contactRepository.delete(findContact(id));
    }

    private Contact findContact(Long id) {
        return contactRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Contact not found"));
    }

    private void applyRequest(Contact contact, ContactRequest request) {
        contact.setFirstName(request.firstName());
        contact.setLastName(request.lastName());
        contact.setEmail(request.email());
        contact.setPhone(request.phone());
        contact.setCompany(request.company());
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
            contact.getCompany(),
            contact.getJobTitle(),
            contact.getStatus(),
            contact.getCreatedAt()
        );
    }
}
