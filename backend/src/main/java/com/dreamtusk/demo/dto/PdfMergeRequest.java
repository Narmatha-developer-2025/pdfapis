package com.dreamtusk.demo.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfMergeRequest {

    @NotEmpty(message = "At least two PDF files are required for merging")
    private List<String> fileUrls;

    private String outputFileName;
}
