package com.novacrm.backend.service;

import com.novacrm.backend.dto.ContactRequest;
import com.novacrm.backend.dto.ContactResponse;
import com.novacrm.backend.model.Contact;
import com.novacrm.backend.model.Company;
import com.novacrm.backend.model.ContactStatus;
import com.novacrm.backend.repository.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository contactRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private OpportunityRepository opportunityRepository;

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private ContactService service;

    private Contact contact;
    private ContactRequest request;

    @BeforeEach
    void setUp() {
        contact = new Contact();
        contact.setFirstName("Sarah");
        contact.setLastName("Martin");
        contact.setEmail("sarah@example.com");
        contact.setStatus(ContactStatus.LEAD);

        request = new ContactRequest(
            "Sarah",
            "Martin",
            "sarah@example.com",
            "514-555-0100",
            null,
            null,
            "Developer",
            ContactStatus.CUSTOMER
        );
    }

    @Test
    void shouldReturnAllContacts() {
        when(contactRepository.findAll())
            .thenReturn(List.of(contact));

        List<ContactResponse> result =
            service.getAllContacts();

        assertEquals(1, result.size());
        assertEquals("Sarah", result.get(0).firstName());

        verify(contactRepository).findAll();
    }

    @Test
    void shouldReturnEmptyContactList() {
        when(contactRepository.findAll())
            .thenReturn(List.of());

        assertTrue(service.getAllContacts().isEmpty());
    }

    @Test
    void shouldReturnContactById() {
        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(contact));

        ContactResponse result =
            service.getContactById(1L);

        assertEquals("Sarah", result.firstName());
        assertEquals("Martin", result.lastName());
        assertEquals("sarah@example.com", result.email());
    }

    @Test
    void shouldThrow404WhenContactNotFound() {
        when(contactRepository.findById(99L))
            .thenReturn(Optional.empty());

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> service.getContactById(99L)
            );

        assertEquals(
            HttpStatus.NOT_FOUND,
            exception.getStatusCode()
        );
    }

    @Test
    void shouldCreateContact() {
        when(contactRepository.save(any(Contact.class)))
            .thenAnswer(invocation ->
                invocation.getArgument(0));

        ContactResponse result =
            service.createContact(request);

        assertEquals("Sarah", result.firstName());
        assertEquals("Martin", result.lastName());
        assertEquals(ContactStatus.CUSTOMER, result.status());

        verify(contactRepository).save(any(Contact.class));
    }

    @Test
    void shouldUpdateContact() {
        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(contact));

        when(contactRepository.save(contact))
            .thenReturn(contact);

        ContactResponse result =
            service.updateContact(1L, request);

        assertEquals(ContactStatus.CUSTOMER, result.status());
        assertEquals("Developer", result.jobTitle());

        verify(contactRepository).save(contact);
    }

    @Test
    void shouldDeleteContactWithoutDependencies() {
        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(contact));

        service.deleteContact(1L);

        verify(contactRepository).delete(contact);
    }

    @Test
    void shouldRejectDeletionWithOpportunities() {
        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(contact));

        when(opportunityRepository.existsByContact_Id(1L))
            .thenReturn(true);

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> service.deleteContact(1L)
            );

        assertEquals(
            HttpStatus.CONFLICT,
            exception.getStatusCode()
        );

        verify(contactRepository, never())
            .delete(any(Contact.class));
    }

    @Test
    void shouldRejectDeletionWithTasks() {
        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(contact));

        when(taskRepository.existsByContact_Id(1L))
            .thenReturn(true);

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> service.deleteContact(1L)
            );

        assertEquals(
            HttpStatus.CONFLICT,
            exception.getStatusCode()
        );

        verify(contactRepository, never())
            .delete(any(Contact.class));
    }

    @Test
    void shouldRejectUnknownCompany() {
        ContactRequest linkedRequest =
            new ContactRequest(
                "Sarah", "Martin",
                "sarah@example.com",
                null, null, 99L,
                null, ContactStatus.LEAD
            );

        when(companyRepository.findById(99L))
            .thenReturn(Optional.empty());

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> service.createContact(linkedRequest)
            );

        assertEquals(
            HttpStatus.NOT_FOUND,
            exception.getStatusCode()
        );

        verify(contactRepository, never())
            .save(any(Contact.class));
    }

    @Test
    void shouldCreateContactLinkedToCompany() {
        Company company = mock(Company.class);

        when(company.getId()).thenReturn(1L);
        when(company.getName()).thenReturn("Studio Nova");

        when(companyRepository.findById(1L))
            .thenReturn(Optional.of(company));

        when(contactRepository.save(any(Contact.class)))
            .thenAnswer(invocation ->
                invocation.getArgument(0));

        ContactRequest linkedRequest =
            new ContactRequest(
                "Sarah", "Martin",
                "sarah@example.com",
                null, null, 1L,
                null, ContactStatus.LEAD
            );

        ContactResponse result =
            service.createContact(linkedRequest);

        assertEquals(1L, result.companyId());
        assertEquals("Studio Nova", result.company());
    }

    @Test
    void shouldRejectCompanyChangeWithOpportunities() {
        Contact existing = mock(Contact.class);

        when(existing.getId()).thenReturn(1L);

        when(contactRepository.findById(1L))
            .thenReturn(Optional.of(existing));

        when(opportunityRepository
            .existsByContact_IdAndCompanyIsNotNull(1L))
            .thenReturn(true);

        ResponseStatusException exception =
            assertThrows(
                ResponseStatusException.class,
                () -> service.updateContact(1L, request)
            );

        assertEquals(
            HttpStatus.CONFLICT,
            exception.getStatusCode()
        );

        verify(contactRepository, never())
            .save(any(Contact.class));
    }
}
