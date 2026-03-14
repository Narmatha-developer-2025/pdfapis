package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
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

    /**
     * Add watermark from URL (API users).
     */
    public PdfProcessingResponse addWatermarkFromUrl(String url, String watermarkText,
                                                      float opacity, int fontSize, float rotation, String color) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doAddWatermark(pdfBytes, watermarkText, opacity, fontSize, rotation, color);
    }

    /**
     * Get raw watermarked bytes from URL (for output=file).
     */
    public byte[] addWatermarkBytesFromUrl(String url, String watermarkText,
                                            float opacity, int fontSize, float rotation, String color) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doAddWatermarkBytes(pdfBytes, watermarkText, opacity, fontSize, rotation, color);
    }

    /**
     * Add watermark from file upload (Try Now).
     */
    public PdfProcessingResponse addWatermark(MultipartFile file, String watermarkText,
                                               float opacity, int fontSize, float rotation, String color) {
        try {
            return doAddWatermark(file.getBytes(), watermarkText, opacity, fontSize, rotation, color);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private PdfProcessingResponse doAddWatermark(byte[] pdfBytes, String watermarkText,
                                                  float opacity, int fontSize, float rotation, String color) {
        Instant startTime = Instant.now();
        byte[] watermarkedBytes = doAddWatermarkBytes(pdfBytes, watermarkText, opacity, fontSize, rotation, color);

        String fileName = "watermarked_" + System.currentTimeMillis() + ".pdf";
        String downloadUrl = fileStorageService.saveFile(fileName, watermarkedBytes);
        Duration processingTime = Duration.between(startTime, Instant.now());

        try (PDDocument doc = Loader.loadPDF(watermarkedBytes)) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) watermarkedBytes.length)
                    .pageCount(doc.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        } catch (IOException e) {
            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) watermarkedBytes.length)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();
        }
    }

    private byte[] doAddWatermarkBytes(byte[] pdfBytes, String watermarkText,
                                        float opacity, int fontSize, float rotation, String color) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDExtendedGraphicsState graphicsState = new PDExtendedGraphicsState();
            graphicsState.setNonStrokingAlphaConstant(opacity);

            Color watermarkColor = parseColor(color);

            for (PDPage page : document.getPages()) {
                try (PDPageContentStream contentStream = new PDPageContentStream(
                        document, page, PDPageContentStream.AppendMode.APPEND, true, true)) {

                    contentStream.setGraphicsStateParameters(graphicsState);
                    contentStream.setNonStrokingColor(watermarkColor);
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
            return outputStream.toByteArray();

        } catch (IOException e) {
            log.error("Error adding watermark to PDF", e);
            throw new PdfProcessingException("Failed to add watermark: " + e.getMessage(), e);
        }
    }

    private Color parseColor(String hex) {
        if (hex == null || hex.isBlank()) return Color.GRAY;
        try {
            String clean = hex.startsWith("#") ? hex.substring(1) : hex;
            return new Color(Integer.parseInt(clean, 16));
        } catch (Exception e) {
            return Color.GRAY;
        }
    }
}
