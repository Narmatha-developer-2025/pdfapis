package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfToImageService {

    private final FileStorageService fileStorageService;

    public List<PdfProcessingResponse> convertToImages(MultipartFile file, String format, int dpi) {
        Instant startTime = Instant.now();

        String imageFormat = (format != null && !format.isBlank()) ? format.toLowerCase() : "png";
        if (dpi <= 0) dpi = 150;

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFRenderer renderer = new PDFRenderer(document);
            List<PdfProcessingResponse> responses = new ArrayList<>();

            for (int i = 0; i < document.getNumberOfPages(); i++) {
                BufferedImage image = renderer.renderImageWithDPI(i, dpi, ImageType.RGB);

                ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
                ImageIO.write(image, imageFormat, outputStream);

                byte[] imageBytes = outputStream.toByteArray();
                String fileName = "page_" + (i + 1) + "_" + System.currentTimeMillis() + "." + imageFormat;
                String downloadUrl = fileStorageService.saveFile(fileName, imageBytes);

                Duration processingTime = Duration.between(startTime, Instant.now());

                responses.add(PdfProcessingResponse.builder()
                        .fileName(fileName)
                        .downloadUrl(downloadUrl)
                        .fileSizeBytes((long) imageBytes.length)
                        .pageCount(1)
                        .processingTime(processingTime.toMillis() + "ms")
                        .build());
            }

            return responses;

        } catch (IOException e) {
            log.error("Error converting PDF to images", e);
            throw new PdfProcessingException("Failed to convert PDF to images: " + e.getMessage(), e);
        }
    }
}
