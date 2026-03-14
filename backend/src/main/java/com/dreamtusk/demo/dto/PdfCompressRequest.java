package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfCompressRequest {

    /** Source PDF URL */
    private String url;

    /** Compression level: "low", "medium", "high" */
    @Builder.Default
    private String compression = "medium";

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
