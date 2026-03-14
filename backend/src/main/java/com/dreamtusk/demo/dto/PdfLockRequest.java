package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfLockRequest {

    /** Source PDF URL */
    private String url;

    /** Password for encryption */
    private String password;

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
