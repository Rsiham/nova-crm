package com.novacrm.backend.controller;

import com.novacrm.backend.dto.OpportunityRequest;
import com.novacrm.backend.dto.OpportunityResponse;
import com.novacrm.backend.model.OpportunityStage;
import com.novacrm.backend.service.OpportunityService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/opportunities")
@CrossOrigin(origins = "http://localhost:5173")
public class OpportunityController {

    private final OpportunityService service;

    public OpportunityController(
        OpportunityService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<OpportunityResponse> getAll() {
        return service.getAllOpportunities();
    }

    @GetMapping("/{id}")
    public OpportunityResponse getById(
        @PathVariable Long id
    ) {
        return service.getOpportunityById(id);
    }

    @PostMapping
    public ResponseEntity<OpportunityResponse> create(
        @Valid @RequestBody OpportunityRequest request
    ) {
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(service.createOpportunity(request));
    }

    @PutMapping("/{id}")
    public OpportunityResponse update(
        @PathVariable Long id,
        @Valid @RequestBody OpportunityRequest request
    ) {
        return service.updateOpportunity(id, request);
    }

    public record StageRequest(
        @NotNull(message = "Stage is required")
        OpportunityStage stage
    ) {}

    @PatchMapping("/{id}/stage")
    public OpportunityResponse updateStage(
        @PathVariable Long id,
        @Valid @RequestBody StageRequest request
    ) {
        return service.updateStage(id, request.stage());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
        @PathVariable Long id
    ) {
        service.deleteOpportunity(id);
        return ResponseEntity.noContent().build();
    }
}
