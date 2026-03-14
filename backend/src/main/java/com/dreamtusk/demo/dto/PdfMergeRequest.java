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

    @NotEmpty(message = "At least two PDF URLs are required for merging")
    private List<String> urls;

    @Builder.Default
    private String output = "url";
}
