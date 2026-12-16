package com.vitaliy.medcard.service.impl;

import com.openhtmltopdf.outputdevice.helper.BaseRendererBuilder.FontStyle;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import com.vitaliy.medcard.exception.PdfGenerationException;
import com.vitaliy.medcard.model.Allergy;
import com.vitaliy.medcard.model.Condition;
import com.vitaliy.medcard.model.PatientProfile;
import com.vitaliy.medcard.model.Visit;
import com.vitaliy.medcard.service.PdfExportService;
import com.vitaliy.medcard.util.AgeCalculator;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
@RequiredArgsConstructor
public class PdfExportServiceImpl implements PdfExportService {

    private static final String TEMPLATE_NAME = "patient-card";
    private static final String LOGO_BASE64 = loadLogoAsBase64();
    // The PDF base fonts (Helvetica etc.) have no Cyrillic glyphs, so we embed our own.
    // The template refers to this family name in its CSS.
    private static final String FONT_FAMILY = "DejaVu Sans";
    private static final byte[] REGULAR_FONT = loadResource("fonts/DejaVuSans.ttf");
    private static final byte[] BOLD_FONT = loadResource("fonts/DejaVuSans-Bold.ttf");

    private final TemplateEngine templateEngine;

    @Override
    public byte[] renderPatientCard(
            PatientProfile patient, List<Allergy> allergies,
            List<Condition> conditions, List<Visit> visits) {
        String html = renderHtml(patient, allergies, conditions, visits);
        return renderPdf(html);
    }

    private String renderHtml(
            PatientProfile patient, List<Allergy> allergies,
            List<Condition> conditions, List<Visit> visits) {
        Context context = new Context();
        context.setVariable("patientFullName", patient.getUser().getFullName());
        context.setVariable("patientId", patient.getId());
        context.setVariable("address", patient.getAddress());
        context.setVariable("dateOfBirth", patient.getDateOfBirth());
        context.setVariable("age", AgeCalculator.calculateAge(patient.getDateOfBirth()));
        context.setVariable("bloodGroup", patient.getBloodGroup());
        context.setVariable("emergencyContactName", patient.getEmergencyContactName());
        context.setVariable("emergencyContactPhone", patient.getEmergencyContactPhone());
        context.setVariable("allergies", allergies);
        context.setVariable("conditions", conditions);
        context.setVariable("visits", visits);
        context.setVariable("generatedAt", LocalDateTime.now());
        context.setVariable("logoBase64", LOGO_BASE64);

        return templateEngine.process(TEMPLATE_NAME, context);
    }

    private byte[] renderPdf(String html) {
        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.useFont(() -> new ByteArrayInputStream(REGULAR_FONT),
                    FONT_FAMILY, 400, FontStyle.NORMAL, true);
            builder.useFont(() -> new ByteArrayInputStream(BOLD_FONT),
                    FONT_FAMILY, 700, FontStyle.NORMAL, true);
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            return outputStream.toByteArray();
        } catch (IOException e) {
            throw new PdfGenerationException("Failed to generate the patient card PDF");
        }
    }

    private static String loadLogoAsBase64() {
        return Base64.getEncoder().encodeToString(loadResource("images/patient-card-logo.png"));
    }

    private static byte[] loadResource(String path) {
        try (var stream = new ClassPathResource(path).getInputStream()) {
            return stream.readAllBytes();
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to load classpath resource: " + path, e);
        }
    }
}
