package com.vitaliy.medcard.repository;

import com.vitaliy.medcard.model.Condition;
import com.vitaliy.medcard.model.status.ConditionStatus;
import java.util.List;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ConditionRepository extends JpaRepository<Condition, Long> {

    List<Condition> findByPatientId(Long patientId);

    @Query("SELECT DISTINCT c.patient.id FROM Condition c "
            + "WHERE c.patient.id IN :patientIds AND c.status = :status")
    Set<Long> findPatientIdsWithStatus(
            @Param("patientIds") List<Long> patientIds,
            @Param("status") ConditionStatus status);
}
