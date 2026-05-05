package com.citpl.employee.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.citpl.employee.dto.request.RoleRequest;
import com.citpl.employee.dto.response.RoleResponse;
import com.citpl.employee.exception.DuplicateResourceException;
import com.citpl.employee.exception.ResourceNotFoundException;
import com.citpl.employee.model.Department;
import com.citpl.employee.model.Employee;
import com.citpl.employee.model.Role;
import com.citpl.employee.repository.DepartmentRepo;
import com.citpl.employee.repository.EmployeeRepo;
import com.citpl.employee.repository.RoleRepo;
import com.citpl.employee.service.RoleService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleImpl implements RoleService {

    private static final Logger log = LoggerFactory.getLogger(RoleImpl.class);

    private final RoleRepo       roleRepo;
    private final DepartmentRepo departmentRepo;
    private final EmployeeRepo   employeeRepo;

    // ─── CREATE ───────────────────────────────────────────────────────────────
    @Override
    public RoleResponse createRole(RoleRequest request) {
        Department dept = departmentRepo.findByIdAndDeletedFalse(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + request.getDepartmentId()));

        String trimmedRoleName = request.getRoleName().trim();

        if (roleRepo.existsByRoleNameAndDepartmentIdAndDeletedFalse(
                trimmedRoleName, request.getDepartmentId())) {
            throw new DuplicateResourceException(
                    "Role '" + trimmedRoleName + "' already exists in department '"
                    + dept.getDepartmentName() + "'");
        }

        Role role = new Role();
        role.setRoleName(trimmedRoleName);
        role.setDepartmentId(dept.getId());
        role.setDepartmentName(dept.getDepartmentName());

        Role saved = roleRepo.save(role);
        log.info("Created role '{}' in department '{}'", saved.getRoleName(), saved.getDepartmentName());
        return mapToResponse(saved);
    }

    // ─── GET ALL ──────────────────────────────────────────────────────────────
    @Override
    public List<RoleResponse> getAllRoles() {
        return roleRepo.findByDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY DEPARTMENT ────────────────────────────────────────────────────
    @Override
    public List<RoleResponse> getRolesByDepartment(String departmentId) {
        if (!departmentRepo.existsById(departmentId)) {
            throw new ResourceNotFoundException("Department not found with id: " + departmentId);
        }
        return roleRepo.findByDepartmentIdAndDeletedFalse(departmentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY ID ────────────────────────────────────────────────────────────
    @Override
    public RoleResponse getRoleById(String id) {
        return mapToResponse(findActiveRole(id));
    }

    // ─── GET EMPLOYEE COUNT FOR ROLE ──────────────────────────────────────────
    @Override
    public long getEmployeeCountByRole(String id) {
        findActiveRole(id); // validate exists
        return employeeRepo.countByRoleId(id);
    }

    // ─── UPDATE — cascades roleName change to all employees ───────────────────
    @Override
    public RoleResponse updateRole(String id, RoleRequest request) {
        Role role = findActiveRole(id);

        Department dept = departmentRepo.findByIdAndDeletedFalse(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + request.getDepartmentId()));

        String trimmedRoleName = request.getRoleName().trim();

        // Duplicate check — allow same name if it's this same role
        roleRepo.findByRoleNameAndDepartmentIdAndDeletedFalse(trimmedRoleName, request.getDepartmentId())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException(
                                "Role '" + trimmedRoleName + "' already exists in department '"
                                + dept.getDepartmentName() + "'");
                    }
                });

        String oldRoleName = role.getRoleName();
        role.setRoleName(trimmedRoleName);
        role.setDepartmentId(dept.getId());
        role.setDepartmentName(dept.getDepartmentName());
        Role updated = roleRepo.save(role);

        // ── Cascade: update roleName inside employee roleNames list ────────────
        if (!oldRoleName.equals(trimmedRoleName)) {
            List<Employee> employees = employeeRepo.findAllByRoleId(id);
            employees.forEach(e -> {
                List<String> names = e.getRoleNames();
                // find the index of this role's old name in roleIds, update at same index
                List<String> ids = e.getRoleIds();
                int idx = ids.indexOf(id);
                if (idx >= 0 && idx < names.size()) {
                    names.set(idx, trimmedRoleName);
                    e.setRoleNames(names);
                }
            });
            employeeRepo.saveAll(employees);
            log.info("Cascaded role name change '{}' -> '{}' for {} employees",
                    oldRoleName, trimmedRoleName, employees.size());
        }

        return mapToResponse(updated);
    }

    // ─── DELETE — blocked if role is assigned to employees ───────────────────
    @Override
    public void deleteRole(String id) {
        Role role = findActiveRole(id);

        long count = employeeRepo.countByRoleId(id);
        if (count > 0) {
            throw new IllegalArgumentException(
                    "Cannot delete role '" + role.getRoleName() +
                    "' — it is assigned to " + count + " employee" + (count > 1 ? "s" : "") + ".");
        }

        role.setDeleted(true);
        roleRepo.save(role);
        log.info("Soft-deleted role '{}' from department '{}'", role.getRoleName(), role.getDepartmentName());
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────
    private Role findActiveRole(String id) {
        return roleRepo.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));
    }

    private RoleResponse mapToResponse(Role role) {
        return RoleResponse.builder()
                .id(role.getId())
                .roleName(role.getRoleName())
                .departmentId(role.getDepartmentId())
                .departmentName(role.getDepartmentName())
                .createdAt(role.getCreatedAt())
                .updatedAt(role.getUpdatedAt())
                .build();
    }
}