package com.dreamtusk.demo.service;

import com.dreamtusk.demo.dto.PdfProcessingResponse;
import com.dreamtusk.demo.exception.PdfProcessingException;
import com.dreamtusk.demo.util.PdfDownloadUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.cos.COSName;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDResources;
import org.apache.pdfbox.pdmodel.graphics.PDXObject;
import org.apache.pdfbox.pdmodel.graphics.form.PDFormXObject;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Iterator;

@Service
@Slf4j
@RequiredArgsConstructor
public class PdfCompressService {

    private final FileStorageService fileStorageService;

    /**
     * Compress PDF from URL (API users).
     */
    public PdfProcessingResponse compressFromUrl(String url, String compression) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doCompress(pdfBytes, compression);
    }

    /**
     * Get raw compressed bytes from URL (for output=file).
     */
    public byte[] compressBytesFromUrl(String url, String compression) {
        byte[] pdfBytes = PdfDownloadUtil.downloadPdf(url);
        return doCompressBytes(pdfBytes, compression);
    }

    /**
     * Compress PDF from file upload (Try Now).
     */
    public PdfProcessingResponse compressPdf(MultipartFile file, String quality) {
        try {
            return doCompress(file.getBytes(), quality);
        } catch (IOException e) {
            throw new PdfProcessingException("Failed to read uploaded file: " + e.getMessage(), e);
        }
    }

    private PdfProcessingResponse doCompress(byte[] pdfBytes, String quality) {
        Instant startTime = Instant.now();

        byte[] compressedBytes = doCompressBytes(pdfBytes, quality);

        try (PDDocument compressedDoc = Loader.loadPDF(compressedBytes)) {
            String fileName = "compressed_" + System.currentTimeMillis() + ".pdf";
            String downloadUrl = fileStorageService.saveFile(fileName, compressedBytes);

            Duration processingTime = Duration.between(startTime, Instant.now());

            return PdfProcessingResponse.builder()
                    .fileName(fileName)
                    .downloadUrl(downloadUrl)
                    .fileSizeBytes((long) compressedBytes.length)
                    .pageCount(compressedDoc.getNumberOfPages())
                    .processingTime(processingTime.toMillis() + "ms")
                    .build();

        } catch (IOException e) {
            log.error("Error compressing PDF", e);
            throw new PdfProcessingException("Failed to compress PDF: " + e.getMessage(), e);
        }
    }

    private byte[] doCompressBytes(byte[] pdfBytes, String quality) {
        float jpegQuality = resolveJpegQuality(quality);
        float scaleFactor = resolveScaleFactor(quality);

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {

            for (PDPage page : document.getPages()) {
                compressImagesInResources(document, page.getResources(), jpegQuality, scaleFactor);
            }

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);
            return outputStream.toByteArray();

        } catch (IOException e) {
            log.error("Error compressing PDF", e);
            throw new PdfProcessingException("Failed to compress PDF: " + e.getMessage(), e);
        }
    }

    private void compressImagesInResources(PDDocument document, PDResources resources,
                                           float jpegQuality, float scaleFactor) throws IOException {
        if (resources == null) return;

        for (COSName name : resources.getXObjectNames()) {
            PDXObject xObject = resources.getXObject(name);

            if (xObject instanceof PDImageXObject image) {
                PDImageXObject compressed = compressImage(document, image, jpegQuality, scaleFactor);
                if (compressed != null) {
                    resources.put(name, compressed);
                }
            } else if (xObject instanceof PDFormXObject form) {
                compressImagesInResources(document, form.getResources(), jpegQuality, scaleFactor);
            }
        }
    }

    private PDImageXObject compressImage(PDDocument document, PDImageXObject image,
                                         float jpegQuality, float scaleFactor) {
        try {
            BufferedImage bufferedImage = image.getImage();
            if (bufferedImage == null) return null;

            int newWidth = Math.max(1, (int) (bufferedImage.getWidth() * scaleFactor));
            int newHeight = Math.max(1, (int) (bufferedImage.getHeight() * scaleFactor));

            // Scale if needed
            BufferedImage scaled;
            if (scaleFactor < 1.0f) {
                scaled = new BufferedImage(newWidth, newHeight, BufferedImage.TYPE_INT_RGB);
                Graphics2D g2d = scaled.createGraphics();
                g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
                g2d.drawImage(bufferedImage, 0, 0, newWidth, newHeight, null);
                g2d.dispose();
            } else {
                // No scaling, but ensure RGB for JPEG encoding
                scaled = new BufferedImage(bufferedImage.getWidth(), bufferedImage.getHeight(), BufferedImage.TYPE_INT_RGB);
                Graphics2D g2d = scaled.createGraphics();
                g2d.drawImage(bufferedImage, 0, 0, null);
                g2d.dispose();
            }

            // Re-encode as JPEG with quality setting
            byte[] jpegBytes = encodeJpeg(scaled, jpegQuality);

            return PDImageXObject.createFromByteArray(document, jpegBytes, "compressed_image");

        } catch (Exception e) {
            log.warn("Could not compress image, skipping: {}", e.getMessage());
            return null;
        }
    }

    private byte[] encodeJpeg(BufferedImage image, float quality) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpeg");
        if (!writers.hasNext()) {
            throw new IOException("No JPEG writer available");
        }

        ImageWriter writer = writers.next();
        try (ImageOutputStream ios = ImageIO.createImageOutputStream(baos)) {
            writer.setOutput(ios);
            ImageWriteParam param = writer.getDefaultWriteParam();
            param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
            param.setCompressionQuality(quality);
            writer.write(null, new IIOImage(image, null, null), param);
        } finally {
            writer.dispose();
        }

        return baos.toByteArray();
    }

    private float resolveJpegQuality(String quality) {
        if (quality == null) return 0.5f;
        return switch (quality.toLowerCase()) {
            case "low" -> 0.3f;
            case "high" -> 0.75f;
            default -> 0.5f; // medium
        };
    }

    private float resolveScaleFactor(String quality) {
        if (quality == null) return 0.75f;
        return switch (quality.toLowerCase()) {
            case "low" -> 0.5f;      // downscale to 50%
            case "high" -> 1.0f;     // no downscale
            default -> 0.75f;        // medium — 75%
        };
    }
}
