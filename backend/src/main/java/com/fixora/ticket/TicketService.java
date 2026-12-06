package com.fixora.ticket;

import com.fixora.entity.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Service
public class TicketService {

    private static final int MAX_IMAGES = 5;
    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;

    private final JdbcTemplate jdbcTemplate;
    private final TicketImageStorage imageStorage;

    public TicketService(JdbcTemplate jdbcTemplate, TicketImageStorage imageStorage) {
        this.jdbcTemplate = jdbcTemplate;
        this.imageStorage = imageStorage;
    }

    @Transactional
    public TicketResponse createTicket(
            User resident,
            String title,
            String category,
            String building,
            String floor,
            String unitNumber,
            String description,
            List<MultipartFile> photos) throws IOException {

        validate(title, category, building, floor, unitNumber, description, photos);
        List<TicketImageStorage.StoredImage> savedFiles = new ArrayList<>();

        try {
            Long ticketId = jdbcTemplate.queryForObject("""
                    INSERT INTO "Ticket" (
                        ticket_title, category, building_name, floor_name, unit_number,
                        description, technician_id, status, start_time, finish_time,
                        create_at, resident_id
                    ) VALUES (
                        ARRAY[?]::varchar(200)[], ARRAY[?]::varchar(200)[],
                        ARRAY[?]::varchar(100)[], ARRAY[?]::varchar(50)[],
                        ARRAY[?]::varchar(50)[], ARRAY[?]::text[], NULL,
                        ARRAY[?]::varchar(30)[], NULL, NULL, ARRAY[LOCALTIMESTAMP], ?
                    ) RETURNING ticket_id
                    """, Long.class, title.trim(), category.trim(), building.trim(),
                    floor.trim(), unitNumber.trim(), description.trim(), "PENDING", resident.getId());

            List<MultipartFile> selectedPhotos = photos == null ? List.of() : photos;
            String residentName = (resident.getFirstName() != null && !resident.getFirstName().isBlank())
                    ? resident.getFirstName()
                    : resident.getUsername();
            savedFiles = imageStorage.store(ticketId, residentName, unitNumber, selectedPhotos);

            for (TicketImageStorage.StoredImage image : savedFiles) {
                jdbcTemplate.update("""
                        INSERT INTO ticket_images (ticket_id, file_path, uploaded_by, uploaded_at)
                        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                        """, ticketId, image.databasePath(), resident.getId());
            }

            return new TicketResponse(ticketId, "PENDING", savedFiles.size());
        } catch (IOException | RuntimeException exception) {
            imageStorage.delete(savedFiles);
            throw exception;
        }
    }

    public List<ResidentTicketSummary> getResidentTickets(User resident) {
        return jdbcTemplate.query("""
                SELECT ticket_id,
                       ticket_title[1] AS title,
                       category[1] AS category,
                       building_name[1] AS building,
                       floor_name[1] AS floor,
                       unit_number[1] AS unit_number,
                       description[1] AS description,
                       status[1] AS status,
                       create_at[1] AS created_at
                FROM "Ticket"
                WHERE resident_id = ?
                ORDER BY ticket_id DESC
                """, (rs, rowNum) -> {
            Timestamp createdAt = rs.getTimestamp("created_at");
            return new ResidentTicketSummary(
                    rs.getLong("ticket_id"),
                    rs.getString("title"),
                    rs.getString("category"),
                    rs.getString("building"),
                    rs.getString("floor"),
                    rs.getString("unit_number"),
                    rs.getString("description"),
                    rs.getString("status"),
                    createdAt != null ? createdAt.toLocalDateTime() : null
            );
        }, resident.getId());
    }

    private void validate(String title, String category, String building, String floor,
                          String unitNumber, String description, List<MultipartFile> photos) {
        requireText(title, "Title");
        requireText(category, "Category");
        requireText(building, "Building");
        requireText(floor, "Floor");
        requireText(unitNumber, "Room number");
        requireText(description, "Description");

        List<MultipartFile> selectedPhotos = photos == null ? List.of() : photos;
        if (selectedPhotos.size() > MAX_IMAGES) {
            throw new IllegalArgumentException("You can upload up to 5 images");
        }
        for (MultipartFile photo : selectedPhotos) {
            if (photo.isEmpty()) {
                throw new IllegalArgumentException("An uploaded image is empty");
            }
            if (photo.getSize() > MAX_IMAGE_BYTES) {
                throw new IllegalArgumentException("Each image must be 5 MB or smaller");
            }
            String contentType = photo.getContentType();
            if (!"image/jpeg".equalsIgnoreCase(contentType) && !"image/png".equalsIgnoreCase(contentType)) {
                throw new IllegalArgumentException("Only JPG and PNG images are allowed");
            }
        }
    }

    private void requireText(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }
    }
}
