package com.citpl.employee.controller;

import com.citpl.employee.dto.request.HierarchyRequest;
import com.citpl.employee.dto.response.HierarchyResponse;
import com.citpl.employee.service.HierarchyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/hierarchy")
@RequiredArgsConstructor
public class HierarchyController {

    private final HierarchyService hierarchyService;

    // ──────────────────────────────
    //  POST  /api/v1/hierarchy
    // ──────────────────────────────
    @PostMapping
    public ResponseEntity<HierarchyResponse> create(
            @Valid @RequestBody HierarchyRequest request) {
        log.info("POST /api/v1/hierarchy - employeeId: {}", request.getEmployeeId());
        HierarchyResponse response = hierarchyService.createHierarchy(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ────────────────────────────────
    //  PUT  /api/v1/hierarchy/{id}
    // ────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<HierarchyResponse> update(
            @PathVariable String id,
            @Valid @RequestBody HierarchyRequest request) {
        log.info("PUT /api/v1/hierarchy/{}", id);
        return ResponseEntity.ok(hierarchyService.updateHierarchy(id, request));
    }

    // ────────────────────────────────
    //  GET  /api/v1/hierarchy/{id}
    // ────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<HierarchyResponse> getById(@PathVariable String id) {
        log.info("GET /api/v1/hierarchy/{}", id);
        return ResponseEntity.ok(hierarchyService.getHierarchyById(id));
    }

    // ─────────────────────────────────────────────
    //  GET  /api/v1/hierarchy/employee/{employeeId}
    // ─────────────────────────────────────────────
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<HierarchyResponse> getByEmployeeId(
            @PathVariable String employeeId) {
        log.info("GET /api/v1/hierarchy/employee/{}", employeeId);
        return ResponseEntity.ok(hierarchyService.getHierarchyByEmployeeId(employeeId));
    }

    // ─────────────────────────────────────────────
    //  GET  /api/v1/hierarchy/top-level
    // ─────────────────────────────────────────────
    @GetMapping("/top-level")
    public ResponseEntity<List<HierarchyResponse>> getTopLevel() {
        log.info("GET /api/v1/hierarchy/top-level");
        return ResponseEntity.ok(hierarchyService.getAllTopLevel());
    }

    // ─────────────────────────────────────────────
    //  GET  /api/v1/hierarchy/subordinates/{managerId}
    // ─────────────────────────────────────────────
    @GetMapping("/subordinates/{managerId}")
    public ResponseEntity<List<HierarchyResponse>> getSubordinates(
            @PathVariable String managerId) {
        log.info("GET /api/v1/hierarchy/subordinates/{}", managerId);
        return ResponseEntity.ok(hierarchyService.getSubordinates(managerId));
    }

    // ─────────────────────────────────────────────
    //  GET  /api/v1/hierarchy/tree/{managerId}
    // ─────────────────────────────────────────────
    @GetMapping("/tree/{managerId}")
    public ResponseEntity<HierarchyResponse> getFullTree(
            @PathVariable String managerId) {
        log.info("GET /api/v1/hierarchy/tree/{}", managerId);
        return ResponseEntity.ok(hierarchyService.getFullTree(managerId));
    }

    // ─────────────────────────────────────────────
    //  DELETE  /api/v1/hierarchy/{id}
    // ─────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        log.info("DELETE /api/v1/hierarchy/{}", id);
        hierarchyService.deleteHierarchy(id);
        return ResponseEntity.noContent().build();
    }
}