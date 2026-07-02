package dev.velosofy.idf.server.repository;

import dev.velosofy.idf.server.model.ESPData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ESPDataRepository extends JpaRepository<ESPData, String> {

    @Query("SELECT e FROM ESPData e WHERE e.timestamp >= :startTime AND e.timestamp <= :endTime ORDER BY e.timestamp ASC")
    List<ESPData> findByTimestampBetween(@Param("startTime") Long startTime, @Param("endTime") Long endTime);

    @Query("SELECT e FROM ESPData e ORDER BY e.timestamp ASC")
    List<ESPData> findAllOrderByTimestampAsc();

}
