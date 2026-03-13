package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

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

    public PdfProcessingResponse convertToPdf(List<MultipartFile> images) {
        Instant startTime = Instant.now();

        if (images == null || images.isEmpty()) {
            throw new PdfProcessingException("At least one image file is required");
        }

        try (PDDocument document = new PDDocument()) {

            for (MultipartFile image : images) {
                byte[] imageBytes = image.getBytes();
                PDImageXObject pdImage = PDImageXObject.createFromByteArray(
                        document, imageBytes, image.getOriginalFilename());

                float imageWidth = pdImage.getWidth();
                float imageHeight = pdImage.getHeight();

                PDRectangle pageSize = new PDRectangle(imageWidth, imageHeight);
                PDPage page = new PDPage(pageSize);
                document.addPage(page);

                try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                    contentStream.drawImage(pdImage, 0, 0, imageWidth, imageHeight);
                }
            }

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

        } catch (IOException e) {
            log.error("Error converting images to PDF", e);
            throw new PdfProcessingException("Failed to convert images to PDF: " + e.getMessage(), e);
        }
    }
}
