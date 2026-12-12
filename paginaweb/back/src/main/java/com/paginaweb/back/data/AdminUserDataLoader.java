package com.paginaweb.back.data;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.paginaweb.back.models.AppUser;
import com.paginaweb.back.repositories.UserRepository;

@Component
public class AdminUserDataLoader implements ApplicationRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String password;

    public AdminUserDataLoader(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.username:}") String username,
            @Value("${app.auth.password:}") String password) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.username = username == null ? "" : username.trim();
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            throw new IllegalStateException("APP_USER and APP_PASSWORD must be configured");
        }

        AppUser admin = userRepository.findByUsername(username)
                .orElseGet(() -> userRepository.save(new AppUser(
                        username,
                        passwordEncoder.encode(password),
                        AppUser.Role.ADMIN)));

        if (admin.getRole() != AppUser.Role.ADMIN) {
            admin.setRole(AppUser.Role.ADMIN);
            userRepository.save(admin);
        }
    }
}
