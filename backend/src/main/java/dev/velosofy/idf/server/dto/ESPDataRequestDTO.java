package dev.velosofy.idf.server.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ESPDataRequestDTO {
    private Long timestamp;
    private Integer vibration;
    private Integer co;
}
