package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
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
import java.util.Set;
import java.util.TreeSet;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfToImageService {

    private static final int DEFAULT_DPI = 150;

    private final FileStorageService fileStorageService;

    /**
     * Convert PDF from URL to images (API users).
     */
    public List<PdfProcessingResponse> convertFromUrl(String url, String format, String pages) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doConvert(pdfBytes, format, pages);
    }

    /**
     * Convert uploaded PDF to images (Try Now).
     */
    public List<PdfProcessingResponse> convertToImages(MultipartFile file, String format, String pages) {
        try {
            return doConvert(file.getBytes(), format, pages);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private List<PdfProcessingResponse> doConvert(byte[] pdfBytes, String format, String pages) {
        Instant startTime = Instant.now();

        String imageFormat = resolveFormat(format);

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDFRenderer renderer = new PDFRenderer(document);
            int totalPages = document.getNumberOfPages();
            Set<Integer> pageSet = parsePageFilter(pages, totalPages);

            List<PdfProcessingResponse> responses = new ArrayList<>();

            for (int pageNum : pageSet) {
                int pageIndex = pageNum - 1; // 0-based
                BufferedImage image = renderer.renderImageWithDPI(pageIndex, DEFAULT_DPI, ImageType.RGB);

                ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
                ImageIO.write(image, imageFormat, outputStream);

                byte[] imageBytes = outputStream.toByteArray();
                String fileName = "page_" + pageNum + "_" + System.currentTimeMillis() + "." + imageFormat;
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

    private String resolveFormat(String format) {
        if (format == null || format.isBlank()) return "png";
        String f = format.toLowerCase().trim();
        return switch (f) {
            case "jpg", "jpeg" -> "jpg";
            case "png" -> "png";
            default -> "png";
        };
    }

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
            throw new PdfProcessingException("No valid pages for filter: " + pages + ". Document has " + totalPages + " pages.");
        }
        return pageSet;
    }
}
