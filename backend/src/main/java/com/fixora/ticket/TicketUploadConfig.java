package com.fixora.ticket;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class TicketUploadConfig implements WebMvcConfigurer {

    private final String uploadDirectory;

    public TicketUploadConfig(@Value("${app.ticket.upload-dir:uploads/tickets}") String uploadDirectory) {
        String location = Paths.get(uploadDirectory).toAbsolutePath().normalize().toUri().toString();
        this.uploadDirectory = location.endsWith("/") ? location : location + "/";
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/tickets/**")
                .addResourceLocations(uploadDirectory);
    }
}
