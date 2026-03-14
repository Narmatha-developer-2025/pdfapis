package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImageToPdfRequest {

    /** Array of image URLs */
    private List<String> urls;

    /** Page size: A4, Letter, Legal, A3, A5, or "fit" (default) */
    @Builder.Default
    private String pageSize = "fit";

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
