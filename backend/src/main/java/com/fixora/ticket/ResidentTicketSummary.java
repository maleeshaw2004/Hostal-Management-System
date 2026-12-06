package com.fixora.ticket;

import java.time.LocalDateTime;

public record ResidentTicketSummary(
        Long ticketId,
        String title,
        String category,
        String building,
        String floor,
        String unitNumber,
        String description,
        String status,
        LocalDateTime createdAt
) {
}
