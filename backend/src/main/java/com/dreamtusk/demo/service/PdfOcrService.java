package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.TextExtractionResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfOcrService {

    @Value("${app.ocr.tessdata-path:/usr/share/tesseract-ocr/4.00/tessdata}")
    private String tessdataPath;

    @Value("${app.ocr.language:eng}")
    private String language;

    public TextExtractionResponse ocrPdf(MultipartFile file) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFRenderer renderer = new PDFRenderer(document);
            Tesseract tesseract = new Tesseract();
            tesseract.setDatapath(tessdataPath);
            tesseract.setLanguage(language);

            StringBuilder fullText = new StringBuilder();
            int pageCount = document.getNumberOfPages();

            for (int i = 0; i < pageCount; i++) {
                BufferedImage image = renderer.renderImageWithDPI(i, 300, ImageType.GRAY);
                String pageText = tesseract.doOCR(image);
                fullText.append("--- Page ").append(i + 1).append(" ---\n");
                fullText.append(pageText).append("\n");
            }

            String extractedText = fullText.toString().trim();
            int wordCount = extractedText.isEmpty() ? 0 : extractedText.split("\\s+").length;

            Duration processingTime = Duration.between(startTime, Instant.now());

            Map<String, String> metadata = new HashMap<>();
            metadata.put("source_file", file.getOriginalFilename());
            metadata.put("total_pages", String.valueOf(pageCount));
            metadata.put("ocr_language", language);

            return TextExtractionResponse.builder()
                    .extractedText(extractedText)
                    .pageCount(pageCount)
                    .wordCount(wordCount)
                    .metadata(metadata)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error during PDF OCR", e);
            throw new PdfProcessingException("Failed to OCR PDF: " + e.getMessage(), e);
        } catch (TesseractException e) {
            log.error("Tesseract OCR error", e);
            throw new PdfProcessingException("OCR processing failed: " + e.getMessage(), e);
        }
    }
}
