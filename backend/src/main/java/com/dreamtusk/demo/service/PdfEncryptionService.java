package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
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

    // ==================== Lock (Encrypt) ====================

    /**
     * Lock PDF from URL (API users).
     */
    public PdfProcessingResponse encryptFromUrl(String url, String password) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doEncrypt(pdfBytes, password);
    }

    /**
     * Get raw encrypted bytes from URL (for output=file).
     */
    public byte[] encryptBytesFromUrl(String url, String password) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doEncryptBytes(pdfBytes, password);
    }

    /**
     * Lock PDF from file upload (Try Now).
     */
    public PdfProcessingResponse encryptPdf(MultipartFile file, String password) {
        try {
            return doEncrypt(file.getBytes(), password);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private PdfProcessingResponse doEncrypt(byte[] pdfBytes, String password) {
        Instant startTime = Instant.now();
        byte[] encryptedBytes = doEncryptBytes(pdfBytes, password);

        String fileName = "encrypted_" + System.currentTimeMillis() + ".pdf";
        String downloadUrl = fileStorageService.saveFile(fileName, encryptedBytes);
        Duration processingTime = Duration.between(startTime, Instant.now());

        try (PDDocument doc = Loader.loadPDF(encryptedBytes, password)) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) encryptedBytes.length)
                    .pageCount(doc.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        } catch (IOException e) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) encryptedBytes.length)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        }
    }

    private byte[] doEncryptBytes(byte[] pdfBytes, String password) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            AccessPermission accessPermission = new AccessPermission();
            accessPermission.setCanPrint(false);
            accessPermission.setCanExtractContent(false);
            accessPermission.setCanModify(false);

            StandardProtectionPolicy protectionPolicy = new StandardProtectionPolicy(
                    password, password, accessPermission);
            protectionPolicy.setEncryptionKeyLength(KEY_LENGTH);

            document.protect(protectionPolicy);

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);
            return outputStream.toByteArray();

        } catch (IOException e) {
            log.error("Error encrypting PDF", e);
            throw new PdfProcessingException("Failed to encrypt PDF: " + e.getMessage(), e);
        }
    }

    // ==================== Unlock (Decrypt) ====================

    /**
     * Unlock PDF from URL (API users).
     */
    public PdfProcessingResponse decryptFromUrl(String url, String password) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doDecrypt(pdfBytes, password);
    }

    /**
     * Get raw decrypted bytes from URL (for output=file).
     */
    public byte[] decryptBytesFromUrl(String url, String password) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doDecryptBytes(pdfBytes, password);
    }

    /**
     * Unlock PDF from file upload (Try Now).
     */
    public PdfProcessingResponse decryptPdf(MultipartFile file, String password) {
        try {
            return doDecrypt(file.getBytes(), password);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private PdfProcessingResponse doDecrypt(byte[] pdfBytes, String password) {
        Instant startTime = Instant.now();
        byte[] decryptedBytes = doDecryptBytes(pdfBytes, password);

        String fileName = "decrypted_" + System.currentTimeMillis() + ".pdf";
        String downloadUrl = fileStorageService.saveFile(fileName, decryptedBytes);
        Duration processingTime = Duration.between(startTime, Instant.now());

        try (PDDocument doc = Loader.loadPDF(decryptedBytes)) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) decryptedBytes.length)
                    .pageCount(doc.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        } catch (IOException e) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) decryptedBytes.length)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        }
    }

    private byte[] doDecryptBytes(byte[] pdfBytes, String password) {
        try (PDDocument document = Loader.loadPDF(pdfBytes, password)) {
            if (document.isEncrypted()) {
                document.setAllSecurityToBeRemoved(true);
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);
            return outputStream.toByteArray();

        } catch (InvalidPasswordException e) {
            throw new PdfProcessingException("Incorrect password. Please check and try again.");
        } catch (IOException e) {
            log.error("Error decrypting PDF", e);
            throw new PdfProcessingException("Failed to decrypt PDF: " + e.getMessage(), e);
        }
    }
}
