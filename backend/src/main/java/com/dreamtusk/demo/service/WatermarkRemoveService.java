package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSArray;
import org.apache.pdfbox.cos.COSDictionary;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.cos.COSObject;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

@Service
@Slf4j
@RequiredArgsConstructor
public class WatermarkRemoveService {

    private final FileStorageService fileStorageService;

    public PdfProcessingResponse removeWatermark(MultipartFile file) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {

            for (PDPage page : document.getPages()) {
                // Remove watermark annotations
                if (page.getAnnotations() != null) {
                    page.getAnnotations().removeIf(annotation -> {
                        String subtype = annotation.getSubtype();
                        return "Watermark".equalsIgnoreCase(subtype);
                    });
                }

                // Remove optional content groups (OCG) commonly used for watermarks
                COSDictionary pageDict = page.getCOSObject();
                COSDictionary resources = pageDict.getCOSDictionary(COSName.RESOURCES);
                if (resources != null) {
                    COSDictionary properties = resources.getCOSDictionary(COSName.PROPERTIES);
                    if (properties != null) {
                        for (COSName key : properties.keySet()) {
                            COSDictionary ocg = properties.getCOSDictionary(key);
                            if (ocg != null) {
                                String name = ocg.getString(COSName.NAME);
                                if (name != null && name.toLowerCase().contains("watermark")) {
                                    properties.removeItem(key);
                                }
                            }
                        }
                    }
                }
            }

            // Remove document-level watermark catalog entries
            COSDictionary catalog = document.getDocumentCatalog().getCOSObject();
            catalog.removeItem(COSName.getPDFName("Watermark"));

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);

            byte[] cleanedBytes = outputStream.toByteArray();
            String fileName = "no_watermark_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, cleanedBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) cleanedBytes.length)
                    .pageCount(document.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error removing watermark from PDF", e);
            throw new PdfProcessingException("Failed to remove watermark: " + e.getMessage(), e);
        }
    }
}
