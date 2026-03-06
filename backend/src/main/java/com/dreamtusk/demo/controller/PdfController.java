package com.dreamtusk.demo.controller;

import com.dreamtusk.demo.dto.ApiResponse;
import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/pdf")
@RequiredArgsConstructor
@Tag(name = "PDF Operations", description = "APIs for PDF manipulation and processing")
public class PdfController {

    private final PdfMergeService pdfMergeService;
    private final PdfSplitService pdfSplitService;
    private final PdfCompressService pdfCompressService;
    private final PdfWatermarkService pdfWatermarkService;
    private final PdfEncryptionService pdfEncryptionService;

    @PostMapping(value = "/merge", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Merge multiple PDF files into one")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> mergePdfs(
            @RequestParam("files") List<MultipartFile> files) {

        PdfProcessingResponse response = pdfMergeService.mergePdfs(files);
        return ResponseEntity.ok(ApiResponse.success("PDFs merged successfully", response));
    }

    @PostMapping(value = "/split", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Split a PDF file into multiple documents")
    public ResponseEntity<ApiResponse<List<PdfProcessingResponse>>> splitPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "pagesPerSplit", defaultValue = "1") int pagesPerSplit) {

        List<PdfProcessingResponse> responses = pdfSplitService.splitPdf(file, pagesPerSplit);
        return ResponseEntity.ok(ApiResponse.success("PDF split successfully", responses));
    }

    @PostMapping(value = "/compress", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Compress a PDF file to reduce size")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> compressPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "quality", defaultValue = "MEDIUM") String quality) {

        PdfProcessingResponse response = pdfCompressService.compressPdf(file, quality);
        return ResponseEntity.ok(ApiResponse.success("PDF compressed successfully", response));
    }

    @PostMapping(value = "/watermark", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Add watermark to a PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> addWatermark(
            @RequestParam("file") MultipartFile file,
            @RequestParam("text") String watermarkText,
            @RequestParam(value = "opacity", defaultValue = "0.3") float opacity,
            @RequestParam(value = "fontSize", defaultValue = "50") int fontSize,
            @RequestParam(value = "rotation", defaultValue = "45") float rotation) {

        PdfProcessingResponse response = pdfWatermarkService.addWatermark(
                file, watermarkText, opacity, fontSize, rotation);
        return ResponseEntity.ok(ApiResponse.success("Watermark added successfully", response));
    }

    @PostMapping(value = "/encrypt", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Encrypt a PDF file with password protection")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> encryptPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password,
            @RequestParam(value = "allowPrinting", defaultValue = "false") boolean allowPrinting,
            @RequestParam(value = "allowCopying", defaultValue = "false") boolean allowCopying) {

        PdfProcessingResponse response = pdfEncryptionService.encryptPdf(
                file, password, allowPrinting, allowCopying);
        return ResponseEntity.ok(ApiResponse.success("PDF encrypted successfully", response));
    }

    @PostMapping(value = "/decrypt", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Decrypt a password-protected PDF file")
    public ResponseEntity<ApiResponse<PdfProcessingResponse>> decryptPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam("password") String password) {

        PdfProcessingResponse response = pdfEncryptionService.decryptPdf(file, password);
        return ResponseEntity.ok(ApiResponse.success("PDF decrypted successfully", response));
    }
}
