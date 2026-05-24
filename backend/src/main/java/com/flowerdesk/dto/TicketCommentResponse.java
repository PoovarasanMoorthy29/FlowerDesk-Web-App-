package com.flowerdesk.dto;

import com.flowerdesk.entity.TicketComment;
import java.time.LocalDateTime;

public class TicketCommentResponse {
    private Long id;
    private Long ticketId;
    private String content;
    private UserResponse user;
    private LocalDateTime createdAt;

    public TicketCommentResponse() {}

    public TicketCommentResponse(TicketComment comment) {
        this.id = comment.getId();
        this.ticketId = comment.getTicket().getId();
        this.content = comment.getContent();
        this.user = new UserResponse(comment.getUser());
        this.createdAt = comment.getCreatedAt();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTicketId() { return ticketId; }
    public void setTicketId(Long ticketId) { this.ticketId = ticketId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public UserResponse getUser() { return user; }
    public void setUser(UserResponse user) { this.user = user; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
