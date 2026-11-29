package com.example.ecomm.controller;

import com.example.ecomm.dto.SupportTicketDTOs.*;
import com.example.ecomm.model.User;
import com.example.ecomm.service.SupportTicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support")
@Tag(name = "Support Tickets", description = "Customer support request endpoints")
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    public SupportTicketController(SupportTicketService supportTicketService) {
        this.supportTicketService = supportTicketService;
    }

    @PostMapping
    @Operation(summary = "Submit a customer support request")
    public ResponseEntity<SupportTicketDTO> createTicket(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateTicketRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(supportTicketService.createTicket(user, request));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's submitted support tickets")
    public List<SupportTicketDTO> getMyTickets(@AuthenticationPrincipal User user) {
        return supportTicketService.getMyTickets(user);
    }
}
