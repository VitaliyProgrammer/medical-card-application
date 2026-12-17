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
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
@RequiredArgsConstructor
public class PdfExportServiceImpl implements PdfExportService {

    private static final String TEMPLATE_NAME = "patient-card";
    private static final Locale UKRAINIAN = Locale.forLanguageTag("uk");
    private static final String LOGO_BASE64 = loadLogoAsBase64();
    // The PDF base fonts (Helvetica etc.) have no Cyrillic glyphs, so we embed our own:
    // the same pair as the web app, Inter for text and Lora for headings.
    // The template refers to these family names in its CSS.
    private static final String TEXT_FONT = "Inter";
    private static final String HEADING_FONT = "Lora";
    private static final byte[] INTER_REGULAR = loadResource("fonts/Inter-Regular.ttf");
    private static final byte[] INTER_SEMIBOLD = loadResource("fonts/Inter-SemiBold.ttf");
    private static final byte[] INTER_BOLD = loadResource("fonts/Inter-Bold.ttf");
    private static final byte[] LORA_SEMIBOLD = loadResource("fonts/Lora-SemiBold.ttf");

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
        // Accept-Language picks messages.properties (uk) or messages_en.properties.
        Locale locale = documentLocale(LocaleContextHolder.getLocale());
        Context context = new Context(locale);
        context.setVariable("lang", locale.getLanguage());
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
            useFont(builder, INTER_REGULAR, TEXT_FONT, 400);
            useFont(builder, INTER_SEMIBOLD, TEXT_FONT, 600);
            useFont(builder, INTER_BOLD, TEXT_FONT, 700);
            useFont(builder, LORA_SEMIBOLD, HEADING_FONT, 600);
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            return outputStream.toByteArray();
        } catch (IOException e) {
            throw new PdfGenerationException("Failed to generate the patient card PDF");
        }
    }

    // English when asked for; anything else gets Ukrainian, the product's main language.
    private static Locale documentLocale(Locale requested) {
        return Locale.ENGLISH.getLanguage().equals(requested.getLanguage())
                ? Locale.ENGLISH
                : UKRAINIAN;
    }

    // subset = true embeds only the glyphs the document uses, which keeps the PDF small.
    private static void useFont(
            PdfRendererBuilder builder, byte[] font, String family, int weight) {
        builder.useFont(() -> new ByteArrayInputStream(font),
                family, weight, FontStyle.NORMAL, true);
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
