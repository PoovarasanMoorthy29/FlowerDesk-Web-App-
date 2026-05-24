package com.flowerdesk.controller;

import com.flowerdesk.dto.TicketCommentRequest;
import com.flowerdesk.dto.TicketCommentResponse;
import com.flowerdesk.dto.TicketRequest;
import com.flowerdesk.dto.TicketResponse;
import com.flowerdesk.entity.Ticket;
import com.flowerdesk.entity.TicketComment;
import com.flowerdesk.entity.User;
import com.flowerdesk.repository.UserRepository;
import com.flowerdesk.security.UserDetailsImpl;
import com.flowerdesk.service.TicketService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    @Autowired
    TicketService ticketService;

    @Autowired
    UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> createTicket(@Valid @RequestBody TicketRequest ticketRequest,
                                          @AuthenticationPrincipal UserDetailsImpl userDetails,
                                          HttpServletRequest request) {
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        Ticket ticket = ticketService.createTicket(ticketRequest, user, ip);
        return ResponseEntity.ok(new TicketResponse(ticket));
    }

    @GetMapping("/my-tickets")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getMyTickets(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        List<TicketResponse> tickets = ticketService.getMyTickets(user).stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/assigned-tickets")
    @PreAuthorize("hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getAssignedTickets(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        List<TicketResponse> tickets = ticketService.getAssignedTickets(user).stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getAllTickets() {
        List<TicketResponse> tickets = ticketService.getAllTickets().stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getTicketById(@PathVariable Long id) {
        Ticket ticket = ticketService.getTicketById(id);
        return ResponseEntity.ok(new TicketResponse(ticket));
    }

    @PutMapping("/{id}/assign/{agentId}")
    @PreAuthorize("hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> assignTicket(@PathVariable Long id,
                                          @PathVariable Long agentId,
                                          @AuthenticationPrincipal UserDetailsImpl userDetails,
                                          HttpServletRequest request) {
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        Ticket ticket = ticketService.assignTicket(id, agentId, operator, ip);
        return ResponseEntity.ok(new TicketResponse(ticket));
    }

    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> resolveTicket(@PathVariable Long id,
                                           @RequestBody Map<String, String> body,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails,
                                           HttpServletRequest request) {
        String resolutionNotes = body.get("resolutionNotes");
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        Ticket ticket = ticketService.resolveTicket(id, resolutionNotes, operator, ip);
        return ResponseEntity.ok(new TicketResponse(ticket));
    }

    @PutMapping("/{id}/rate")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> rateAndCloseTicket(@PathVariable Long id,
                                                @RequestBody Map<String, Object> body,
                                                @AuthenticationPrincipal UserDetailsImpl userDetails,
                                                HttpServletRequest request) {
        Integer rating = (Integer) body.get("rating");
        String feedback = (String) body.get("feedback");
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        Ticket ticket = ticketService.rateAndCloseTicket(id, rating, feedback, operator, ip);
        return ResponseEntity.ok(new TicketResponse(ticket));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTicket(@PathVariable Long id,
                                          @AuthenticationPrincipal UserDetailsImpl userDetails,
                                          HttpServletRequest request) {
        User operator = userRepository.findById(userDetails.getId()).orElse(null);
        String ip = request.getRemoteAddr();
        ticketService.deleteTicket(id, operator, ip);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/comments")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> addComment(@PathVariable Long id,
                                        @Valid @RequestBody TicketCommentRequest commentRequest,
                                        @AuthenticationPrincipal UserDetailsImpl userDetails) {
        User user = userRepository.findById(userDetails.getId()).orElse(null);
        TicketComment comment = ticketService.addComment(id, commentRequest.getContent(), user);
        return ResponseEntity.ok(new TicketCommentResponse(comment));
    }

    @GetMapping("/{id}/comments")
    @PreAuthorize("hasRole('USER') or hasRole('AGENT') or hasRole('ADMIN')")
    public ResponseEntity<?> getComments(@PathVariable Long id) {
        List<TicketCommentResponse> comments = ticketService.getComments(id).stream()
                .map(TicketCommentResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(comments);
    }
}
