package com.citpl.employee.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.citpl.employee.dto.request.RoleRequest;
import com.citpl.employee.dto.response.RoleResponse;
import com.citpl.employee.response.ApiResponse;
import com.citpl.employee.service.RoleService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @PostMapping
    public ResponseEntity<ApiResponse<RoleResponse>> createRole(
            @Valid @RequestBody RoleRequest request) {
        return new ResponseEntity<>(
                new ApiResponse<>(201, "Role created successfully", roleService.createRole(request)),
                HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getAllRoles() {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Roles fetched successfully", roleService.getAllRoles()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoleResponse>> getRoleById(@PathVariable String id) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Role fetched successfully", roleService.getRoleById(id)));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getRolesByDepartment(
            @PathVariable String departmentId) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Roles fetched successfully",
                        roleService.getRolesByDepartment(departmentId)));
    }

    // ─── Employee count for this role (for edit confirm + delete guard) ───────
    @GetMapping("/{id}/employee-count")
    public ResponseEntity<ApiResponse<Long>> getEmployeeCount(@PathVariable String id) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Employee count fetched",
                        roleService.getEmployeeCountByRole(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RoleResponse>> updateRole(
            @PathVariable String id,
            @Valid @RequestBody RoleRequest request) {
        return ResponseEntity.ok(
                new ApiResponse<>(200, "Role updated successfully", roleService.updateRole(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteRole(@PathVariable String id) {
        roleService.deleteRole(id);
        return ResponseEntity.ok(new ApiResponse<>(200, "Role deleted successfully", null));
    }
}