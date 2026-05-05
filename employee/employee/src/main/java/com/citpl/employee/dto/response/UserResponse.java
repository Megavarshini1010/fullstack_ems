package com.citpl.employee.dto.response;

import com.citpl.employee.model.User.UserRole;
import lombok.Data;

@Data
public class UserResponse {
    private String id;
    private String username;
    private String email;
    private UserRole role;
}