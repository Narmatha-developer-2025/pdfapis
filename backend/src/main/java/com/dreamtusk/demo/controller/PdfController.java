package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.*;
import com.dreamtusk.demo.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;

@RestController
@RequestMapping("/api/pdf")
@RequiredArgsConstructor
@Tag(name = "PDF Operations", description = "APIs for PDF manipulation and processing")
public class PdfController {

    private final GeneratePdfService generatePdfService;
    private final ParseExtractService parseExtractService;
    private final PdfMergeService pdfMergeService;
    private final PdfSplitService pdfSplitService;
    private final PdfCompressService pdfCompressService;
    private final PdfWatermarkService pdfWatermarkService;
    private final PdfEncryptionService pdfEncryptionService;
    private final PdfToImageService pdfToImageService;
    private final ImageToPdfService imageToPdfService;
    private final UsageService usageService;

    // ==================== 1. Generate PDF ====================

    @PostMapping(value = "/generate")
    @Operation(summary = "Generate PDF from URL, HTML content, or HTML+CSS")
    public ResponseEntity<?> generatePdf(@RequestBody GeneratePdfRequest request) {

        if ("file".equalsIgnoreCase(request.getOutputFormat())) {
            byte[] pdfBytes = generatePdfService.generatePdfBytes(request);
            usageService.consumeUsage("generate-pdf");

            String filename = (request.getOutputFilename() != null && !request.getOutputFilename().isBlank())
                    ? request.getOutputFilename() + ".pdf"
                    : "generated.pdf";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());
            headers.setContentLength(pdfBytes.length);

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(generatePdfService.generatePdf(request));
        usageService.consumeUsage("generate-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDF generated successfully", response));
    }

    // ==================== 2. Parse & Extract (URL — API) ====================

    @PostMapping(value = "/parse-extract", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Extract text and metadata from a PDF via URL")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> parseExtractFromUrl(
            @RequestBody ParseExtractRequest request) {

        TextExtractionResponse response = parseExtractService.parseAndExtract(request);
        usageService.consumeUsage("parse-extract");
        return ResponseEntity.ok(ApiResponse.success("PDF parsed successfully", response));
    }

    // ==================== 2. Parse & Extract (File — Try Now) ====================

    @PostMapping(value = "/parse-extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Extract text and metadata from an uploaded PDF")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> parseExtractFromFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "mode", defaultValue = "text") String mode,
            @RequestParam(value = "pages", defaultValue = "all") String pages) {

        TextExtractionResponse response = parseExtractService.parseAndExtract(file, mode, pages);
        usageService.consumeUsage("parse-extract");
        return ResponseEntity.ok(ApiResponse.success("PDF parsed successfully", response));
    }

    // ==================== 3. Merge PDF (URLs — API) ====================

    @PostMapping(value = "/merge", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Merge multiple PDFs from URLs")
    public ResponseEntity<?> mergePdfsFromUrls(@RequestBody PdfMergeRequest request) {

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfMergeService.mergePdfsBytesFromUrls(request.getUrls());
            usageService.consumeUsage("merge-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("merged.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(pdfMergeService.mergePdfsFromUrls(request.getUrls()));
        usageService.consumeUsage("merge-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDFs merged successfully", response));
    }

    // ==================== 3. Merge PDF (File — Try Now) ====================

    @PostMapping(value = "/merge", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Merge multiple uploaded PDF files into one")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> mergePdfs(
            @RequestParam("files") List<MultipartFile> files) {

        PdfProcessingResponse response = pdfMergeService.mergePdfs(files);
        usageService.consumeUsage("merge-pdf");
        return ResponseEntity.ok(ApiResponse.success("PDFs merged successfully", response));
    }

    // ==================== 4. Split PDF (URL — API) ====================

    @PostMapping(value = "/split", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Split a PDF from URL into multiple documents")
    public ResponseEntity<?> splitPdfFromUrl(@RequestBody PdfSplitRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfSplitService.splitBytesFromUrl(
                    request.getUrl(), request.getPages(), request.getMode(), request.getChunks());
            usageService.consumeUsage("split-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("split.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        List<PdfProcessingResponse> responses = pdfSplitService.splitFromUrl(
                request.getUrl(), request.getPages(), request.getMode(), request.getChunks());
        usageService.consumeUsage("split-pdf");
        responses.forEach(this::withFullUrl);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDF split successfully", responses));
    }

    // ==================== 4. Split PDF (File — Try Now) ====================

    @PostMapping(value = "/split", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Split an uploaded PDF into multiple documents")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> splitPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "pages", required = false) String pages,
            @RequestParam(value = "mode", required = false) String mode,
            @RequestParam(value = "chunks", required = false) Integer chunks) {

        List<PdfProcessingResponse> responses = pdfSplitService.splitPdf(file, pages, mode, chunks);
        usageService.consumeUsage("split-pdf");
        return ResponseEntity.ok(ApiResponse.success("PDF split successfully", responses));
    }

    // ==================== 5. Compress PDF (URL — API) ====================

    @PostMapping(value = "/compress", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Compress a PDF from URL")
    public ResponseEntity<?> compressPdfFromUrl(@RequestBody PdfCompressRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfCompressService.compressBytesFromUrl(request.getUrl(), request.getCompression());
            usageService.consumeUsage("compress-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("compressed.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(pdfCompressService.compressFromUrl(request.getUrl(), request.getCompression()));
        usageService.consumeUsage("compress-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDF compressed successfully", response));
    }

    // ==================== 5. Compress PDF (File — Try Now) ====================

    @PostMapping(value = "/compress", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Compress an uploaded PDF file to reduce size")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> compressPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "quality", defaultValue = "MEDIUM") String quality) {

        PdfProcessingResponse response = pdfCompressService.compressPdf(file, quality);
        usageService.consumeUsage("compress-pdf");
        return ResponseEntity.ok(ApiResponse.success("PDF compressed successfully", response));
    }

    // ==================== 6. Lock PDF (URL — API) ====================

    @PostMapping(value = "/lock", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Lock a PDF from URL with password protection")
    public ResponseEntity<?> lockPdfFromUrl(@RequestBody PdfLockRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'password' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfEncryptionService.encryptBytesFromUrl(
                    request.getUrl(), request.getPassword());
            usageService.consumeUsage("lock-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("encrypted.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(pdfEncryptionService.encryptFromUrl(
                request.getUrl(), request.getPassword()));
        usageService.consumeUsage("lock-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDF locked successfully", response));
    }

    // ==================== 6. Lock PDF (File — Try Now) ====================

    @PostMapping(value = "/lock", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Lock an uploaded PDF file with password protection")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> lockPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password) {

        PdfProcessingResponse response = pdfEncryptionService.encryptPdf(file, password);
        usageService.consumeUsage("lock-pdf");
        return ResponseEntity.ok(ApiResponse.success("PDF locked successfully", response));
    }

    // ==================== 7. Unlock PDF (URL — API) ====================

    @PostMapping(value = "/unlock", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Unlock a password-protected PDF from URL")
    public ResponseEntity<?> unlockPdfFromUrl(@RequestBody PdfUnlockRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'password' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfEncryptionService.decryptBytesFromUrl(request.getUrl(), request.getPassword());
            usageService.consumeUsage("unlock-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("decrypted.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(pdfEncryptionService.decryptFromUrl(
                request.getUrl(), request.getPassword()));
        usageService.consumeUsage("unlock-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("PDF unlocked successfully", response));
    }

    // ==================== 7. Unlock PDF (File — Try Now) ====================

    @PostMapping(value = "/unlock", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Unlock an uploaded password-protected PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> unlockPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password) {

        PdfProcessingResponse response = pdfEncryptionService.decryptPdf(file, password);
        usageService.consumeUsage("unlock-pdf");
        return ResponseEntity.ok(ApiResponse.success("PDF unlocked successfully", response));
    }

    // ==================== 8. Add Watermark (URL — API) ====================

    @PostMapping(value = "/add-watermark", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Add watermark to a PDF from URL")
    public ResponseEntity<?> addWatermarkFromUrl(@RequestBody PdfWatermarkRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }
        if (request.getText() == null || request.getText().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'text' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = pdfWatermarkService.addWatermarkBytesFromUrl(
                    request.getUrl(), request.getText(), request.getOpacity(),
                    request.getFontSize(), request.getRotation(), request.getColor());
            usageService.consumeUsage("add-watermark");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("watermarked.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(pdfWatermarkService.addWatermarkFromUrl(
                request.getUrl(), request.getText(), request.getOpacity(),
                request.getFontSize(), request.getRotation(), request.getColor()));
        usageService.consumeUsage("add-watermark");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("Watermark added successfully", response));
    }

    // ==================== 8. Add Watermark (File — Try Now) ====================

    @PostMapping(value = "/add-watermark", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Add watermark to an uploaded PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> addWatermark(
            @RequestParam("file") MultipartFile file,
            @RequestParam("text") String watermarkText,
            @RequestParam(value = "opacity", defaultValue = "0.3") float opacity,
            @RequestParam(value = "fontSize", defaultValue = "50") int fontSize,
            @RequestParam(value = "rotation", defaultValue = "45") float rotation,
            @RequestParam(value = "color", defaultValue = "#808080") String color) {

        PdfProcessingResponse response = pdfWatermarkService.addWatermark(
                file, watermarkText, opacity, fontSize, rotation, color);
        usageService.consumeUsage("add-watermark");
        return ResponseEntity.ok(ApiResponse.success("Watermark added successfully", response));
    }

    // ==================== 9. PDF to Image (URL — API) ====================

    @PostMapping(value = "/pdf-to-image", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Convert PDF pages to images from URL")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> pdfToImageFromUrl(
            @RequestBody PdfToImageRequest request) {

        if (request.getUrl() == null || request.getUrl().isBlank()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'url' is required");
        }

        List<PdfProcessingResponse> responses = pdfToImageService.convertFromUrl(
                request.getUrl(), request.getFormat(), request.getPages());
        usageService.consumeUsage("pdf-to-image");
        responses.forEach(this::withFullUrl);
        return ResponseEntity.ok(ApiResponse.success("PDF converted to images successfully", responses));
    }

    // ==================== 9. PDF to Image (File — Try Now) ====================

    @PostMapping(value = "/pdf-to-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Convert uploaded PDF pages to images")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> pdfToImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "format", defaultValue = "png") String format,
            @RequestParam(value = "pages", defaultValue = "all") String pages) {

        List<PdfProcessingResponse> responses = pdfToImageService.convertToImages(file, format, pages);
        usageService.consumeUsage("pdf-to-image");
        return ResponseEntity.ok(ApiResponse.success("PDF converted to images successfully", responses));
    }

    // ==================== 10. Image to PDF (URLs — API) ====================

    @PostMapping(value = "/image-to-pdf", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Convert images from URLs to a PDF document")
    public ResponseEntity<?> imageToPdfFromUrls(@RequestBody ImageToPdfRequest request) {

        if (request.getUrls() == null || request.getUrls().isEmpty()) {
            throw new com.dreamtusk.demo.exception.PdfProcessingException("'urls' is required");
        }

        if ("file".equalsIgnoreCase(request.getOutput())) {
            byte[] pdfBytes = imageToPdfService.convertBytesFromUrls(request.getUrls(), request.getPageSize());
            usageService.consumeUsage("image-to-pdf");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename("images_to_pdf.pdf").build());
            headers.setContentLength(pdfBytes.length);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = withFullUrl(imageToPdfService.convertFromUrls(
                request.getUrls(), request.getPageSize()));
        usageService.consumeUsage("image-to-pdf");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.success("Images converted to PDF successfully", response));
    }

    // ==================== 10. Image to PDF (File — Try Now) ====================

    @PostMapping(value = "/image-to-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Convert uploaded images to a PDF document")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> imageToPdf(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam(value = "pageSize", defaultValue = "fit") String pageSize) {

        PdfProcessingResponse response = imageToPdfService.convertToPdf(files, pageSize);
        usageService.consumeUsage("image-to-pdf");
        return ResponseEntity.ok(ApiResponse.success("Images converted to PDF successfully", response));
    }

    // ==================== Helper ====================

    private String toFullUrl(String relativePath) {
        return ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api")
                .path(relativePath)
                .toUriString();
    }

    private PdfProcessingResponse withFullUrl(PdfProcessingResponse response) {
        if (response != null && response.getDownloadUrl() != null) {
            response.setDownloadUrl(toFullUrl(response.getDownloadUrl()));
        }
        return response;
    }
}
