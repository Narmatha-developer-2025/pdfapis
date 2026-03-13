package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.ParseExtractRequest;
import com.dreamtusk.demo.dto.TextExtractionResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class ParseExtractService {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(30))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    /**
     * Parse & Extract from URL (API usage).
     */
    public TextExtractionResponse parseAndExtract(ParseExtractRequest request) {
        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new PdfProcessingException("'url' is required");
        }

        byte[] pdfBytes = downloadPdf(request.getUrl());
        String mode = request.getMode() != null ? request.getMode() : "text";
        String pages = request.getPages() != null ? request.getPages() : "all";

        return extract(pdfBytes, request.getUrl(), mode, pages);
    }

    /**
     * Parse & Extract from uploaded file (website Try Now).
     */
    public TextExtractionResponse parseAndExtract(MultipartFile file, String mode, String pages) {
        try {
            byte[] pdfBytes = file.getBytes();
            String resolvedMode = (mode != null && !mode.isBlank()) ? mode : "text";
            String resolvedPages = (pages != null && !pages.isBlank()) ? pages : "all";

            return extract(pdfBytes, file.getOriginalFilename(), resolvedMode, resolvedPages);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private TextExtractionResponse extract(byte[] pdfBytes, String sourceName, String mode, String pages) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            int totalPages = document.getNumberOfPages();
            Set<Integer> pageSet = parsePageFilter(pages, totalPages);

            StringBuilder textBuilder = new StringBuilder();

            for (int pageNum : pageSet) {
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setStartPage(pageNum);
                stripper.setEndPage(pageNum);
                String pageText = stripper.getText(document).trim();

                if ("structured".equalsIgnoreCase(mode)) {
                    textBuilder.append("--- Page ").append(pageNum).append(" ---\n");
                }
                textBuilder.append(pageText).append("\n");
            }

            String extractedText = textBuilder.toString().trim();
            int wordCount = extractedText.isEmpty() ? 0 : extractedText.split("\\s+").length;

            Map<String, String> metadata = new HashMap<>();
            metadata.put("source", sourceName);
            metadata.put("total_pages", String.valueOf(totalPages));
            metadata.put("pages_extracted", String.valueOf(pageSet.size()));

            if ("structured".equalsIgnoreCase(mode)) {
                PDDocumentInformation info = document.getDocumentInformation();
                if (info.getTitle() != null) metadata.put("title", info.getTitle());
                if (info.getAuthor() != null) metadata.put("author", info.getAuthor());
                if (info.getSubject() != null) metadata.put("subject", info.getSubject());
                if (info.getKeywords() != null) metadata.put("keywords", info.getKeywords());
                if (info.getCreator() != null) metadata.put("creator", info.getCreator());
                if (info.getProducer() != null) metadata.put("producer", info.getProducer());
                if (info.getCreationDate() != null) metadata.put("creation_date", info.getCreationDate().getTime().toString());
                if (info.getModificationDate() != null) metadata.put("modification_date", info.getModificationDate().getTime().toString());
                metadata.put("encrypted", String.valueOf(document.isEncrypted()));
                metadata.put("file_size_bytes", String.valueOf(pdfBytes.length));
            }

            Duration processingTime = Duration.between(startTime, Instant.now());

            return TextExtractionResponse.builder()
                    .extractedText(extractedText)
                    .pageCount(pageSet.size())
                    .wordCount(wordCount)
                    .metadata(metadata)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error parsing PDF", e);
            throw new PdfProcessingException("Failed to parse PDF: " + e.getMessage(), e);
        }
    }

    private byte[] downloadPdf(String url) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(60))
                    .GET()
                    .build();

            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());

            if (response.statusCode() != 200) {
                throw new PdfProcessingException("Failed to download PDF from URL. HTTP status: " + response.statusCode());
            }

            return response.body();
        } catch (PdfProcessingException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error downloading PDF from URL: {}", url, e);
            throw new PdfProcessingException("Failed to download PDF from URL: " + e.getMessage(), e);
        }
    }

    /**
     * Parse page filter string into a sorted set of page numbers.
     * Supports: "all", "1-3", "5", "1,3,5-8"
     */
    private Set<Integer> parsePageFilter(String pages, int totalPages) {
        if (pages == null || pages.isBlank() || "all".equalsIgnoreCase(pages.trim())) {
            TreeSet<Integer> all = new TreeSet<>();
            for (int i = 1; i <= totalPages; i++) all.add(i);
            return all;
        }

        TreeSet<Integer> pageSet = new TreeSet<>();
        String[] parts = pages.split(",");
        for (String part : parts) {
            part = part.trim();
            if (part.contains("-")) {
                String[] range = part.split("-");
                int start = Integer.parseInt(range[0].trim());
                int end = Integer.parseInt(range[1].trim());
                for (int i = Math.max(1, start); i <= Math.min(end, totalPages); i++) {
                    pageSet.add(i);
                }
            } else {
                int page = Integer.parseInt(part);
                if (page >= 1 && page <= totalPages) {
                    pageSet.add(page);
                }
            }
        }

        if (pageSet.isEmpty()) {
            throw new PdfProcessingException("No valid pages found for filter: " + pages + ". Document has " + totalPages + " pages.");
        }

        return pageSet;
    }
}
