package com.dreamtusk.demo.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfWatermarkRequest {

    @NotNull(message = "File URL is required")
    private String fileUrl;

    @NotNull(message = "Watermark text is required")
    private String watermarkText;

    @Builder.Default
    private Float opacity = 0.3f;

    @Builder.Default
    private Integer fontSize = 50;

    @Builder.Default
    private Float rotation = 45f;

    @Builder.Default
    private WatermarkPosition position = WatermarkPosition.CENTER;

    public enum WatermarkPosition {
        CENTER,
        TOP_LEFT,
        TOP_RIGHT,
        BOTTOM_LEFT,
        BOTTOM_RIGHT
    }
}
