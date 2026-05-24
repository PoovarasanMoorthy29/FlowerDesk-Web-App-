package com.flowerdesk.service;

import com.flowerdesk.dto.TicketRequest;
import com.flowerdesk.entity.*;
import com.flowerdesk.exception.ResourceNotFoundException;
import com.flowerdesk.repository.TicketCommentRepository;
import com.flowerdesk.repository.TicketRepository;
import com.flowerdesk.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TicketService {
    @Autowired
    TicketRepository ticketRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    TicketCommentRepository commentRepository;

    @Autowired
    NotificationService notificationService;

    @Autowired
    AuditLogService auditLogService;

    @Transactional
    public Ticket createTicket(TicketRequest request, User user, String ipAddress) {
        TicketPriority priority = TicketPriority.valueOf(request.getPriority().toUpperCase());
        Ticket ticket = new Ticket(
                request.getTitle(),
                request.getDescription(),
                priority,
                request.getCategory(),
                user
        );

        Ticket savedTicket = ticketRepository.save(ticket);

        // Notify user
        notificationService.createNotification(
                user,
                "Ticket Filed Successfully",
                "Your ticket #" + savedTicket.getId() + " - '" + savedTicket.getTitle() + "' has been successfully registered and is awaiting agent review.",
                "TICKET_CREATED",
                savedTicket.getId()
        );

        // Log audit
        auditLogService.log(user, "CREATE_TICKET", "Ticket", savedTicket.getId(), "Created ticket: " + savedTicket.getTitle(), ipAddress);

        return savedTicket;
    }

    @Transactional(readOnly = true)
    public List<Ticket> getMyTickets(User user) {
        return ticketRepository.findByCreatedByOrderByCreatedAtDesc(user);
    }

    @Transactional(readOnly = true)
    public List<Ticket> getAssignedTickets(User agent) {
        return ticketRepository.findByAssignedToOrderByCreatedAtDesc(agent);
    }

    @Transactional(readOnly = true)
    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Ticket getTicketById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }

    @Transactional
    public Ticket assignTicket(Long ticketId, Long agentId, User operator, String ipAddress) {
        Ticket ticket = getTicketById(ticketId);
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with id: " + agentId));

        // Check if user is actually an agent
        boolean isAgent = agent.getRoles().stream().anyMatch(role -> role.getName().equals("ROLE_AGENT"));
        if (!isAgent) {
            throw new RuntimeException("User with id " + agentId + " is not an IT Agent");
        }

        ticket.setAssignedTo(agent);
        ticket.setStatus(TicketStatus.IN_PROGRESS);
        Ticket updatedTicket = ticketRepository.save(ticket);

        // Notify Agent
        notificationService.createNotification(
                agent,
                "Ticket Assigned",
                "You have been assigned ticket #" + ticket.getId() + ": '" + ticket.getTitle() + "'.",
                "TICKET_ASSIGNED_AGENT",
                ticket.getId()
        );

        // Notify Ticket Creator
        notificationService.createNotification(
                ticket.getCreatedBy(),
                "Agent Assigned",
                "IT Agent " + agent.getFirstName() + " " + agent.getLastName() + " has been assigned to ticket #" + ticket.getId() + ".",
                "TICKET_ASSIGNED_USER",
                ticket.getId()
        );

        // Log audit
        auditLogService.log(operator, "ASSIGN_TICKET", "Ticket", ticket.getId(), "Assigned ticket #" + ticket.getId() + " to agent: " + agent.getUsername(), ipAddress);

        return updatedTicket;
    }

    @Transactional
    public Ticket resolveTicket(Long ticketId, String resolutionNotes, User operator, String ipAddress) {
        Ticket ticket = getTicketById(ticketId);

        ticket.setResolutionNotes(resolutionNotes);
        ticket.setStatus(TicketStatus.RESOLVED);
        Ticket updatedTicket = ticketRepository.save(ticket);

        // Notify User
        notificationService.createNotification(
                ticket.getCreatedBy(),
                "Ticket Resolved",
                "Your ticket #" + ticket.getId() + " has been marked as RESOLVED by the agent. Please rate the service to close the ticket.",
                "TICKET_RESOLVED",
                ticket.getId()
        );

        // Log audit
        auditLogService.log(operator, "RESOLVE_TICKET", "Ticket", ticket.getId(), "Resolved ticket #" + ticket.getId() + " with notes: " + resolutionNotes, ipAddress);

        return updatedTicket;
    }

    @Transactional
    public Ticket rateAndCloseTicket(Long ticketId, Integer rating, String feedback, User operator, String ipAddress) {
        Ticket ticket = getTicketById(ticketId);

        if (ticket.getStatus() != TicketStatus.RESOLVED) {
            throw new RuntimeException("Only resolved tickets can be rated and closed.");
        }

        ticket.setRating(rating);
        ticket.setFeedback(feedback);
        ticket.setStatus(TicketStatus.CLOSED);
        ticket.setClosedAt(LocalDateTime.now());
        Ticket updatedTicket = ticketRepository.save(ticket);

        // Notify Agent if assigned
        if (ticket.getAssignedTo() != null) {
            notificationService.createNotification(
                    ticket.getAssignedTo(),
                    "Ticket Closed",
                    "Assigned ticket #" + ticket.getId() + " has been rated " + rating + "/5 stars and closed by the customer.",
                    "TICKET_CLOSED",
                    ticket.getId()
            );
        }

        // Log audit
        auditLogService.log(operator, "CLOSE_TICKET", "Ticket", ticket.getId(), "Rated ticket #" + ticket.getId() + " with " + rating + " stars and closed.", ipAddress);

        return updatedTicket;
    }

    @Transactional
    public void deleteTicket(Long ticketId, User operator, String ipAddress) {
        Ticket ticket = getTicketById(ticketId);
        ticketRepository.delete(ticket);

        // Log audit
        auditLogService.log(operator, "DELETE_TICKET", "Ticket", ticketId, "Deleted ticket: " + ticket.getTitle(), ipAddress);
    }

    @Transactional
    public TicketComment addComment(Long ticketId, String content, User user) {
        Ticket ticket = getTicketById(ticketId);
        TicketComment comment = new TicketComment(ticket, user, content);
        TicketComment savedComment = commentRepository.save(comment);

        // Send Notification to opposite party
        if (user.getId().equals(ticket.getCreatedBy().getId())) {
            // User commented -> Notify Agent
            if (ticket.getAssignedTo() != null) {
                notificationService.createNotification(
                        ticket.getAssignedTo(),
                        "New Ticket Comment",
                        "User " + user.getUsername() + " left a comment on ticket #" + ticket.getId() + ".",
                        "TICKET_COMMENT",
                        ticket.getId()
                );
            }
        } else {
            // Agent/Admin commented -> Notify User
            notificationService.createNotification(
                    ticket.getCreatedBy(),
                    "New Ticket Comment",
                    "Staff member " + user.getUsername() + " left a comment on ticket #" + ticket.getId() + ".",
                    "TICKET_COMMENT",
                    ticket.getId()
            );
        }

        return savedComment;
    }

    @Transactional(readOnly = true)
    public List<TicketComment> getComments(Long ticketId) {
        // Verify ticket exists
        getTicketById(ticketId);
        return commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
    }
}
