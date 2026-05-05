package com.citpl.employee.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RoleRequest {

    @NotBlank(message = "Role name is required")
    @Size(min = 2, max = 100, message = "Role name must be between 2 and 100 characters")
    @Pattern(regexp = "^[a-zA-Z0-9\\s&]+$", message = "Role name must contain only letters, numbers, spaces, or &")
    private String roleName;

    @NotBlank(message = "Department ID is required")
    private String departmentId;
}
