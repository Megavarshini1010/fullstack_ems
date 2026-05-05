package com.citpl.employee.dto.response;

import com.citpl.employee.model.Employee.EmployeeStatus;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Lightweight DTO used in the employee table (infinite scroll / paginated listing).
 * Shows: employeeId, employeeName, salary, departmentName, roleName, status.
 */
@Data
public class EmployeeListResponse {
    private String id;                
    private String employeeId;        
    private String employeeName;
    private Double salary;
    private String departmentId;
    private String departmentName;
    private List<String> roleIds;
    private List<String> roleNames;
    private EmployeeStatus status;
    private LocalDateTime createdAt;
}
