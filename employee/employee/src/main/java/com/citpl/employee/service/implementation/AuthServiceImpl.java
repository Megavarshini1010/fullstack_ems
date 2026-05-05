package com.citpl.employee.service.implementation;

import com.citpl.employee.dto.request.LoginRequest;
import com.citpl.employee.dto.request.RegisterRequest;
import com.citpl.employee.dto.response.AuthResponse;
import com.citpl.employee.dto.response.UserResponse;
import com.citpl.employee.exception.ResourceAlreadyExistsException;
import com.citpl.employee.utils.UserMapper;
import com.citpl.employee.model.User;
import com.citpl.employee.repository.UserRepo;
import com.citpl.employee.security.JwtUtil;
import com.citpl.employee.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.hibernate.validator.internal.util.stereotypes.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    @Lazy
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;

    // ── LOGIN ─────────────────────────────────────────────
    @Override
    public AuthResponse login(LoginRequest request) {
        log.info("Login attempt for username: {}", request.getUsername());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(), request.getPassword()
                )
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority();
        String token = jwtUtil.generateToken(userDetails.getUsername(), role);

        log.info("Login successful for: {}", userDetails.getUsername());
        return new AuthResponse(token, userDetails.getUsername(), role);
    }

    // ── REGISTER ──────────────────────────────────────────
    @Override
    public UserResponse register(RegisterRequest request) {
        log.info("Register attempt for username: {}", request.getUsername());

        if (userRepo.existsByUsername(request.getUsername())) {
            throw new ResourceAlreadyExistsException(
                    "Username already taken: " + request.getUsername()
            );
        }
        if (userRepo.existsByEmail(request.getEmail())) {
            throw new ResourceAlreadyExistsException(
                    "Email already registered: " + request.getEmail()
            );
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : User.UserRole.EMPLOYEE);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        User saved = userRepo.save(user);
        log.info("User registered with id: {}", saved.getId());
        return userMapper.toResponse(saved);
    }
}