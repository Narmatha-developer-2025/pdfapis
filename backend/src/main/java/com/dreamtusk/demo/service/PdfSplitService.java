package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.multipdf.Splitter;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfSplitService {

    private final FileStorageService fileStorageService;

    public List<PdfProcessingResponse> splitPdf(MultipartFile file, int pagesPerSplit) {
        Instant startTime = Instant.now();

        if (pagesPerSplit < 1) {
            throw new PdfProcessingException("Pages per split must be at least 1");
        }

        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            Splitter splitter = new Splitter();
            splitter.setSplitAtPage(pagesPerSplit);

            List<PDDocument> splitDocuments = splitter.split(document);
            List<PdfProcessingResponse> responses = new ArrayList<>();

            for (int i = 0; i < splitDocuments.size(); i++) {
                PDDocument splitDoc = splitDocuments.get(i);
                ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

                splitDoc.save(outputStream);
                splitDoc.close();

                byte[] pdfBytes = outputStream.toByteArray();
                String fileName = "split_" + (i + 1) + "_" + System.currentTimeMillis() + ".pdf";
                String downloadUrl = fileStorageService.saveFile(fileName, pdfBytes);

                Duration processingTime = Duration.between(startTime, Instant.now());

                responses.add(PdfProcessingResponse.builder()
                        .fileName(fileName)
                        .downloadUrl(downloadUrl)
                        .fileSizeBytes((long) pdfBytes.length)
                        .pageCount(splitDoc.getNumberOfPages())
                        .processingTime(processingTime.toMillis() + "ms")
                        .build());
            }

            return responses;

        } catch (IOException e) {
            log.error("Error splitting PDF", e);
            throw new PdfProcessingException("Failed to split PDF: " + e.getMessage(), e);
        }
    }
}
