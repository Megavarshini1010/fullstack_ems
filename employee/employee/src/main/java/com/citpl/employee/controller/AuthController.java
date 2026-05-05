package com.citpl.employee.controller;

import com.citpl.employee.dto.request.LoginRequest;
import com.citpl.employee.dto.request.RegisterRequest;
import com.citpl.employee.dto.response.AuthResponse;
import com.citpl.employee.dto.response.UserResponse;
import com.citpl.employee.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;                   
import jakarta.servlet.http.HttpServletResponse;       
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j // log variable
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication")
public class AuthController {

    private final AuthService authService;

    // ── POST /api/auth/login ──
    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Login", description = "Authenticate and receive a JWT token")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {            // send token from cookie to broswr
        log.info("POST /api/auth/login - username: {}", request.getUsername());

        AuthResponse authResponse = authService.login(request);
        Cookie cookie = new Cookie("token", authResponse.getToken());
        cookie.setHttpOnly(true);                      // no js access & safe token store
        cookie.setSecure(false);          // false - works both http and https & true means only https 
        cookie.setPath("/");                           //  for all routes
        cookie.setMaxAge(7 * 24 * 60 * 60);            // 7d, 24h, 60m, 60s

        response.addCookie(cookie);
        authResponse.setToken(null);

        return ResponseEntity.ok(authResponse);
    }

    // ── POST /api/auth/register ──
    @PostMapping("/register")
    @SecurityRequirements
    @Operation(summary = "Register", description = "Create a new user account")
    public ResponseEntity<UserResponse> register(
            @Valid @RequestBody RegisterRequest request) {
        log.info("POST /api/auth/register - username: {}", request.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout", description = "Clear authentication cookie")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        log.info("POST /api/auth/logout");
        Cookie cookie = new Cookie("token", null);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);               
        response.addCookie(cookie);
        return ResponseEntity.noContent().build();
    }
}