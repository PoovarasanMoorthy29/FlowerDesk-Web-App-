package com.flowerdesk.controller;

import com.flowerdesk.dto.UserResponse;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.UserRepository;
import com.flowerdesk.security.UserDetailsImpl;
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
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    UserService userService;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        if (userDetails == null) {
            return ResponseEntity.badRequest().body("Not authenticated");
        }
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(new UserResponse(user));
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                           @RequestBody UserResponse updateData,
                                           HttpServletRequest request) {
        if (userDetails == null) {
            return ResponseEntity.badRequest().body("Not authenticated");
        }
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        String ip = request.getRemoteAddr();
        User updated = userService.updateProfile(user, updateData, ip);
        return ResponseEntity.ok(new UserResponse(updated));
    }

    @GetMapping("/agents")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getAllAgents() {
        List<UserResponse> agents = userService.getAllAgents().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(agents);
    }
}
