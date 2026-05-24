package com.flowerdesk.service;

import com.flowerdesk.dto.AuthResponse;
import com.flowerdesk.dto.LoginRequest;
import com.flowerdesk.dto.RegisterRequest;
import com.flowerdesk.entity.Role;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.RoleRepository;
import com.flowerdesk.repository.UserRepository;
import com.flowerdesk.security.JwtUtils;
import com.flowerdesk.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    AuditLogService auditLogService;

    @Transactional
    public User registerUser(RegisterRequest registerRequest, String ipAddress) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        User user = new User(
                registerRequest.getUsername(),
                registerRequest.getEmail(),
                encoder.encode(registerRequest.getPassword())
        );

        user.setFirstName(registerRequest.getFirstName());
        user.setLastName(registerRequest.getLastName());
        user.setDepartment(registerRequest.getDepartment());
        user.setPhoneNumber(registerRequest.getPhoneNumber());
        user.setAvatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + java.util.UUID.randomUUID().toString().substring(0, 8)); // random cartoon avatar

        Set<Role> roles = new HashSet<>();
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseThrow(() -> new RuntimeException("Error: Role ROLE_USER is not found."));
        roles.add(userRole);

        if ("AGENT".equalsIgnoreCase(registerRequest.getRole())) {
            Role agentRole = roleRepository.findByName("ROLE_AGENT")
                    .orElseThrow(() -> new RuntimeException("Error: Role ROLE_AGENT is not found."));
            roles.add(agentRole);
        }

        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        // Audit Log
        auditLogService.log(savedUser, "REGISTER", "User", savedUser.getId(), "User registered successfully", ipAddress);

        return savedUser;
    }

    public AuthResponse authenticateUser(LoginRequest loginRequest, String ipAddress) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        User user = userRepository.findById(userDetails.getId()).orElse(null);

        // Audit Log
        if (user != null) {
            auditLogService.log(user, "LOGIN", "User", user.getId(), "User logged in successfully", ipAddress);
        }

        return new AuthResponse(jwt, userDetails.getId(), userDetails.getUsername(), userDetails.getEmail(), roles);
    }
}
