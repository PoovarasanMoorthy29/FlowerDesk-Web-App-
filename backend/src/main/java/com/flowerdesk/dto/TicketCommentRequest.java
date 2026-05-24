package com.flowerdesk.dto;

import jakarta.validation.constraints.NotBlank;

public class TicketCommentRequest {
    @NotBlank
    private String content;

    public TicketCommentRequest() {}

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
