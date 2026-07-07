package com.minierp.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CompanyRequest {
    @NotBlank private String name;
    private String address;
    private String phone;
}
