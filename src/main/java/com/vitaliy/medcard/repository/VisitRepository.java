package com.vitaliy.medcard.repository;

import com.vitaliy.medcard.model.Visit;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VisitRepository extends JpaRepository<Visit, Long> {

    @EntityGraph(attributePaths = "doctor")
    List<Visit> findByPatientIdOrderByVisitDateDesc(Long patientId);

    @Query("SELECT v.patient.id AS patientId, MAX(v.visitDate) AS lastVisitAt FROM Visit v "
            + "WHERE v.patient.id IN :patientIds GROUP BY v.patient.id")
    List<LastVisit> findLastVisitDates(@Param("patientIds") List<Long> patientIds);

    interface LastVisit {
        Long getPatientId();

        LocalDateTime getLastVisitAt();
    }
}
