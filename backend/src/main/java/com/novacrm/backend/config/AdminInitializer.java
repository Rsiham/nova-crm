package com.novacrm.backend.config;

import com.novacrm.backend.model.Role;
import com.novacrm.backend.model.User;
import com.novacrm.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Component
@Profile({"local", "bootstrap"})
public class AdminInitializer implements ApplicationRunner {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin.email:}")
    private String email;

    @Value("${app.bootstrap.admin.password:}")
    private String password;

    @Value("${app.bootstrap.admin.first-name:Admin}")
    private String firstName;

    @Value("${app.bootstrap.admin.last-name:NovaCRM}")
    private String lastName;

    public AdminInitializer(
        UserRepository repository,
        PasswordEncoder passwordEncoder
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (email.isBlank() || password.isBlank()) {
            return;
        }

        String normalizedEmail =
            email.trim().toLowerCase(Locale.ROOT);

        if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
            return;
        }

        if (password.length() < 12 ||
            password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                "Invalid bootstrap password length"
            );
        }

        User admin = new User();

        admin.setFirstName(firstName);
        admin.setLastName(lastName);
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);

        repository.save(admin);
    }
}
