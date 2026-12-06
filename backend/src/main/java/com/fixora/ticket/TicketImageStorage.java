package com.fixora.ticket;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

public interface TicketImageStorage {

    List<StoredImage> store(Long ticketId, String residentName, String roomNumber, List<MultipartFile> images) throws IOException;

    void delete(List<StoredImage> images);

    record StoredImage(Path path, String databasePath) {
    }
}
