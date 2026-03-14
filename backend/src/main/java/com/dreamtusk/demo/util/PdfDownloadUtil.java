package com.dreamtusk.demo.util;

import com.dreamtusk.demo.exception.PdfProcessingException;
import lombok.extern.slf4j.Slf4j;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Slf4j
public final class PdfDownloadUtil {

    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .connectTimeout(Duration.ofSeconds(30))
            .build();

    private PdfDownloadUtil() {}

    public static byte[] downloadPdf(String url) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(60))
                    .GET()
                    .build();

            HttpResponse<byte[]> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofByteArray());

            if (response.statusCode() != 200) {
                throw new PdfProcessingException(
                        "Failed to download PDF from URL: " + url + " (HTTP " + response.statusCode() + ")");
            }

            return response.body();
        } catch (PdfProcessingException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error downloading PDF from URL: {}", url, e);
            throw new PdfProcessingException(
                    "Failed to download PDF from URL: " + url + " - " + e.getMessage(), e);
        }
    }
}
