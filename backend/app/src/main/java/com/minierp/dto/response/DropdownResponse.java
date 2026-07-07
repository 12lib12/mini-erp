package com.minierp.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DropdownResponse {
    private Long value;
    private String label;
}
