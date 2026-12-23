package com.novacrm.backend.service;

import com.novacrm.backend.dto.OpportunityRequest;
import com.novacrm.backend.model.*;
import com.novacrm.backend.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OpportunityServiceTest {

    @Mock OpportunityRepository repository;
    @Mock CompanyRepository companyRepository;
    @Mock ContactRepository contactRepository;
    @Mock TaskRepository taskRepository;

    @InjectMocks OpportunityService service;

    @Test
    void shouldCreateOpportunity() {
        var request = new OpportunityRequest(
            "Website redesign",
            "New website",
            new BigDecimal("5000.00"),
            OpportunityStage.NEW,
            null, null, null
        );

        when(repository.saveAndFlush(any(Opportunity.class)))
            .thenAnswer(i -> i.getArgument(0));

        var result = service.createOpportunity(request);

        assertEquals("Website redesign", result.title());
        assertEquals(new BigDecimal("5000.00"), result.amount());
        assertEquals(OpportunityStage.NEW, result.stage());
    }

    @Test
    void shouldUpdateStageToWon() {
        Opportunity opportunity = new Opportunity();

        opportunity.setTitle("Mobile application");
        opportunity.setStage(OpportunityStage.QUALIFIED);

        when(repository.findById(1L))
            .thenReturn(Optional.of(opportunity));

        when(repository.saveAndFlush(opportunity))
            .thenReturn(opportunity);

        var result = service.updateStage(
            1L, OpportunityStage.WON
        );

        assertEquals(OpportunityStage.WON, result.stage());
    }

    @Test
    void shouldRejectInconsistentCompanyAndContact() {
        Company company = new Company();
        Contact contact = new Contact();

        when(companyRepository.findById(1L))
            .thenReturn(Optional.of(company));

        when(contactRepository.findById(2L))
            .thenReturn(Optional.of(contact));

        var request = new OpportunityRequest(
            "New project", null,
            new BigDecimal("1000.00"),
            OpportunityStage.NEW,
            1L, 2L, null
        );

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.createOpportunity(request)
        );

        assertEquals(HttpStatus.BAD_REQUEST,
            exception.getStatusCode());

        verify(repository, never())
            .saveAndFlush(any(Opportunity.class));
    }

    @Test
    void shouldRejectDeletionWithTasks() {
        when(repository.findById(1L))
            .thenReturn(Optional.of(new Opportunity()));

        when(taskRepository.existsByOpportunity_Id(1L))
            .thenReturn(true);

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.deleteOpportunity(1L)
        );

        assertEquals(HttpStatus.CONFLICT,
            exception.getStatusCode());

        verify(repository, never())
            .delete(any(Opportunity.class));
    }
}
