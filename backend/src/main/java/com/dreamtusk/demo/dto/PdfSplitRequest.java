package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfSplitRequest {

    /** Source PDF URL */
    private String url;

    /** Specific pages or ranges: "1-3,5", "2,4,6" */
    private String pages;

    /** Split mode: "each" splits every page into a separate file */
    private String mode;

    /** Split into N equal chunks */
    private Integer chunks;

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
