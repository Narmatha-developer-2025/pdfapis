package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfProcessingResponse {
    private String fileName;
    private String downloadUrl;
    private Long fileSizeBytes;
    private Integer pageCount;
    private String processingTime;
}
