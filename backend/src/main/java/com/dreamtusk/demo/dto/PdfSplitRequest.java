package com.dreamtusk.demo.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfSplitRequest {

    @NotNull(message = "File URL is required")
    private String fileUrl;

    private List<Integer> pageRanges;

    private SplitMode splitMode;

    private Integer pagesPerSplit;

    public enum SplitMode {
        BY_PAGES,
        BY_RANGE,
        EXTRACT_PAGES
    }
}
