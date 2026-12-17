package com.vitaliy.medcard.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.vitaliy.medcard.IntegrationTestBase;
import com.vitaliy.medcard.model.CareLink;
import com.vitaliy.medcard.model.PatientProfile;
import com.vitaliy.medcard.model.User;
import com.vitaliy.medcard.model.status.UserRole;
import com.vitaliy.medcard.repository.CareLinkRepository;
import com.vitaliy.medcard.repository.PatientProfileRepository;
import com.vitaliy.medcard.repository.UserRepository;
import com.vitaliy.medcard.security.JwtUtil;
import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
@AutoConfigureMockMvc
class VisitControllerTest extends IntegrationTestBase {

    private static final String VALID_VISIT = """
            {"bloodPressure": "128/82", "heartRate": 76, "temperatureCelsius": 36.6,
             "weightKg": 68, "diagnosis": "Планове спостереження", "notes": "Скарг немає"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired
    private CareLinkRepository careLinkRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private User patientUser;

    private User assignedDoctor;

    private User strangerDoctor;

    private PatientProfile patientProfile;

    @BeforeEach
    void setUp() {
        patientUser = createUser("visit.patient@test.com", "Jane Patient", UserRole.PATIENT);
        assignedDoctor = createUser("visit.doctor@test.com", "Dr. Assigned", UserRole.DOCTOR);
        strangerDoctor = createUser("visit.stranger@test.com", "Dr. Stranger", UserRole.DOCTOR);

        patientProfile = new PatientProfile();
        patientProfile.setUser(patientUser);
        patientProfile.setCreatedAt(LocalDateTime.now());
        patientProfile.setUpdatedAt(LocalDateTime.now());
        patientProfileRepository.save(patientProfile);

        CareLink careLink = new CareLink();
        careLink.setDoctor(assignedDoctor);
        careLink.setPatient(patientProfile);
        careLink.setAssignedAt(LocalDateTime.now());
        careLinkRepository.save(careLink);
    }

    @Test
    @DisplayName("POST /api/patients/{id}/visits: an assigned doctor records a visit the patient then sees")
    void createVisit_success() throws Exception {
        mockMvc.perform(post("/api/patients/{id}/visits", patientProfile.getId())
                        .header("Authorization", bearerToken(assignedDoctor))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_VISIT))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.doctorFullName").value("Dr. Assigned"))
                .andExpect(jsonPath("$.heartRate").value(76));

        mockMvc.perform(get("/api/patients/me/visits")
                        .header("Authorization", bearerToken(patientUser)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].diagnosis").value("Планове спостереження"));
    }

    @Test
    @DisplayName("POST /api/patients/{id}/visits: rejects impossible vitals")
    void createVisit_impossibleVitals() throws Exception {
        String invalidVisit = """
                {"bloodPressure": "high", "heartRate": 999, "diagnosis": "Check-up"}
                """;

        mockMvc.perform(post("/api/patients/{id}/visits", patientProfile.getId())
                        .header("Authorization", bearerToken(assignedDoctor))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidVisit))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.length()").value(2));
    }

    @Test
    @DisplayName("POST /api/patients/{id}/visits: messages follow Accept-Language")
    void createVisit_localizedMessages() throws Exception {
        String invalidVisit = """
                {"heartRate": 999, "diagnosis": "Check-up"}
                """;

        mockMvc.perform(post("/api/patients/{id}/visits", patientProfile.getId())
                        .header("Authorization", bearerToken(assignedDoctor))
                        .header("Accept-Language", "uk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidVisit))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error[0]")
                        .value("heartRate: Пульс не може бути більшим за 250 уд/хв"));

        mockMvc.perform(post("/api/patients/{id}/visits", patientProfile.getId())
                        .header("Authorization", bearerToken(assignedDoctor))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidVisit))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error[0]")
                        .value("heartRate: Heart rate must be at most 250"));
    }

    @Test
    @DisplayName("POST /api/patients/{id}/visits: an unassigned doctor is forbidden")
    void createVisit_unassignedDoctor() throws Exception {
        mockMvc.perform(post("/api/patients/{id}/visits", patientProfile.getId())
                        .header("Authorization", bearerToken(strangerDoctor))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_VISIT))
                .andExpect(status().isForbidden());
    }

    private User createUser(String email, String fullName, UserRole role) {
        User user = new User();
        user.setEmail(email);
        user.setPassword("hashed");
        user.setFullName(fullName);
        user.setRole(role);
        user.setCreatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    private String bearerToken(User user) {
        return "Bearer " + jwtUtil.generateToken(user.getEmail(), user.getRole().name());
    }
}
