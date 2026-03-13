package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.GeneratePdfRequest;
import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.microsoft.playwright.*;
import com.microsoft.playwright.options.Media;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class GeneratePdfService {

    private final FileStorageService fileStorageService;

    private Playwright playwright;
    private Browser browser;

    @PostConstruct
    public void init() {
        try {
            playwright = Playwright.create();
            browser = playwright.chromium().launch(new BrowserType.LaunchOptions()
                    .setHeadless(true)
                    .setArgs(List.of(
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                            "--disable-gpu"
                    )));
            log.info("Playwright browser initialized successfully");
        } catch (Exception e) {
            log.error("Failed to initialize Playwright browser. Run: mvn exec:java -e -Dexec.mainClass=com.microsoft.playwright.CLI -Dexec.args=\"install chromium\"", e);
        }
    }

    @PreDestroy
    public void destroy() {
        if (browser != null) browser.close();
        if (playwright != null) playwright.close();
        log.info("Playwright browser closed");
    }

    public PdfProcessingResponse generatePdf(GeneratePdfRequest request) {
        Instant startTime = Instant.now();
        validateRequest(request);

        if (browser == null) {
            throw new PdfProcessingException(
                    "Browser not initialized. Install Chromium: mvn exec:java -e -Dexec.mainClass=com.microsoft.playwright.CLI -Dexec.args=\"install chromium\"");
        }

        try {
            BrowserContext context = browser.newContext(new Browser.NewContextOptions()
                    .setViewportSize(
                            request.getViewPortWidth() != null ? request.getViewPortWidth() : 1080,
                            request.getViewPortHeight() != null ? request.getViewPortHeight() : 720
                    ));

            Page page = context.newPage();

            // Navigate to URL or set HTML content
            if (request.getUrl() != null && !request.getUrl().isBlank()) {
                page.navigate(request.getUrl(), new Page.NavigateOptions()
                        .setTimeout(60000));
            } else {
                String html = request.getHtmlContent();
                // Inject CSS if provided
                if (request.getCssContent() != null && !request.getCssContent().isBlank()) {
                    html = injectCss(html, request.getCssContent());
                }
                page.setContent(html);
            }

            // Wait if specified
            if (request.getWaitTill() != null && request.getWaitTill() > 0) {
                page.waitForTimeout(request.getWaitTill());
            }

            // Emulate print media for better PDF rendering
            page.emulateMedia(new Page.EmulateMediaOptions().setMedia(Media.PRINT));

            // Generate PDF
            byte[] pdfBytes = page.pdf(new Page.PdfOptions()
                    .setFormat("A4")
                    .setPrintBackground(true)
                    .setPreferCSSPageSize(true));

            // Clean up
            page.close();
            context.close();

            // Build filename
            String baseName = (request.getOutputFilename() != null && !request.getOutputFilename().isBlank())
                    ? request.getOutputFilename()
                    : "generated_" + System.currentTimeMillis();
            String fileName = baseName + ".pdf";

            String downloadUrl = fileStorageService.saveFile(fileName, pdfBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) pdfBytes.length)
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (PlaywrightException e) {
            log.error("Playwright error generating PDF", e);
            throw new PdfProcessingException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    /**
     * Returns raw PDF bytes for binary "file" response.
     */
    public byte[] generatePdfBytes(GeneratePdfRequest request) {
        validateRequest(request);

        if (browser == null) {
            throw new PdfProcessingException("Browser not initialized.");
        }

        try {
            BrowserContext context = browser.newContext(new Browser.NewContextOptions()
                    .setViewportSize(
                            request.getViewPortWidth() != null ? request.getViewPortWidth() : 1080,
                            request.getViewPortHeight() != null ? request.getViewPortHeight() : 720
                    ));

            Page page = context.newPage();

            if (request.getUrl() != null && !request.getUrl().isBlank()) {
                page.navigate(request.getUrl(), new Page.NavigateOptions().setTimeout(60000));
            } else {
                String html = request.getHtmlContent();
                if (request.getCssContent() != null && !request.getCssContent().isBlank()) {
                    html = injectCss(html, request.getCssContent());
                }
                page.setContent(html);
            }

            if (request.getWaitTill() != null && request.getWaitTill() > 0) {
                page.waitForTimeout(request.getWaitTill());
            }

            page.emulateMedia(new Page.EmulateMediaOptions().setMedia(Media.PRINT));

            byte[] pdfBytes = page.pdf(new Page.PdfOptions()
                    .setFormat("A4")
                    .setPrintBackground(true)
                    .setPreferCSSPageSize(true));

            page.close();
            context.close();

            return pdfBytes;

        } catch (PlaywrightException e) {
            log.error("Playwright error generating PDF bytes", e);
            throw new PdfProcessingException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    private void validateRequest(GeneratePdfRequest request) {
        boolean hasUrl = request.getUrl() != null && !request.getUrl().isBlank();
        boolean hasHtml = request.getHtmlContent() != null && !request.getHtmlContent().isBlank();

        if (!hasUrl && !hasHtml) {
            throw new PdfProcessingException("Either 'url' or 'html_content' must be provided");
        }
    }

    private String injectCss(String html, String css) {
        String styleTag = "<style>" + css + "</style>";
        if (html.contains("</head>")) {
            return html.replace("</head>", styleTag + "</head>");
        } else if (html.contains("<body")) {
            return html.replace("<body", styleTag + "<body");
        } else {
            return styleTag + html;
        }
    }
}
