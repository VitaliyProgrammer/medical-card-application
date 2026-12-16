package com.vitaliy.medcard.service.impl;

import static org.assertj.core.api.Assertions.assertThat;

import com.vitaliy.medcard.model.Allergy;
import com.vitaliy.medcard.model.Condition;
import com.vitaliy.medcard.model.PatientProfile;
import com.vitaliy.medcard.model.User;
import com.vitaliy.medcard.model.Visit;
import com.vitaliy.medcard.model.status.AllergySeverity;
import com.vitaliy.medcard.model.status.ConditionStatus;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

/**
 * Renders the real patient-card template (no mocks), so a broken Thymeleaf
 * expression or a font without Cyrillic glyphs fails the build, not a patient's download.
 */
class PatientCardTemplateRenderingTest {

    private final PdfExportServiceImpl pdfExportService =
            new PdfExportServiceImpl(createTemplateEngine());

    @Test
    @DisplayName("patient card PDF: contains the visit history with vitals and notes in Ukrainian")
    void renderPatientCard_withVisits_containsReadableHistory() throws IOException {
        User doctor = new User();
        doctor.setFullName("Ірина Мельник");

        User patientUser = new User();
        patientUser.setFullName("Олена Ковальчук");

        PatientProfile patient = new PatientProfile();
        patient.setId(7L);
        patient.setUser(patientUser);
        patient.setDateOfBirth(LocalDate.of(1990, 3, 14));
        patient.setBloodGroup("A(II) Rh+");

        Allergy allergy = new Allergy();
        allergy.setName("Пеніцилін");
        allergy.setSeverity(AllergySeverity.SEVERE);

        Condition condition = new Condition();
        condition.setName("Гіпертонія I ст.");
        condition.setStatus(ConditionStatus.ACTIVE);

        Visit visit = new Visit();
        visit.setDoctor(doctor);
        visit.setVisitDate(LocalDateTime.of(2026, 9, 2, 10, 30));
        visit.setBloodPressure("128/82");
        visit.setHeartRate(76);
        visit.setDiagnosis("Планове спостереження");
        visit.setNotes("Скарг немає");

        byte[] pdf = pdfExportService.renderPatientCard(
                patient, List.of(allergy), List.of(condition), List.of(visit));

        try (PDDocument document = PDDocument.load(pdf)) {
            String text = new PDFTextStripper().getText(document);
            assertThat(text)
                    .contains("Олена Ковальчук")
                    .contains("Пеніцилін")
                    .contains("важка")
                    .contains("Гіпертонія I ст.")
                    .contains("Історія візитів")
                    .contains("02.09.2026, 10:30 · лікар Ірина Мельник")
                    .contains("Планове спостереження")
                    .contains("128/82")
                    .contains("76 уд/хв")
                    .contains("Скарг немає");
        }
    }

    @Test
    @DisplayName("patient card PDF: renders an empty card without errors")
    void renderPatientCard_emptyCard_showsPlaceholders() throws IOException {
        User patientUser = new User();
        patientUser.setFullName("Олена Ковальчук");
        PatientProfile patient = new PatientProfile();
        patient.setUser(patientUser);

        byte[] pdf = pdfExportService.renderPatientCard(patient, List.of(), List.of(), List.of());

        try (PDDocument document = PDDocument.load(pdf)) {
            assertThat(new PDFTextStripper().getText(document))
                    .contains("Алергій не зафіксовано")
                    .contains("Візитів ще не було");
        }
    }

    private static TemplateEngine createTemplateEngine() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding("UTF-8");

        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        return engine;
    }
}
