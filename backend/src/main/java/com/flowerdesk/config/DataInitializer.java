package com.flowerdesk.config;

import com.flowerdesk.entity.Role;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.RoleRepository;
import com.flowerdesk.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.HashSet;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {
    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        seedRole("ROLE_USER");
        seedRole("ROLE_AGENT");
        seedRole("ROLE_ADMIN");

        // 2. Retrieve seeded Roles
        Role userRole = roleRepository.findByName("ROLE_USER").orElse(null);
        Role agentRole = roleRepository.findByName("ROLE_AGENT").orElse(null);
        Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElse(null);

        // 3. Seed default Admin
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User("admin", "admin@flowerdesk.com", encoder.encode("admin123"));
            admin.setFirstName("System");
            admin.setLastName("Administrator");
            admin.setDepartment("IT Infrastructure");
            admin.setPhoneNumber("+1-800-555-0199");
            admin.setAvatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=admin");
            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);
            roles.add(agentRole);
            roles.add(userRole);
            admin.setRoles(roles);
            userRepository.save(admin);
        }
    }

    private void seedRole(String roleName) {
        if (!roleRepository.findByName(roleName).isPresent()) {
            roleRepository.save(new Role(roleName));
        }
    }
}
