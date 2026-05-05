package com.citpl.employee.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import com.citpl.employee.dto.request.EmployeeRequest;
import com.citpl.employee.dto.response.EmployeeDetailsResponse;
import com.citpl.employee.dto.response.EmployeeListResponse;
import com.citpl.employee.exception.ResourceNotFoundException;
import com.citpl.employee.model.Department;
import com.citpl.employee.model.Employee;
import com.citpl.employee.model.Employee.EmployeeStatus;
import com.citpl.employee.model.EmpDocument;
import com.citpl.employee.model.Role;
import com.citpl.employee.repository.DepartmentRepo;
import com.citpl.employee.repository.DocumentRepo;
import com.citpl.employee.repository.EmployeeRepo;
import com.citpl.employee.repository.RoleRepo;
import com.citpl.employee.service.EmployeeService;
import com.citpl.employee.utils.EmployeeMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmployeeImpl implements EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeImpl.class);

    private final EmployeeRepo employeeRepo;
    private final DocumentRepo documentRepo;
    private final DepartmentRepo departmentRepo;
    private final RoleRepo roleRepo;
    private final MongoTemplate mongoTemplate;

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @Override
    public EmployeeDetailsResponse createEmployee(EmployeeRequest request) {

        // Validate department exists and is not deleted
        Department department = departmentRepo.findByIdAndDeletedFalse(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + request.getDepartmentId()));

        // Validate each role — must exist and must belong to the selected department
        List<Role> roles = request.getRoleIds().stream()
                .map(roleId -> {
                    Role role = roleRepo.findByIdAndDeletedFalse(roleId)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "Role not found with id: " + roleId));
                    if (!role.getDepartmentId().equals(request.getDepartmentId())) {
                        throw new IllegalArgumentException(
                                "Role '" + role.getRoleName() +
                                "' does not belong to department '" +
                                department.getDepartmentName() + "'");
                    }
                    return role;
                })
                .collect(Collectors.toList());

        // Extract role names as List<String>
        List<String> roleNames = roles.stream()
                .map(Role::getRoleName)
                .collect(Collectors.toList());

        // Build entity
        Employee employee = EmployeeMapper.toEntity(request,
                department.getDepartmentName(), roleNames);

        // Generate auto employeeId (EMP001, EMP002, ...)
        employee.setEmployeeId(generateEmployeeId());

        Employee saved = employeeRepo.save(employee);
        log.info("Created employee: {}", saved.getEmployeeId());

        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(saved.getId());
        return EmployeeMapper.toDetailsResponse(saved, docs);
    }

    // ─── GET ALL (Infinite Scroll) ─────

    @Override
    public Page<EmployeeListResponse> getAllEmployees(
            String keyword,
            String departmentId,
            String roleId,
            EmployeeStatus status,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        Sort sort;
        if (sortBy != null && !sortBy.isBlank()) {
            sort = "desc".equalsIgnoreCase(sortDir)
                    ? Sort.by(Sort.Order.desc(sortBy))
                    : Sort.by(Sort.Order.asc(sortBy));
        } else {
            sort = Sort.by(Sort.Order.desc("createdAt"));
        }

        PageRequest pageRequest = PageRequest.of(page, size, sort);

        if (keyword != null && !keyword.isBlank()) {
            if (status != null) {
                return employeeRepo.searchByKeywordAndStatus(keyword, status, pageRequest)
                        .map(EmployeeMapper::toListResponse);
            }
            return employeeRepo.searchByKeyword(keyword, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }

        if (departmentId != null && !departmentId.isBlank() && status != null) {
            return employeeRepo.findByDeletedFalseAndDepartmentIdAndStatus(departmentId, status, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }
        if (roleId != null && !roleId.isBlank() && status != null) {
            return employeeRepo.findByDeletedFalseAndRoleIdAndStatus(roleId, status, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }
        if (departmentId != null && !departmentId.isBlank()) {
            return employeeRepo.findByDeletedFalseAndDepartmentId(departmentId, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }
        if (roleId != null && !roleId.isBlank()) {
            return employeeRepo.findByDeletedFalseAndRoleId(roleId, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }
        if (status != null) {
            return employeeRepo.findByDeletedFalseAndStatus(status, pageRequest)
                    .map(EmployeeMapper::toListResponse);
        }

        return employeeRepo.findByDeletedFalse(pageRequest)
                .map(EmployeeMapper::toListResponse);
    }

    // ─── GET BY ID ────────────────────────────────────────────────────────────

    @Override
    public EmployeeDetailsResponse getEmployeeById(String id) {
        Employee employee = findActiveEmployee(id);
        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(id);
        return EmployeeMapper.toDetailsResponse(employee, docs);
    }

    // ─── UPDATE ───────────────────────────────────────────────────────────────

    @Override
    public EmployeeDetailsResponse updateEmployee(String id, EmployeeRequest request) {
        Employee employee = findActiveEmployee(id);

        // Validate department
        Department department = departmentRepo.findByIdAndDeletedFalse(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Department not found with id: " + request.getDepartmentId()));

        // Validate each role — must exist and must belong to the selected department
        List<Role> roles = request.getRoleIds().stream()
                .map(roleId -> {
                    Role role = roleRepo.findByIdAndDeletedFalse(roleId)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "Role not found with id: " + roleId));
                    if (!role.getDepartmentId().equals(request.getDepartmentId())) {
                        throw new IllegalArgumentException(
                                "Role '" + role.getRoleName() +
                                "' does not belong to department '" +
                                department.getDepartmentName() + "'");
                    }
                    return role;
                })
                .collect(Collectors.toList());

        // Extract role names as List<String>
        List<String> roleNames = roles.stream()
                .map(Role::getRoleName)
                .collect(Collectors.toList());

        EmployeeMapper.updateEntityFromRequest(request, employee,
                department.getDepartmentName(), roleNames);

        Employee updated = employeeRepo.save(employee);
        log.info("Updated employee: {}", updated.getEmployeeId());

        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(id);
        return EmployeeMapper.toDetailsResponse(updated, docs);
    }

    // ─── PATCH STATUS ─────────────────────────────────────────────────────────

    @Override
    public EmployeeDetailsResponse updateStatus(String id, EmployeeStatus status) {
        Employee employee = findActiveEmployee(id);
        employee.setStatus(status);
        Employee updated = employeeRepo.save(employee);
        log.info("Updated status for employee {} to {}", updated.getEmployeeId(), status);

        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(id);
        return EmployeeMapper.toDetailsResponse(updated, docs);
    }

    // ─── PATCH SALARY ─────────────────────────────────────────────────────────

    @Override
    public EmployeeDetailsResponse updateSalary(String id, Double salary) {
        Employee employee = findActiveEmployee(id);
        employee.setSalary(salary);
        Employee updated = employeeRepo.save(employee);
        log.info("Updated salary for employee {} to {}", updated.getEmployeeId(), salary);

        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(id);
        return EmployeeMapper.toDetailsResponse(updated, docs);
    }

    // ─── SOFT DELETE ──────────────────────────────────────────────────────────

    @Override
    public void softDeleteEmployee(String id) {
        Employee employee = findActiveEmployee(id);
        employee.setDeleted(true);
        employeeRepo.save(employee);
        log.info("Soft-deleted employee: {}", employee.getEmployeeId());
    }

    // ─── HARD DELETE ──────────────────────────────────────────────────────────

    @Override
    public void hardDeleteEmployee(String id) {
        if (!employeeRepo.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        List<EmpDocument> docs = documentRepo.findByEmployeeIdAndDeletedFalse(id);
        documentRepo.deleteAll(docs);
        employeeRepo.deleteById(id);
        log.info("Hard-deleted employee with id: {}", id);
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────────────────────

    private Employee findActiveEmployee(String id) {
        return employeeRepo.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee not found with id: " + id));
    }

    private String generateEmployeeId() {
        Query query = new Query();
        query.fields().include("employeeId");
        query.with(Sort.by(Sort.Order.desc("employeeId")));
        query.limit(1);

        Employee last = mongoTemplate.findOne(query, Employee.class);

        long nextSeq = 1;
        if (last != null && last.getEmployeeId() != null) {
            String lastId = last.getEmployeeId();
            try {
                nextSeq = Long.parseLong(lastId.replaceAll("[^0-9]", "")) + 1;
            } catch (NumberFormatException e) {
                log.warn("Could not parse employeeId '{}', defaulting to count+1", lastId);
                nextSeq = employeeRepo.count() + 1;
            }
        }

        return String.format("EMP%03d", nextSeq);
    }
}