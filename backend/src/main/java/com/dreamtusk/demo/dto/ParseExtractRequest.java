package com.dreamtusk.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParseExtractRequest {

    /** Publicly reachable PDF URL. */
    private String url;

    /** Extraction mode: "text" (plain text) or "structured" (text + metadata per page). Default: "text". */
    @Builder.Default
    private String mode = "text";

    /** Page filter: "all", "1-3", "5", "1,3,5-8". Default: "all". */
    @Builder.Default
    private String pages = "all";
}
