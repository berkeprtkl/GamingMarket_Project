package com.example.ecomm.dto;

import com.example.ecomm.model.SupportTicket;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public final class SupportTicketDTOs {

    private SupportTicketDTOs() {}

    public record CreateTicketRequest(
            @NotBlank String issueType,
            String otherIssue,
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String phone,
            String orderNumber,
            @NotBlank String details
    ) {}

    public record SupportTicketDTO(
            Long id,
            String ticketNumber,
            String issueType,
            String otherIssue,
            String fullName,
            String email,
            String phone,
            String orderNumber,
            String details,
            String status,
            LocalDateTime createdAt
    ) {
        public static SupportTicketDTO fromEntity(SupportTicket t) {
            return new SupportTicketDTO(
                    t.getId(),
                    t.getTicketNumber(),
                    t.getIssueType(),
                    t.getOtherIssue(),
                    t.getFullName(),
                    t.getEmail(),
                    t.getPhone(),
                    t.getOrderNumber(),
                    t.getDetails(),
                    t.getStatus(),
                    t.getCreatedAt()
            );
        }
    }
}
