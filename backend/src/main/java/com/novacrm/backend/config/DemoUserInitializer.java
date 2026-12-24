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

import java.nio.charset.StandardCharsets;

@Component
@Profile("demo")
public class DemoUserInitializer implements ApplicationRunner {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.demo.password:}")
    private String password;

    public DemoUserInitializer(
        UserRepository repository,
        PasswordEncoder passwordEncoder
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (password.isBlank()) {
            return;
        }

        String email = "demo@novacrm.example";

        if (repository.existsByEmailIgnoreCase(email)) {
            return;
        }

        if (password.length() < 12 ||
            password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                "Invalid demo password length"
            );
        }

        User demo = new User();

        demo.setFirstName("Demo");
        demo.setLastName("Recruiter");
        demo.setEmail(email);
        demo.setPasswordHash(passwordEncoder.encode(password));
        demo.setRole(Role.DEMO);
        demo.setEnabled(true);

        repository.save(demo);

        System.out.println("NovaCRM demo account initialized");
    }
}
