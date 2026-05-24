package com.flowerdesk.controller;

import com.flowerdesk.dto.DashboardStatsResponse;
import com.flowerdesk.dto.UserResponse;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.UserRepository;
import com.flowerdesk.security.UserDetailsImpl;
import com.flowerdesk.service.AdminService;
import com.flowerdesk.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    @Autowired
    AdminService adminService;

    @Autowired
    UserService userService;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN') or hasRole('AGENT')")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        DashboardStatsResponse stats = adminService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                         @RequestBody UserResponse updateData,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails,
                                         HttpServletRequest request) {
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        User updated = userService.updateUser(id, updateData, operator, ip);
        return ResponseEntity.ok(new UserResponse(updated));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails,
                                         HttpServletRequest request) {
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        userService.deleteUser(id, operator, ip);
        return ResponseEntity.ok().build();
    }
}
