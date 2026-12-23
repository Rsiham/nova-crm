package com.novacrm.backend.service;

import com.novacrm.backend.dto.TaskRequest;
import com.novacrm.backend.model.*;
import com.novacrm.backend.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock TaskRepository repository;
    @Mock CompanyRepository companyRepository;
    @Mock ContactRepository contactRepository;
    @Mock OpportunityRepository opportunityRepository;

    @InjectMocks TaskService service;

    @Test
    void shouldCreateTask() {
        var request = new TaskRequest(
            "  Call Sarah  ",
            "Discuss project",
            TaskStatus.PENDING,
            TaskPriority.HIGH,
            LocalDate.of(2027, 1, 15),
            null, null, null
        );

        when(repository.saveAndFlush(any(Task.class)))
            .thenAnswer(i -> i.getArgument(0));

        var result = service.createTask(request);

        assertEquals("Call Sarah", result.title());
        assertEquals(TaskStatus.PENDING, result.status());
        assertEquals(TaskPriority.HIGH, result.priority());
    }

    @Test
    void shouldCompleteTask() {
        Task task = new Task();
        task.setTitle("Call Sarah");
        task.setStatus(TaskStatus.PENDING);

        when(repository.findById(1L))
            .thenReturn(Optional.of(task));

        when(repository.saveAndFlush(task))
            .thenReturn(task);

        var result = service.updateStatus(
            1L, TaskStatus.COMPLETED
        );

        assertEquals(TaskStatus.COMPLETED, result.status());

        verify(repository).saveAndFlush(task);
    }

    @Test
    void shouldRejectUnknownTask() {
        when(repository.findById(99L))
            .thenReturn(Optional.empty());

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.getTaskById(99L)
        );

        assertEquals(HttpStatus.NOT_FOUND,
            exception.getStatusCode());
    }

    @Test
    void shouldRejectInconsistentCompanyAndContact() {
        when(companyRepository.findById(1L))
            .thenReturn(Optional.of(new Company()));

        when(contactRepository.findById(2L))
            .thenReturn(Optional.of(new Contact()));

        var request = new TaskRequest(
            "Call customer", null,
            TaskStatus.PENDING,
            TaskPriority.HIGH,
            null, 1L, 2L, null
        );

        var exception = assertThrows(
            ResponseStatusException.class,
            () -> service.createTask(request)
        );

        assertEquals(HttpStatus.BAD_REQUEST,
            exception.getStatusCode());

        verify(repository, never())
            .saveAndFlush(any(Task.class));
    }
}
