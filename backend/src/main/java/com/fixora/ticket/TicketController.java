package com.fixora.ticket;

import com.fixora.entity.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/resident/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<TicketResponse> createTicket(
            Authentication authentication,
            @RequestParam("title") String title,
            @RequestParam("category") String category,
            @RequestParam("building") String building,
            @RequestParam("floor") String floor,
            @RequestParam("unitNumber") String unitNumber,
            @RequestParam("description") String description,
            @RequestParam(name = "photos", required = false) List<MultipartFile> photos) throws IOException {

        User resident = (User) authentication.getPrincipal();
        boolean isResident = resident.getRoles().stream()
                .anyMatch(role -> "RESIDENT".equals(role.getRoleName()));
        if (!isResident) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        TicketResponse response = ticketService.createTicket(
                resident, title, category, building, floor, unitNumber, description, photos);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ResidentTicketSummary>> getResidentTickets(Authentication authentication) {
        User resident = (User) authentication.getPrincipal();
        boolean isResident = resident.getRoles().stream()
                .anyMatch(role -> "RESIDENT".equals(role.getRoleName()));
        if (!isResident) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(ticketService.getResidentTickets(resident));
    }
}
