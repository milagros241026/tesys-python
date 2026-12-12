package com.paginaweb.back.Auth;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.paginaweb.back.controllers.ApiExceptionHandler.ApiError;
import com.paginaweb.back.models.AppUser;
import com.paginaweb.back.repositories.UserRepository;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthenticationManager authManager,
                          UserDetailsService userDetailsService,
                          JwtService jwtService,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.authManager = authManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.badRequest().body(new ApiError(
                    "password: La contraseña no puede superar los 72 bytes",
                    Map.of("password", "La contraseña no puede superar los 72 bytes")));
        }

        if (userRepository.existsByUsername(request.username())) {
            return usernameConflict();
        }

        AppUser savedUser;
        try {
            savedUser = userRepository.saveAndFlush(new AppUser(
                    request.username(),
                    passwordEncoder.encode(request.password()),
                    AppUser.Role.USER));
        } catch (DataIntegrityViolationException exception) {
            return usernameConflict();
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UserResponse(
                        savedUser.getId(),
                        savedUser.getUsername(),
                        savedUser.getRole().name(),
                        savedUser.getCreatedAt()));
    }

    private ResponseEntity<ApiError> usernameConflict() {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new ApiError(
                "username: El nombre de usuario ya está registrado",
                Map.of("username", "El nombre de usuario ya está registrado")));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req == null || req.username() == null || req.password() == null) {
            return unauthorized();
        }

        String username = req.username().trim();
        if (username.isEmpty()) {
            return unauthorized();
        }

        try {
            authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, req.password()));
            UserDetails user = userDetailsService.loadUserByUsername(username);
            String token = jwtService.generateToken(user);
            List<String> roles = user.getAuthorities().stream()
                    .map(authority -> authority.getAuthority().replaceFirst("^ROLE_", ""))
                    .toList();
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "username", user.getUsername(),
                    "roles", roles,
                    "expiresInMs", 3600_000L));
        } catch (AuthenticationException exception) {
            return unauthorized();
        }
    }

    private ResponseEntity<Map<String, String>> unauthorized() {
        return ResponseEntity.status(401)
                .body(Map.of("message", "Usuario o contraseña incorrectos"));
    }

    public record LoginRequest(String username, String password) {
    }

    public record RegisterRequest(
            @NotBlank(message = "El usuario es obligatorio")
            @Size(min = 3, max = 50, message = "El usuario debe tener entre 3 y 50 caracteres")
            String username,
            @NotBlank(message = "La contraseña es obligatoria")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres")
            String password) {
        public RegisterRequest {
            username = username == null ? null : username.trim();
        }
    }

    public record UserResponse(UUID id, String username, String role, java.time.LocalDateTime createdAt) {
    }
}
