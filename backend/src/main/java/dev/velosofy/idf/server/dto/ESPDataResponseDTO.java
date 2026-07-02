package dev.velosofy.idf.server.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ESPDataResponseDTO {
    private String id;
    private Long timestamp;
    private ESPDataValueResponseDTO vibration;
    private ESPDataValueResponseDTO co;
}
