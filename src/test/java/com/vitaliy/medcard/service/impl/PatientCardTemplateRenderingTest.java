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
import java.util.Locale;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.context.support.ResourceBundleMessageSource;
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

    @AfterEach
    void resetLocale() {
        LocaleContextHolder.resetLocaleContext();
    }

    @Test
    @DisplayName("patient card PDF: Ukrainian by default, with the visit history, vitals and notes")
    void renderPatientCard_ukrainian_containsReadableHistory() throws IOException {
        LocaleContextHolder.setLocale(Locale.forLanguageTag("uk"));

        assertThat(renderSampleCard())
                .contains("Дата народження:")
                .contains("Олена Ковальчук")
                .contains("Пеніцилін")
                .contains("важка")
                .contains("Гіпертонія I ст.")
                .contains("Історія візитів")
                .contains("02.09.2026, 10:30 · лікар Ірина Мельник")
                .contains("Планове спостереження")
                .contains("128/82")
                .contains("76 уд/хв")
                .contains("Скарг немає")
                .contains("Сторінка 1 з 1");
    }

    @Test
    @DisplayName("patient card PDF: English labels when the request asks for English")
    void renderPatientCard_english_translatesLabelsNotData() throws IOException {
        LocaleContextHolder.setLocale(Locale.ENGLISH);

        assertThat(renderSampleCard())
                .contains("Date of birth:")
                .contains("severe")
                .contains("Visit history")
                .contains("02.09.2026, 10:30 · doctor Ірина Мельник")
                .contains("76 bpm")
                .contains("replace a doctor's") // the MessageFormat apostrophe survived
                .contains("Page 1 of 1")
                // patient data stays as entered
                .contains("Пеніцилін");
    }

    private String renderSampleCard() throws IOException {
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
            return new PDFTextStripper().getText(document);
        }
    }

    @Test
    @DisplayName("patient card PDF: renders an empty card without errors")
    void renderPatientCard_emptyCard_showsPlaceholders() throws IOException {
        LocaleContextHolder.setLocale(Locale.forLanguageTag("uk"));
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

        // Same settings as the app (spring.messages.*): UTF-8, no fallback to the system locale.
        ResourceBundleMessageSource messages = new ResourceBundleMessageSource();
        messages.setBasename("messages");
        messages.setDefaultEncoding("UTF-8");
        messages.setFallbackToSystemLocale(false);

        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        engine.setTemplateEngineMessageSource(messages);
        return engine;
    }
}
