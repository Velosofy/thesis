package dev.velosofy.idf.server.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "esp_data")
public class ESPData extends AbstractModel {

    private Long timestamp;

    private Double vibration;
    private Double imputedVibration;

    private Double carbonMonoxide;
    private Double imputedCarbonMonoxide;

}
