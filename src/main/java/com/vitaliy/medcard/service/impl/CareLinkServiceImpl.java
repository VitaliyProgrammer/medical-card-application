package com.vitaliy.medcard.service.impl;

import com.vitaliy.medcard.aspect.Audited;
import com.vitaliy.medcard.dto.CareLinkRequestDto;
import com.vitaliy.medcard.dto.CareLinkResponseDto;
import com.vitaliy.medcard.dto.PatientSummaryDto;
import com.vitaliy.medcard.exception.CareLinkAlreadyExistsException;
import com.vitaliy.medcard.exception.CareLinkNotFoundException;
import com.vitaliy.medcard.exception.UserNotFoundException;
import com.vitaliy.medcard.mapper.CareLinkMapper;
import com.vitaliy.medcard.model.Allergy;
import com.vitaliy.medcard.model.CareLink;
import com.vitaliy.medcard.model.PatientProfile;
import com.vitaliy.medcard.model.User;
import com.vitaliy.medcard.model.status.ConditionStatus;
import com.vitaliy.medcard.model.status.UserRole;
import com.vitaliy.medcard.repository.AllergyRepository;
import com.vitaliy.medcard.repository.CareLinkRepository;
import com.vitaliy.medcard.repository.ConditionRepository;
import com.vitaliy.medcard.repository.UserRepository;
import com.vitaliy.medcard.repository.VisitRepository;
import com.vitaliy.medcard.repository.specification.CareLinkSpecifications;
import com.vitaliy.medcard.service.CareLinkService;
import com.vitaliy.medcard.util.AgeCalculator;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CareLinkServiceImpl implements CareLinkService {

    private final CareLinkRepository careLinkRepository;

    private final PatientProfileLookup patientProfileLookup;

    private final UserRepository userRepository;

    private final AllergyRepository allergyRepository;

    private final ConditionRepository conditionRepository;

    private final VisitRepository visitRepository;

    private final CareLinkMapper careLinkMapper;

    @Override
    @Audited(action = "GRANT_DOCTOR_ACCESS")
    public CareLinkResponseDto grantDoctorAccess(
            User currentPatient, CareLinkRequestDto request) {
        PatientProfile patient = patientProfileLookup.getByUserId(currentPatient.getId());

        User doctor = userRepository.findByEmail(request.doctorEmail())
                .filter(user -> user.getRole() == UserRole.DOCTOR)
                .orElseThrow(() -> new UserNotFoundException(
                        "Doctor not found with email: " + request.doctorEmail()));

        if (careLinkRepository.existsByDoctorIdAndPatientId(doctor.getId(), patient.getId())) {
            throw new CareLinkAlreadyExistsException(
                    "This doctor already has access to your card");
        }

        CareLink careLink = new CareLink();
        careLink.setDoctor(doctor);
        careLink.setPatient(patient);
        careLink.setAssignedAt(LocalDateTime.now());

        return careLinkMapper.toDto(careLinkRepository.save(careLink));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CareLinkResponseDto> getMyDoctors(User currentPatient) {
        PatientProfile patient = patientProfileLookup.getByUserId(currentPatient.getId());

        return careLinkRepository.findByPatientId(patient.getId()).stream()
                .map(careLinkMapper::toDto)
                .toList();
    }

    @Override
    @Audited(action = "REVOKE_DOCTOR_ACCESS")
    public void revokeDoctorAccess(User currentPatient, Long careLinkId) {
        PatientProfile patient = patientProfileLookup.getByUserId(currentPatient.getId());

        CareLink careLink = careLinkRepository.findByIdAndPatientId(careLinkId, patient.getId())
                .orElseThrow(() -> new CareLinkNotFoundException(
                        "Care link not found: " + careLinkId));

        careLinkRepository.delete(careLink);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PatientSummaryDto> searchMyPatients(
            User currentDoctor, String search, Pageable pageable) {

        Specification<CareLink> specification = Specification
                .where(CareLinkSpecifications.hasDoctorId(currentDoctor.getId()))
                .and(CareLinkSpecifications.patientFullNameContains(search));

        Page<CareLink> careLinkPage = careLinkRepository.findAll(specification, pageable);

        List<Long> patientIds = careLinkPage.getContent().stream()
                .map(link -> link.getPatient().getId())
                .toList();

        Map<Long, List<String>> allergiesByPatientId = allergyRepository
                .findByPatientIdIn(patientIds).stream()
                .collect(Collectors.groupingBy(
                        allergy -> allergy.getPatient().getId(),
                        Collectors.mapping(Allergy::getName, Collectors.toList())));

        Set<Long> patientIdsWithActiveConditions = conditionRepository
                .findPatientIdsWithStatus(patientIds, ConditionStatus.ACTIVE);

        Map<Long, LocalDateTime> lastVisitByPatientId = visitRepository
                .findLastVisitDates(patientIds).stream()
                .collect(Collectors.toMap(
                        VisitRepository.LastVisit::getPatientId,
                        VisitRepository.LastVisit::getLastVisitAt));

        return careLinkPage.map(link -> {
            PatientProfile patient = link.getPatient();
            return new PatientSummaryDto(
                    patient.getId(),
                    patient.getUser().getFullName(),
                    AgeCalculator.calculateAge(patient.getDateOfBirth()),
                    allergiesByPatientId.getOrDefault(patient.getId(), List.of()),
                    patientIdsWithActiveConditions.contains(patient.getId()),
                    lastVisitByPatientId.get(patient.getId()));
        });
    }
}
