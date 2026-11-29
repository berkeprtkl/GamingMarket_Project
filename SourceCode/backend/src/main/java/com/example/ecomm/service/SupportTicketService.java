package com.example.ecomm.service;

import com.example.ecomm.dto.SupportTicketDTOs.*;
import com.example.ecomm.model.SupportTicket;
import com.example.ecomm.model.User;
import com.example.ecomm.repository.SupportTicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
public class SupportTicketService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private final SupportTicketRepository supportTicketRepository;

    public SupportTicketService(SupportTicketRepository supportTicketRepository) {
        this.supportTicketRepository = supportTicketRepository;
    }

    @Transactional
    public SupportTicketDTO createTicket(User user, CreateTicketRequest req) {
        SupportTicket ticket = new SupportTicket();
        ticket.setTicketNumber("SUP-" + (100000 + RANDOM.nextInt(900000)));
        ticket.setUser(user);
        ticket.setIssueType(req.issueType().trim());
        ticket.setOtherIssue(req.otherIssue() != null ? req.otherIssue().trim() : null);
        ticket.setFullName(req.fullName().trim());
        ticket.setEmail(req.email().trim().toLowerCase());
        ticket.setPhone(req.phone().trim());
        ticket.setOrderNumber(req.orderNumber() != null ? req.orderNumber().trim() : null);
        ticket.setDetails(req.details().trim());
        ticket.setStatus("OPEN");

        SupportTicket saved = supportTicketRepository.save(ticket);
        return SupportTicketDTO.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDTO> getMyTickets(User user) {
        return supportTicketRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(SupportTicketDTO::fromEntity)
                .toList();
    }
}
