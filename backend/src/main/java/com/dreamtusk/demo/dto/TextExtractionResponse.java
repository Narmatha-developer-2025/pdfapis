package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TextExtractionResponse {
    private String extractedText;
    private Integer pageCount;
    private Integer wordCount;
    private Map<String, String> metadata;
    private String processingTime;
}
