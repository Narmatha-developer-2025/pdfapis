package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.*;
import com.dreamtusk.demo.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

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
    private final WatermarkRemoveService watermarkRemoveService;
    private final PdfOcrService pdfOcrService;
    private final ImageOcrService imageOcrService;
    private final UsageService usageService;

    // ==================== 1. Generate PDF ====================

    @PostMapping(value = "/generate")
    @Operation(summary = "Generate PDF from URL, HTML content, or HTML+CSS")
    public ResponseEntity<?> generatePdf(@RequestBody GeneratePdfRequest request) {

        usageService.consumeUsage("generate-pdf");

        if ("file".equalsIgnoreCase(request.getOutputFormat())) {
            byte[] pdfBytes = generatePdfService.generatePdfBytes(request);
            String filename = (request.getOutputFilename() != null && !request.getOutputFilename().isBlank())
                    ? request.getOutputFilename() + ".pdf"
                    : "generated.pdf";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(ContentDisposition.attachment().filename(filename).build());
            headers.setContentLength(pdfBytes.length);

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        }

        PdfProcessingResponse response = generatePdfService.generatePdf(request);
        return ResponseEntity.ok(ApiResponse.success("PDF generated successfully", response));
    }

    // ==================== 2. Parse & Extract (URL — API) ====================

    @PostMapping(value = "/parse-extract", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Extract text and metadata from a PDF via URL")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> parseExtractFromUrl(
            @RequestBody ParseExtractRequest request) {

        usageService.consumeUsage("parse-extract");
        TextExtractionResponse response = parseExtractService.parseAndExtract(request);
        return ResponseEntity.ok(ApiResponse.success("PDF parsed successfully", response));
    }

    // ==================== 2. Parse & Extract (File — Try Now) ====================

    @PostMapping(value = "/parse-extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Extract text and metadata from an uploaded PDF")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> parseExtractFromFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "mode", defaultValue = "text") String mode,
            @RequestParam(value = "pages", defaultValue = "all") String pages) {

        usageService.consumeUsage("parse-extract");
        TextExtractionResponse response = parseExtractService.parseAndExtract(file, mode, pages);
        return ResponseEntity.ok(ApiResponse.success("PDF parsed successfully", response));
    }

    // ==================== 3. Merge PDF ====================

    @PostMapping(value = "/merge", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Merge multiple PDF files into one")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> mergePdfs(
            @RequestParam("files") List<MultipartFile> files) {

        usageService.consumeUsage("merge-pdf");
        PdfProcessingResponse response = pdfMergeService.mergePdfs(files);
        return ResponseEntity.ok(ApiResponse.success("PDFs merged successfully", response));
    }

    // ==================== 4. Split PDF ====================

    @PostMapping(value = "/split", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Split a PDF file into multiple documents")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> splitPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "pagesPerSplit", defaultValue = "1") int pagesPerSplit) {

        usageService.consumeUsage("split-pdf");
        List<PdfProcessingResponse> responses = pdfSplitService.splitPdf(file, pagesPerSplit);
        return ResponseEntity.ok(ApiResponse.success("PDF split successfully", responses));
    }

    // ==================== 5. Compress PDF ====================

    @PostMapping(value = "/compress", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Compress a PDF file to reduce size")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> compressPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "quality", defaultValue = "MEDIUM") String quality) {

        usageService.consumeUsage("compress-pdf");
        PdfProcessingResponse response = pdfCompressService.compressPdf(file, quality);
        return ResponseEntity.ok(ApiResponse.success("PDF compressed successfully", response));
    }

    // ==================== 6. Lock PDF ====================

    @PostMapping(value = "/lock", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Lock a PDF file with password protection")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> lockPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password,
            @RequestParam(value = "allowPrinting", defaultValue = "false") boolean allowPrinting,
            @RequestParam(value = "allowCopying", defaultValue = "false") boolean allowCopying) {

        usageService.consumeUsage("lock-pdf");
        PdfProcessingResponse response = pdfEncryptionService.encryptPdf(
                file, password, allowPrinting, allowCopying);
        return ResponseEntity.ok(ApiResponse.success("PDF locked successfully", response));
    }

    // ==================== 7. Unlock PDF ====================

    @PostMapping(value = "/unlock", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Unlock a password-protected PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> unlockPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password) {

        usageService.consumeUsage("unlock-pdf");
        PdfProcessingResponse response = pdfEncryptionService.decryptPdf(file, password);
        return ResponseEntity.ok(ApiResponse.success("PDF unlocked successfully", response));
    }

    // ==================== 8. Add Watermark ====================

    @PostMapping(value = "/add-watermark", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Add watermark to a PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> addWatermark(
            @RequestParam("file") MultipartFile file,
            @RequestParam("text") String watermarkText,
            @RequestParam(value = "opacity", defaultValue = "0.3") float opacity,
            @RequestParam(value = "fontSize", defaultValue = "50") int fontSize,
            @RequestParam(value = "rotation", defaultValue = "45") float rotation) {

        usageService.consumeUsage("add-watermark");
        PdfProcessingResponse response = pdfWatermarkService.addWatermark(
                file, watermarkText, opacity, fontSize, rotation);
        return ResponseEntity.ok(ApiResponse.success("Watermark added successfully", response));
    }

    // ==================== 9. Remove Watermark ====================

    @PostMapping(value = "/remove-watermark", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Remove watermark from a PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> removeWatermark(
            @RequestParam("file") MultipartFile file) {

        usageService.consumeUsage("remove-watermark");
        PdfProcessingResponse response = watermarkRemoveService.removeWatermark(file);
        return ResponseEntity.ok(ApiResponse.success("Watermark removed successfully", response));
    }

    // ==================== 10. PDF to Image ====================

    @PostMapping(value = "/pdf-to-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Convert PDF pages to images")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> pdfToImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "format", defaultValue = "png") String format,
            @RequestParam(value = "dpi", defaultValue = "150") int dpi) {

        usageService.consumeUsage("pdf-to-image");
        List<PdfProcessingResponse> responses = pdfToImageService.convertToImages(file, format, dpi);
        return ResponseEntity.ok(ApiResponse.success("PDF converted to images successfully", responses));
    }

    // ==================== 12. Image to PDF ====================

    @PostMapping(value = "/image-to-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Convert images to a PDF document")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> imageToPdf(
            @RequestParam("files") List<MultipartFile> files) {

        usageService.consumeUsage("image-to-pdf");
        PdfProcessingResponse response = imageToPdfService.convertToPdf(files);
        return ResponseEntity.ok(ApiResponse.success("Images converted to PDF successfully", response));
    }

    // ==================== 13. PDF OCR ====================

    @PostMapping(value = "/pdf-ocr", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Extract text from scanned PDF using OCR")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> pdfOcr(
            @RequestParam("file") MultipartFile file) {

        usageService.consumeUsage("pdf-ocr");
        TextExtractionResponse response = pdfOcrService.ocrPdf(file);
        return ResponseEntity.ok(ApiResponse.success("PDF OCR completed successfully", response));
    }

    // ==================== 14. Image OCR ====================

    @PostMapping(value = "/image-ocr", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Extract text from an image using OCR")
    public ResponseEntity<ApiResponse<TextExtractionResponse>> imageOcr(
            @RequestParam("file") MultipartFile file) {

        usageService.consumeUsage("image-ocr");
        TextExtractionResponse response = imageOcrService.ocrImage(file);
        return ResponseEntity.ok(ApiResponse.success("Image OCR completed successfully", response));
    }
}
