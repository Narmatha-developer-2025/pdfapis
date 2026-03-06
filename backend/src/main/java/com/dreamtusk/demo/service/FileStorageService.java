package com.dreamtusk.demo.service;

import com.dreamtusk.demo.exception.PdfProcessingException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;

@Service
@Slf4j
public class FileStorageService {

    @Value("${app.pdf.temp-dir}")
    private String tempDir;

    private Path storageLocation;

    @PostConstruct
    public void init() {
        try {
            this.storageLocation = Paths.get(tempDir).toAbsolutePath().normalize();
            Files.createDirectories(this.storageLocation);
            log.info("File storage initialized at: {}", storageLocation);
        } catch (IOException e) {
            throw new PdfProcessingException("Could not create storage directory", e);
        }
    }

    public String saveFile(String fileName, byte[] data) {
        try {
            Path targetLocation = this.storageLocation.resolve(fileName);
            Files.write(targetLocation, data, StandardOpenOption.CREATE);

            log.info("File saved: {}", fileName);
            return "/api/files/download/" + fileName;
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to save file: " + fileName, e);
        }
    }

    public byte[] loadFile(String fileName) {
        try {
            Path filePath = this.storageLocation.resolve(fileName).normalize();
            return Files.readAllBytes(filePath);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to load file: " + fileName, e);
        }
    }

    public void deleteFile(String fileName) {
        try {
            Path filePath = this.storageLocation.resolve(fileName).normalize();
            Files.deleteIfExists(filePath);
            log.info("File deleted: {}", fileName);
        } catch (IOException e) {
            log.error("Failed to delete file: {}", fileName, e);
        }
    }
}
