package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.state.PDExtendedGraphicsState;
import org.apache.pdfbox.util.Matrix;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfWatermarkService {

    private final FileStorageService fileStorageService;

    public PdfProcessingResponse addWatermark(MultipartFile file, String watermarkText,
                                               float opacity, int fontSize, float rotation) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {

            PDExtendedGraphicsState graphicsState = new PDExtendedGraphicsState();
            graphicsState.setNonStrokingAlphaConstant(opacity);

            for (PDPage page : document.getPages()) {
                try (PDPageContentStream contentStream = new PDPageContentStream(
                        document, page, PDPageContentStream.AppendMode.APPEND, true, true)) {

                    contentStream.setGraphicsStateParameters(graphicsState);
                    contentStream.setNonStrokingColor(Color.GRAY);
                    contentStream.beginText();

                    contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), fontSize);

                    float pageWidth = page.getMediaBox().getWidth();
                    float pageHeight = page.getMediaBox().getHeight();

                    contentStream.setTextMatrix(Matrix.getRotateInstance(
                            Math.toRadians(rotation),
                            pageWidth / 2,
                            pageHeight / 2
                    ));

                    contentStream.showText(watermarkText);
                    contentStream.endText();
                }
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);

            byte[] watermarkedBytes = outputStream.toByteArray();
            String fileName = "watermarked_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, watermarkedBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) watermarkedBytes.length)
                    .pageCount(document.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error adding watermark to PDF", e);
            throw new PdfProcessingException("Failed to add watermark: " + e.getMessage(), e);
        }
    }
}
