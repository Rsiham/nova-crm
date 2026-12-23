package com.novacrm.backend.controller;

import com.novacrm.backend.dto.TaskRequest;
import com.novacrm.backend.dto.TaskResponse;
import com.novacrm.backend.model.TaskStatus;
import com.novacrm.backend.service.TaskService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskResponse> getAllTasks() {
        return service.getAllTasks();
    }

    @GetMapping("/{id}")
    public TaskResponse getTaskById(@PathVariable Long id) {
        return service.getTaskById(id);
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
        @Valid @RequestBody TaskRequest request
    ) {
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(service.createTask(request));
    }

    @PutMapping("/{id}")
    public TaskResponse updateTask(
        @PathVariable Long id,
        @Valid @RequestBody TaskRequest request
    ) {
        return service.updateTask(id, request);
    }

    @PatchMapping("/{id}/status")
    public TaskResponse updateStatus(
        @PathVariable Long id,
        @Valid @RequestBody StatusRequest request
    ) {
        return service.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
        @PathVariable Long id
    ) {
        service.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    public record StatusRequest(
        @NotNull(message = "Status is required")
        TaskStatus status
    ) {}
}
