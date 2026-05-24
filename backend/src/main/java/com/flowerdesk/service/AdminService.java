package com.flowerdesk.service;

import com.flowerdesk.dto.DashboardStatsResponse;
import com.flowerdesk.entity.AuditLog;
import com.flowerdesk.entity.TicketPriority;
import com.flowerdesk.entity.TicketStatus;
import com.flowerdesk.repository.AuditLogRepository;
import com.flowerdesk.repository.TicketRepository;
import com.flowerdesk.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {
    @Autowired
    TicketRepository ticketRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    AuditLogRepository auditLogRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long totalTickets = ticketRepository.count();
        long totalUsers = userRepository.count();
        
        long totalAgents = userRepository.findByRolesName("ROLE_AGENT").size();

        Map<String, Long> statusCounts = new HashMap<>();
        for (TicketStatus status : TicketStatus.values()) {
            statusCounts.put(status.name(), ticketRepository.countByStatus(status));
        }

        Map<String, Long> priorityCounts = new HashMap<>();
        for (TicketPriority priority : TicketPriority.values()) {
            priorityCounts.put(priority.name(), ticketRepository.countByPriority(priority));
        }

        return new DashboardStatsResponse(totalTickets, totalUsers, totalAgents, statusCounts, priorityCounts);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc();
    }
}
