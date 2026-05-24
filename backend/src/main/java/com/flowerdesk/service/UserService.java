package com.flowerdesk.service;

import com.flowerdesk.dto.UserResponse;
import com.flowerdesk.entity.Role;
import com.flowerdesk.entity.User;
import com.flowerdesk.exception.ResourceNotFoundException;
import com.flowerdesk.repository.RoleRepository;
import com.flowerdesk.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class UserService {
    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    AuditLogService auditLogService;

    @Transactional
    public User updateProfile(User user, UserResponse updateData, String ipAddress) {
        user.setFirstName(updateData.getFirstName());
        user.setLastName(updateData.getLastName());
        user.setDepartment(updateData.getDepartment());
        user.setPhoneNumber(updateData.getPhoneNumber());
        if (updateData.getAvatarUrl() != null && !updateData.getAvatarUrl().isEmpty()) {
            user.setAvatarUrl(updateData.getAvatarUrl());
        }

        User updatedUser = userRepository.save(user);

        // Audit Log
        auditLogService.log(updatedUser, "UPDATE_PROFILE", "User", updatedUser.getId(), "User updated profile details", ipAddress);

        return updatedUser;
    }

    @Transactional(readOnly = true)
    public List<User> getAllAgents() {
        return userRepository.findByRolesName("ROLE_AGENT");
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User updateUser(Long userId, UserResponse updateData, User operator, String ipAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setFirstName(updateData.getFirstName());
        user.setLastName(updateData.getLastName());
        user.setDepartment(updateData.getDepartment());
        user.setPhoneNumber(updateData.getPhoneNumber());
        user.setIsActive(updateData.getIsActive());

        if (updateData.getRoles() != null && !updateData.getRoles().isEmpty()) {
            Set<Role> roles = new HashSet<>();
            for (String roleName : updateData.getRoles()) {
                Role role = roleRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));
                roles.add(role);
            }
            user.setRoles(roles);
        }

        User updatedUser = userRepository.save(user);

        // Audit Log
        auditLogService.log(operator, "ADMIN_UPDATE_USER", "User", userId, "Admin updated user details for: " + user.getUsername(), ipAddress);

        return updatedUser;
    }

    @Transactional
    public void deleteUser(Long userId, User operator, String ipAddress) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        
        userRepository.delete(user);

        // Audit Log
        auditLogService.log(operator, "ADMIN_DELETE_USER", "User", userId, "Admin deleted user: " + user.getUsername(), ipAddress);
    }
}
