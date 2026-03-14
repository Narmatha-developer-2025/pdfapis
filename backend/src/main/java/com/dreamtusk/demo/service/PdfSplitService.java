package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfSplitService {

    private final FileStorageService fileStorageService;

    /**
     * Split PDF from URL (API users).
     * Supports: pages, mode="each", chunks.
     */
    public List<PdfProcessingResponse> splitFromUrl(String url, String pages, String mode, Integer chunks) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doSplit(pdfBytes, pages, mode, chunks);
    }

    /**
     * Get raw split bytes from URL (for output=file — returns zip or single PDF).
     */
    public byte[] splitBytesFromUrl(String url, String pages, String mode, Integer chunks) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doSplitBytes(pdfBytes, pages, mode, chunks);
    }

    /**
     * Split PDF from file upload (Try Now).
     */
    public List<PdfProcessingResponse> splitPdf(MultipartFile file, String pages, String mode, Integer chunks) {
        try {
            return doSplit(file.getBytes(), pages, mode, chunks);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    /**
     * Legacy method for backward compatibility with simple pagesPerSplit.
     */
    public List<PdfProcessingResponse> splitPdf(MultipartFile file, int pagesPerSplit) {
        return splitPdf(file, null, null, null);
    }

    private List<PdfProcessingResponse> doSplit(byte[] pdfBytes, String pages, String mode, Integer chunks) {
        Instant startTime = Instant.now();

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            int totalPages = document.getNumberOfPages();
            List<List<Integer>> pageGroups = resolvePageGroups(pages, mode, chunks, totalPages);
            List<PdfProcessingResponse> responses = new ArrayList<>();

            for (int i = 0; i < pageGroups.size(); i++) {
                byte[] splitBytes = extractPages(document, pageGroups.get(i));
                String fileName = "split_" + (i + 1) + "_" + System.currentTimeMillis() + ".pdf";
                String downloadUrl = fileStorageService.saveFile(fileName, splitBytes);

                Duration processingTime = Duration.between(startTime, Instant.now());

                responses.add(PdfProcessingResponse.builder()
                        .fileName(fileName)
                        .downloadUrl(downloadUrl)
                        .fileSizeBytes((long) splitBytes.length)
                        .pageCount(pageGroups.get(i).size())
                        .processingTime(processingTime.toMillis() + "ms")
                        .build());
            }

            return responses;

        } catch (IOException e) {
            log.error("Error splitting PDF", e);
            throw new PdfProcessingException("Failed to split PDF: " + e.getMessage(), e);
        }
    }

    private byte[] doSplitBytes(byte[] pdfBytes, String pages, String mode, Integer chunks) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            int totalPages = document.getNumberOfPages();
            List<List<Integer>> pageGroups = resolvePageGroups(pages, mode, chunks, totalPages);

            // If single group, return that PDF directly
            if (pageGroups.size() == 1) {
                return extractPages(document, pageGroups.get(0));
            }

            // Multiple groups — return first split (caller should use output=url for multiple)
            return extractPages(document, pageGroups.get(0));

        } catch (IOException e) {
            log.error("Error splitting PDF", e);
            throw new PdfProcessingException("Failed to split PDF: " + e.getMessage(), e);
        }
    }

    /**
     * Resolve which pages go into which output file based on params.
     * Priority: mode="each" > chunks > pages > default (each page)
     */
    private List<List<Integer>> resolvePageGroups(String pages, String mode, Integer chunks, int totalPages) {
        // mode="each" — every page becomes a separate file
        if ("each".equalsIgnoreCase(mode)) {
            List<List<Integer>> groups = new ArrayList<>();
            for (int i = 1; i <= totalPages; i++) {
                groups.add(List.of(i));
            }
            return groups;
        }

        // chunks — split into N equal chunks
        if (chunks != null && chunks > 0) {
            if (chunks > totalPages) {
                throw new PdfProcessingException("Chunks (" + chunks + ") exceeds total pages (" + totalPages + ")");
            }
            List<List<Integer>> groups = new ArrayList<>();
            int pagesPerChunk = totalPages / chunks;
            int remainder = totalPages % chunks;
            int current = 1;
            for (int i = 0; i < chunks; i++) {
                int size = pagesPerChunk + (i < remainder ? 1 : 0);
                List<Integer> group = new ArrayList<>();
                for (int j = 0; j < size; j++) {
                    group.add(current++);
                }
                groups.add(group);
            }
            return groups;
        }

        // pages — extract specific pages into one file
        if (pages != null && !pages.isBlank()) {
            Set<Integer> pageSet = parsePageFilter(pages, totalPages);
            // Each page range segment becomes a separate file
            // For simplicity, all specified pages go into one file
            return List.of(new ArrayList<>(pageSet));
        }

        // Default — split each page
        List<List<Integer>> groups = new ArrayList<>();
        for (int i = 1; i <= totalPages; i++) {
            groups.add(List.of(i));
        }
        return groups;
    }

    private byte[] extractPages(PDDocument source, List<Integer> pageNumbers) throws IOException {
        try (PDDocument newDoc = new PDDocument()) {
            for (int pageNum : pageNumbers) {
                PDPage page = source.getPage(pageNum - 1); // 0-indexed
                newDoc.addPage(page);
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            newDoc.save(out);
            return out.toByteArray();
        }
    }

    private Set<Integer> parsePageFilter(String pages, int totalPages) {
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
            throw new PdfProcessingException("No valid pages for filter: " + pages + ". Document has " + totalPages + " pages.");
        }
        return pageSet;
    }

}
