package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PdfUnlockRequest {

    /** Source PDF URL */
    private String url;

    /** Password to decrypt the PDF */
    private String password;

    /** Output format: "url" or "file" */
    @Builder.Default
    private String output = "url";
}
