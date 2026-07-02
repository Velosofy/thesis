package dev.velosofy.idf.server.service;

import dev.velosofy.idf.server.dto.ESPDataResponseDTO;
import dev.velosofy.idf.server.dto.ESPDataValueResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.EmptySqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CuratedDataService {

    private static final Set<String> VALID_TABLES = Set.of(
            "esp_data_30_meter",
            "esp_data_30_meter_10_start",
            "esp_data_30_meter_10_middle",
            "esp_data_30_meter_10_end",
            "esp_data_30_meter_30_start",
            "esp_data_30_meter_30_middle",
            "esp_data_30_meter_30_end",
            "esp_data_30_meter_50_start",
            "esp_data_30_meter_50_middle",
            "esp_data_30_meter_50_end",
            "esp_data_50_meter",
            "esp_data_50_meter_10_start",
            "esp_data_50_meter_10_middle",
            "esp_data_50_meter_10_end",
            "esp_data_50_meter_30_start",
            "esp_data_50_meter_30_middle",
            "esp_data_50_meter_30_end",
            "esp_data_50_meter_50_start",
            "esp_data_50_meter_50_middle",
            "esp_data_50_meter_50_end",
            "esp_data_100_meter_10_start",
            "esp_data_100_meter_10_middle",
            "esp_data_100_meter_10_end",
            "esp_data_100_meter_30_start",
            "esp_data_100_meter_30_middle",
            "esp_data_100_meter_30_end",
            "esp_data_100_meter_50_start",
            "esp_data_100_meter_50_middle",
            "esp_data_100_meter_50_end"
    );

    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;

    public boolean isValidDataset(String dataset) {
        return VALID_TABLES.contains(dataset);
    }

    public List<ESPDataResponseDTO> getCuratedData(String dataset) {
        String sql = String.format(
                "SELECT id, timestamp, vibration, imputed_vibration, carbon_monoxide, imputed_carbon_monoxide " +
                        "FROM %s ORDER BY timestamp ASC",
                dataset);

        return namedParameterJdbcTemplate.query(sql, EmptySqlParameterSource.INSTANCE, (rs, rowNum) -> {
            ESPDataResponseDTO dto = new ESPDataResponseDTO();
            dto.setId(rs.getString("id"));
            dto.setTimestamp(rs.getLong("timestamp"));

            ESPDataValueResponseDTO vibration = new ESPDataValueResponseDTO();
            vibration.setActual(toDouble(rs.getBigDecimal("vibration")));
            vibration.setImputed(toDouble(rs.getBigDecimal("imputed_vibration")));
            dto.setVibration(vibration);

            ESPDataValueResponseDTO co = new ESPDataValueResponseDTO();
            co.setActual(toDouble(rs.getBigDecimal("carbon_monoxide")));
            co.setImputed(toDouble(rs.getBigDecimal("imputed_carbon_monoxide")));
            dto.setCo(co);

            return dto;
        });
    }

    private Double toDouble(BigDecimal value) {
        return value == null ? null : value.doubleValue();
    }
}
