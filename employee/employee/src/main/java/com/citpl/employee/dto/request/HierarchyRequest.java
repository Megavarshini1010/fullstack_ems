package com.citpl.employee.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data
public class HierarchyRequest {
     @NotNull(message = "Employee ID is required")
    private String employeeId;

    @NotBlank(message = "Designation is required")
    private String designation;

    @Min(value = 1, message = "Designation level must be at least 1")
    private Integer designationLevel;

    private String  managerId;
}
