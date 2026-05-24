package com.flowerdesk.controller;

import com.flowerdesk.dto.AuthResponse;
import com.flowerdesk.dto.LoginRequest;
import com.flowerdesk.dto.RegisterRequest;
import com.flowerdesk.dto.UserResponse;
import com.flowerdesk.entity.User;
import com.flowerdesk.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        AuthResponse response = authService.authenticateUser(loginRequest, ip);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest registerRequest, HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        User user = authService.registerUser(registerRequest, ip);
        return ResponseEntity.ok(new UserResponse(user));
    }
}
