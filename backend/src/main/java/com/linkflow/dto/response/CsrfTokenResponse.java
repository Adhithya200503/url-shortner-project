package com.linkflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CsrfTokenResponse {

    private String token;
    private String headerName;
    private String parameterName;
}
