package dev.velosofy.idf.server.controller;

import dev.velosofy.idf.server.dto.ESPDataRequestDTO;
import dev.velosofy.idf.server.dto.ESPDataResponseDTO;
import dev.velosofy.idf.server.dto.ESPDataValueResponseDTO;
import dev.velosofy.idf.server.model.ESPData;
import dev.velosofy.idf.server.repository.ESPDataRepository;
import dev.velosofy.idf.server.service.CuratedDataService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class ESPDataController {

    private final ESPDataRepository espDataRepository;
    private final CuratedDataService curatedDataService;

    @PostMapping("/save")
    public ResponseEntity<Void> saveData(@RequestBody ESPDataRequestDTO data) {
        log.info("Received data: {}", data);

        try {
            ESPData espData = new ESPData();
            espData.setTimestamp(data.getTimestamp());
            espData.setCarbonMonoxide(data.getCo().doubleValue());
            espData.setVibration(data.getVibration().doubleValue());

            espDataRepository.save(espData);
        } catch (Exception ignored) {
        }

        return ResponseEntity.ok().build();
    }

    @GetMapping("/data")
    public ResponseEntity<List<ESPDataResponseDTO>> getData(
            @RequestParam(value = "start", required = false) String startTimeStr,
            @RequestParam(value = "end", required = false) String endTimeStr) {
        Long startTime = null;
        try {
            if (startTimeStr != null) {
                startTime = Long.parseLong(startTimeStr);
            }
        } catch (NumberFormatException e) {
            log.warn("Invalid start time format: {}", startTimeStr);
        }

        Long endTime = null;
        try {
            if (endTimeStr != null) {
                endTime = Long.parseLong(endTimeStr);
            }
        } catch (NumberFormatException e) {
            log.warn("Invalid end time format: {}", endTimeStr);
        }

        List<ESPData> dataList;

        if (startTime != null && endTime != null) {
            log.info("Fetching data from {} to {}", startTime, endTime);
            dataList = espDataRepository.findByTimestampBetween(startTime, endTime);
        } else {
            log.info("Fetching all data");
            dataList = espDataRepository.findAllOrderByTimestampAsc();
        }

        List<ESPDataResponseDTO> response = dataList.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        log.info("Returning {} records", response.size());

        // Limit to 500 records
        // if (response.size() > 600) {
        // response = response.subList(0, 600);
        // }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/curated")
    public ResponseEntity<List<ESPDataResponseDTO>> getCuratedData(
            @RequestParam("dataset") String dataset) {
        // if (!curatedDataService.isValidDataset(dataset)) {
        // log.warn("Invalid curated dataset requested: {}", dataset);
        // return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        // }
        log.info("Fetching curated dataset: {}", dataset);
        List<ESPDataResponseDTO> response = curatedDataService.getCuratedData(dataset);
        log.info("Returning {} records for dataset: {}", response.size(), dataset);
        return ResponseEntity.ok(response);
    }

    private ESPDataResponseDTO convertToDTO(ESPData espData) {
        ESPDataResponseDTO dto = new ESPDataResponseDTO();
        dto.setId(espData.getId());
        dto.setTimestamp(espData.getTimestamp());

        ESPDataValueResponseDTO vibration = new ESPDataValueResponseDTO();
        vibration.setActual(espData.getVibration());
        vibration.setImputed(espData.getImputedVibration());
        dto.setVibration(vibration);

        ESPDataValueResponseDTO co = new ESPDataValueResponseDTO();
        co.setActual(espData.getCarbonMonoxide());
        co.setImputed(espData.getImputedCarbonMonoxide());
        dto.setCo(co);

        return dto;
    }

}
