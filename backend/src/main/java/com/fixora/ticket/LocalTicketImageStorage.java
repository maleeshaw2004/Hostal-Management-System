package com.fixora.ticket;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Component
public class LocalTicketImageStorage implements TicketImageStorage {

    private final Path uploadDirectory;

    public LocalTicketImageStorage(
            @Value("${app.ticket.upload-dir:uploads/tickets}") String uploadDirectory) {
        this.uploadDirectory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
    }

    @Override
    public List<StoredImage> store(Long ticketId, String residentName, String roomNumber, List<MultipartFile> images) throws IOException {
        Files.createDirectories(uploadDirectory);
        List<StoredImage> stored = new ArrayList<>();
        String safeResidentName = sanitizePart(residentName, "resident");
        String safeRoomNumber = sanitizePart(roomNumber, "room");

        try {
            for (int i = 0; i < images.size(); i++) {
                MultipartFile image = images.get(i);
                String extension = extensionFor(image.getContentType());
                String fileName = ticketId + "_" + safeResidentName + "_" + safeRoomNumber
                        + "_" + (i + 1) + extension;
                Path target = uploadDirectory.resolve(fileName).normalize();
                if (!target.getParent().equals(uploadDirectory)) {
                    throw new IOException("Invalid image file name");
                }
                image.transferTo(target);
                stored.add(new StoredImage(target, "/uploads/tickets/" + fileName));
            }
            return stored;
        } catch (IOException | RuntimeException exception) {
            delete(stored);
            throw exception;
        }
    }

    @Override
    public void delete(List<StoredImage> images) {
        for (StoredImage image : images) {
            try {
                Files.deleteIfExists(image.path());
            } catch (IOException ignored) {
                // A failed cleanup must not hide the original upload or database error.
            }
        }
    }

    private String sanitizePart(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String sanitized = value.trim()
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        return sanitized.isEmpty() ? fallback : sanitized;
    }

    private String extensionFor(String contentType) {
        return switch (contentType == null ? "" : contentType.toLowerCase()) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            default -> throw new IllegalArgumentException("Only JPG and PNG images are allowed");
        };
    }
}
