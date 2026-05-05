package com.citpl.employee.service;

import com.citpl.employee.dto.request.LoginRequest;
import com.citpl.employee.dto.request.RegisterRequest;
import com.citpl.employee.dto.response.AuthResponse;
import com.citpl.employee.dto.response.UserResponse;

public interface AuthService {
    AuthResponse login(LoginRequest request);
    UserResponse register(RegisterRequest request);
}