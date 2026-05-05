package com.citpl.employee.service;

import org.springframework.data.domain.Page;

import com.citpl.employee.dto.request.EmployeeRequest;
import com.citpl.employee.dto.response.EmployeeDetailsResponse;
import com.citpl.employee.dto.response.EmployeeListResponse;
import com.citpl.employee.model.Employee.EmployeeStatus;

public interface EmployeeService {

    // CREATE
    EmployeeDetailsResponse createEmployee(EmployeeRequest request);

    // GET ALL — paginated, with search / filter / sort (for infinite scroll)
    Page<EmployeeListResponse> getAllEmployees(
            String keyword,
            String departmentId,
            String roleId,
            EmployeeStatus status,
            int page,
            int size,
            String sortBy,
            String sortDir
    );

    // GET BY ID — full details with documents
    EmployeeDetailsResponse getEmployeeById(String id);

    // UPDATE employee details (name, salary, dept, role)
    EmployeeDetailsResponse updateEmployee(String id, EmployeeRequest request);

    EmployeeDetailsResponse updateSalary(String id, Double salary);

    // PATCH status (ACTIVE / INACTIVE)
    EmployeeDetailsResponse updateStatus(String id, EmployeeStatus status);

    // SOFT DELETE — sets deleted = true
    void softDeleteEmployee(String id);

    // HARD DELETE — removes document permanently
    void hardDeleteEmployee(String id);
}
