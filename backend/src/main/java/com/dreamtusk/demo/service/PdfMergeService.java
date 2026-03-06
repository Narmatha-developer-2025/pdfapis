package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.multipdf.PDFMergerUtility;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.Loader;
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
public class PdfMergeService {

    private final FileStorageService fileStorageService;

    public PdfProcessingResponse mergePdfs(List<MultipartFile> files) {
        Instant startTime = Instant.now();

        if (files == null || files.size() < 2) {
            throw new PdfProcessingException("At least two PDF files are required for merging");
        }

        try {
            PDFMergerUtility pdfMerger = new PDFMergerUtility();
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            for (MultipartFile file : files) {
                if (!file.getContentType().equals("application/pdf")) {
                    throw new PdfProcessingException("All files must be PDF format");
                }
                byte[] fileBytes = file.getBytes();
                pdfMerger.addSource(new RandomAccessReadBuffer(fileBytes));
            }

            pdfMerger.setDestinationStream(outputStream);
            pdfMerger.mergeDocuments(null);

            byte[] mergedPdfBytes = outputStream.toByteArray();
            String fileName = "merged_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, mergedPdfBytes);

            int pageCount = getPageCount(mergedPdfBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) mergedPdfBytes.length)
                    .pageCount(pageCount)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error merging PDFs", e);
            throw new PdfProcessingException("Failed to merge PDF files: " + e.getMessage(), e);
        }
    }

    private int getPageCount(byte[] pdfBytes) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            return document.getNumberOfPages();
        } catch (IOException e) {
            log.warn("Could not determine page count", e);
            return 0;
        }
    }
}
