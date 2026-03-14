package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfWatermarkRequest {

    /** Source PDF URL */
    private String url;

    /** Watermark text */
    private String text;

    /** Opacity: 0.0 (invisible) to 1.0 (solid) */
    @Builder.Default
    private float opacity = 0.3f;

    /** Font size in points */
    @Builder.Default
    private int fontSize = 50;

    /** Rotation angle in degrees */
    @Builder.Default
    private float rotation = 45f;

    /** Watermark color as hex string e.g. "#FF0000" for red */
    @Builder.Default
    private String color = "#808080";

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
