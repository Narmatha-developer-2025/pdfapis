package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeneratePdfRequest {

    /** Target webpage URL. Required when html_content is not provided. */
    private String url;

    /** Raw HTML markup. Required when url is not provided. */
    private String htmlContent;

    /** CSS styles used with html_content. */
    private String cssContent;

    /** Wait time in ms before rendering (default: 0). */
    @Builder.Default
    private Integer waitTill = 0;

    /** Capture full scroll height for URL rendering (default: true). */
    @Builder.Default
    private Boolean fullPage = true;

    /** Viewport width in px (default: 1080). */
    @Builder.Default
    private Integer viewPortWidth = 1080;

    /** Viewport height in px (default: 720). */
    @Builder.Default
    private Integer viewPortHeight = 720;

    /** Return "url" (download link) or "file" (binary response). Default: "url". */
    @Builder.Default
    private String outputFormat = "url";

    /** Output filename without extension. */
    private String outputFilename;
}
