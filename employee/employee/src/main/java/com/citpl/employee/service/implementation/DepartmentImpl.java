package com.citpl.employee.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.citpl.employee.dto.request.DepartmentRequest;
import com.citpl.employee.dto.response.DepartmentResponse;
import com.citpl.employee.exception.DuplicateResourceException;
import com.citpl.employee.exception.ResourceNotFoundException;
import com.citpl.employee.model.Department;
import com.citpl.employee.model.Employee;
import com.citpl.employee.repository.DepartmentRepo;
import com.citpl.employee.repository.EmployeeRepo;
import com.citpl.employee.service.DepartmentService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DepartmentImpl implements DepartmentService {

    private static final Logger log = LoggerFactory.getLogger(DepartmentImpl.class);

    private final DepartmentRepo departmentRepo;
    private final EmployeeRepo employeeRepo;

    // ─── CREATE ───────────────────────────────────────────────────────────────
    @Override
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String trimmedName = request.getDepartmentName().trim();
        if (departmentRepo.existsByDepartmentName(trimmedName)) {
            throw new DuplicateResourceException(
                    "Department '" + trimmedName + "' already exists");
        }
        Department department = new Department();
        department.setDepartmentName(trimmedName);
        Department saved = departmentRepo.save(department);
        log.info("Created department: {}", saved.getDepartmentName());
        return mapToResponse(saved);
    }

    // ─── GET ALL ──────────────────────────────────────────────────────────────
    @Override
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepo.findByDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // ─── GET BY ID ────────────────────────────────────────────────────────────
    @Override
    public DepartmentResponse getDepartmentById(String id) {
        return mapToResponse(findActiveDepartment(id));
    }

    // ─── GET EMPLOYEE COUNT FOR DEPT ─────────────────────────────────────────
    @Override
    public long getEmployeeCountByDepartment(String id) {
        findActiveDepartment(id); // validate exists
        return employeeRepo.countByDepartmentId(id);
    }

    // ─── UPDATE — cascades name change to all employees ───────────────────────
    @Override
    public DepartmentResponse updateDepartment(String id, DepartmentRequest request) {
        Department department = findActiveDepartment(id);
        String trimmedName = request.getDepartmentName().trim();

        // Duplicate check — allow same name if it's this same department
        departmentRepo.findByDepartmentNameAndDeletedFalse(trimmedName)
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException(
                                "Department '" + trimmedName + "' already exists");
                    }
                });

        String oldName = department.getDepartmentName();
        department.setDepartmentName(trimmedName);
        Department updated = departmentRepo.save(department);

        // ── Cascade: update departmentName on all employees in this dept ──────
        if (!oldName.equals(trimmedName)) {
            List<Employee> employees = employeeRepo.findAllByDepartmentId(id);
            employees.forEach(e -> e.setDepartmentName(trimmedName));
            employeeRepo.saveAll(employees);
            log.info("Cascaded department name change from '{}' to '{}' for {} employees",
                    oldName, trimmedName, employees.size());
        }

        return mapToResponse(updated);
    }

    // ─── DELETE — blocked if employees are assigned ───────────────────────────
    @Override
    public void deleteDepartment(String id) {
        Department department = findActiveDepartment(id);

        long count = employeeRepo.countByDepartmentId(id);
        if (count > 0) {
            throw new IllegalArgumentException(
                    "Cannot delete department '" + department.getDepartmentName() +
                            "' — it is assigned to " + count + " employee" + (count > 1 ? "s" : "") + ".");
        }

        department.setDeleted(true);
        departmentRepo.save(department);
        log.info("Soft-deleted department: {}", department.getDepartmentName());
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────
    private Department findActiveDepartment(String id) {
        return departmentRepo.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + id));
    }

    private DepartmentResponse mapToResponse(Department department) {
        return DepartmentResponse.builder()
                .id(department.getId())
                .departmentName(department.getDepartmentName())
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
}