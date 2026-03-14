package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfToImageRequest {

    /** Source PDF URL */
    private String url;

    /** Image output format: png, jpg, jpeg */
    @Builder.Default
    private String format = "png";

    /** Page selection pattern: "all", "1-3", "5", "1,3,5-8" */
    @Builder.Default
    private String pages = "all";
}
