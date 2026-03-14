package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.graphics.image.JPEGFactory;
import org.apache.pdfbox.pdmodel.graphics.image.LosslessFactory;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class ImageToPdfService {

    private final FileStorageService fileStorageService;

    /**
     * Convert images from URLs to PDF (API users).
     */
    public PdfProcessingResponse convertFromUrls(List<String> urls, String pageSize) {
        if (urls == null || urls.isEmpty()) {
            throw new PdfProcessingException("At least one image URL is required");
        }
        Instant startTime = Instant.now();

        try (PDDocument document = new PDDocument()) {
            for (String url : urls) {
                byte[] imageBytes = PdfDownloadUtil.downloadPdf(url);
                addImagePage(document, imageBytes, url, pageSize);
            }
            return saveDocument(document, startTime);
        } catch (IOException e) {
            log.error("Error converting images to PDF", e);
            throw new PdfProcessingException("Failed to convert images to PDF: " + e.getMessage(), e);
        }
    }

    /**
     * Get raw PDF bytes from URLs (for output=file).
     */
    public byte[] convertBytesFromUrls(List<String> urls, String pageSize) {
        if (urls == null || urls.isEmpty()) {
            throw new PdfProcessingException("At least one image URL is required");
        }

        try (PDDocument document = new PDDocument()) {
            for (String url : urls) {
                byte[] imageBytes = PdfDownloadUtil.downloadPdf(url);
                addImagePage(document, imageBytes, url, pageSize);
            }
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);
            return outputStream.toByteArray();
        } catch (IOException e) {
            log.error("Error converting images to PDF", e);
            throw new PdfProcessingException("Failed to convert images to PDF: " + e.getMessage(), e);
        }
    }

    /**
     * Convert uploaded images to PDF (Try Now).
     */
    public PdfProcessingResponse convertToPdf(List<MultipartFile> images, String pageSize) {
        if (images == null || images.isEmpty()) {
            throw new PdfProcessingException("At least one image file is required");
        }
        Instant startTime = Instant.now();

        try (PDDocument document = new PDDocument()) {
            for (MultipartFile image : images) {
                byte[] imageBytes = image.getBytes();
                addImagePage(document, imageBytes, image.getOriginalFilename(), pageSize);
            }
            return saveDocument(document, startTime);
        } catch (IOException e) {
            log.error("Error converting images to PDF", e);
            throw new PdfProcessingException("Failed to convert images to PDF: " + e.getMessage(), e);
        }
    }

    private void addImagePage(PDDocument document, byte[] imageBytes, String name, String pageSize) throws IOException {
        PDImageXObject pdImage;
        try {
            pdImage = PDImageXObject.createFromByteArray(document, imageBytes, name);
        } catch (Exception e) {
            // Fallback: use ImageIO which handles more formats (CMYK JPEGs, unknown extensions, etc.)
            BufferedImage bufferedImage = ImageIO.read(new ByteArrayInputStream(imageBytes));
            if (bufferedImage == null) {
                throw new PdfProcessingException("Unsupported image format: " + name);
            }
            // Use JPEG encoding for opaque images, lossless (PNG) for images with alpha
            if (bufferedImage.getColorModel().hasAlpha()) {
                pdImage = LosslessFactory.createFromImage(document, bufferedImage);
            } else {
                pdImage = JPEGFactory.createFromImage(document, bufferedImage);
            }
        }

        float imageWidth = pdImage.getWidth();
        float imageHeight = pdImage.getHeight();

        PDRectangle targetSize = resolvePageSize(pageSize);

        float drawX, drawY, drawWidth, drawHeight;
        PDRectangle actualPageSize;

        if (targetSize == null) {
            // "fit" mode — page matches image dimensions
            actualPageSize = new PDRectangle(imageWidth, imageHeight);
            drawX = 0;
            drawY = 0;
            drawWidth = imageWidth;
            drawHeight = imageHeight;
        } else {
            // Scale image to fit within the target page size, preserving aspect ratio
            actualPageSize = targetSize;
            float pageW = targetSize.getWidth();
            float pageH = targetSize.getHeight();

            float scale = Math.min(pageW / imageWidth, pageH / imageHeight);
            drawWidth = imageWidth * scale;
            drawHeight = imageHeight * scale;
            drawX = (pageW - drawWidth) / 2;
            drawY = (pageH - drawHeight) / 2;
        }

        PDPage page = new PDPage(actualPageSize);
        document.addPage(page);

        try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
            contentStream.drawImage(pdImage, drawX, drawY, drawWidth, drawHeight);
        }
    }

    private PdfProcessingResponse saveDocument(PDDocument document, Instant startTime) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        document.save(outputStream);

        byte[] pdfBytes = outputStream.toByteArray();
        String fileName = "images_to_pdf_" + System.currentTimeMillis() + ".pdf";
        String downloadUrl = fileStorageService.saveFile(fileName, pdfBytes);

        Duration processingTime = Duration.between(startTime, Instant.now());

        return PdfProcessingResponse.builder()
                .fileName(fileName)
                .downloadUrl(downloadUrl)
                .fileSizeBytes((long) pdfBytes.length)
                .pageCount(document.getNumberOfPages())
                .processingTime(processingTime.toMillis() + "ms")
                .build();
    }

    private PDRectangle resolvePageSize(String pageSize) {
        if (pageSize == null || pageSize.isBlank() || "fit".equalsIgnoreCase(pageSize.trim())) {
            return null; // fit to image
        }
        return switch (pageSize.toUpperCase().trim()) {
            case "A3" -> PDRectangle.A3;
            case "A4" -> PDRectangle.A4;
            case "A5" -> PDRectangle.A5;
            case "LETTER" -> PDRectangle.LETTER;
            case "LEGAL" -> PDRectangle.LEGAL;
            default -> null; // unknown → fit
        };
    }
}
