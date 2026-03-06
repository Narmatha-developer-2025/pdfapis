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
public class PdfEncryptRequest {

    @NotNull(message = "File URL is required")
    private String fileUrl;

    @NotNull(message = "Password is required")
    private String password;

    @Builder.Default
    private Boolean allowPrinting = false;

    @Builder.Default
    private Boolean allowCopying = false;

    @Builder.Default
    private Boolean allowModification = false;
}
