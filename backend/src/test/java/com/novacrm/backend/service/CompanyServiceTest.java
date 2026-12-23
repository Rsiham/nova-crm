package com.novacrm.backend.service;

import com.novacrm.backend.dto.CompanyRequest;
import com.novacrm.backend.model.Company;
import com.novacrm.backend.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CompanyServiceTest {

    @Mock CompanyRepository repository;
    @Mock ContactRepository contactRepository;
    @Mock OpportunityRepository opportunityRepository;
    @Mock TaskRepository taskRepository;

    @InjectMocks CompanyService service;

    @Test
    void shouldCreateCompany() {
        CompanyRequest request = new CompanyRequest(
            "Studio Nova", "Technology",
            "https://example.com",
            "contact@example.com",
            null, "Montreal"
        );

        when(repository.save(any(Company.class)))
            .thenAnswer(i -> i.getArgument(0));

        var result = service.createCompany(request);

        assertEquals("Studio Nova", result.name());
        assertEquals("Technology", result.industry());
    }

    @Test
    void shouldRejectUnknownCompany() {
        when(repository.findById(99L))
            .thenReturn(Optional.empty());

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.getCompanyById(99L)
        );

        assertEquals(HttpStatus.NOT_FOUND,
            exception.getStatusCode());
    }

    @Test
    void shouldDeleteCompanyWithoutDependencies() {
        Company company = new Company();

        when(repository.findById(1L))
            .thenReturn(Optional.of(company));

        service.deleteCompany(1L);

        verify(repository).delete(company);
    }

    @Test
    void shouldRejectDeletionWithContacts() {
        when(repository.findById(1L))
            .thenReturn(Optional.of(new Company()));

        when(contactRepository.existsByCompanyEntity_Id(1L))
            .thenReturn(true);

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.deleteCompany(1L)
        );

        assertEquals(HttpStatus.CONFLICT,
            exception.getStatusCode());

        verify(repository, never())
            .delete(any(Company.class));
    }
}
