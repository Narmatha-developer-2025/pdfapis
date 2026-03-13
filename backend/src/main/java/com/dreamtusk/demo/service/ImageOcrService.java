package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.TextExtractionResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class ImageOcrService {

    @Value("${app.ocr.tessdata-path:/usr/share/tesseract-ocr/4.00/tessdata}")
    private String tessdataPath;

    @Value("${app.ocr.language:eng}")
    private String language;

    public TextExtractionResponse ocrImage(MultipartFile file) {
        Instant startTime = Instant.now();

        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                throw new PdfProcessingException("Invalid image file: " + file.getOriginalFilename());
            }

            Tesseract tesseract = new Tesseract();
            tesseract.setDatapath(tessdataPath);
            tesseract.setLanguage(language);

            String extractedText = tesseract.doOCR(image).trim();
            int wordCount = extractedText.isEmpty() ? 0 : extractedText.split("\\s+").length;

            Duration processingTime = Duration.between(startTime, Instant.now());

            Map<String, String> metadata = new HashMap<>();
            metadata.put("source_file", file.getOriginalFilename());
            metadata.put("image_width", String.valueOf(image.getWidth()));
            metadata.put("image_height", String.valueOf(image.getHeight()));
            metadata.put("ocr_language", language);

            return TextExtractionResponse.builder()
                    .extractedText(extractedText)
                    .pageCount(1)
                    .wordCount(wordCount)
                    .metadata(metadata)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error reading image for OCR", e);
            throw new PdfProcessingException("Failed to read image: " + e.getMessage(), e);
        } catch (TesseractException e) {
            log.error("Tesseract OCR error", e);
            throw new PdfProcessingException("OCR processing failed: " + e.getMessage(), e);
        }
    }
}
