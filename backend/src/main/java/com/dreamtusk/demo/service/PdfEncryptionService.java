package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfEncryptionService {

    private final FileStorageService fileStorageService;
    private static final int KEY_LENGTH = 128;

    public PdfProcessingResponse encryptPdf(MultipartFile file, String password,
                                             boolean allowPrinting, boolean allowCopying) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {

            AccessPermission accessPermission = new AccessPermission();
            accessPermission.setCanPrint(allowPrinting);
            accessPermission.setCanExtractContent(allowCopying);
            accessPermission.setCanModify(false);

            StandardProtectionPolicy protectionPolicy = new StandardProtectionPolicy(
                    password, password, accessPermission);
            protectionPolicy.setEncryptionKeyLength(KEY_LENGTH);

            document.protect(protectionPolicy);

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);

            byte[] encryptedBytes = outputStream.toByteArray();
            String fileName = "encrypted_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, encryptedBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) encryptedBytes.length)
                    .pageCount(document.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error encrypting PDF", e);
            throw new PdfProcessingException("Failed to encrypt PDF: " + e.getMessage(), e);
        }
    }

    public PdfProcessingResponse decryptPdf(MultipartFile file, String password) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(file.getBytes(), password)) {

            if (document.isEncrypted()) {
                document.setAllSecurityToBeRemoved(true);
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);

            byte[] decryptedBytes = outputStream.toByteArray();
            String fileName = "decrypted_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, decryptedBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) decryptedBytes.length)
                    .pageCount(document.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error decrypting PDF", e);
            throw new PdfProcessingException("Failed to decrypt PDF. Invalid password or corrupted file: " + e.getMessage(), e);
        }
    }
}
