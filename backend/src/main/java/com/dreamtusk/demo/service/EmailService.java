package com.dreamtusk.demo.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${app.mail.verification-url}")
    private String verificationBaseUrl;

    /**
     * Common method to send an HTML email using a Thymeleaf template.
     *
     * @param to           recipient email
     * @param subject      email subject
     * @param templateName template file name under templates/email/ (without .html)
     * @param variables    template variables
     */
    public void sendHtmlEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        Context context = new Context();
        context.setVariables(variables);
        String htmlContent = templateEngine.process("email/" + templateName, context);

        if (fromEmail == null || fromEmail.isBlank()) {
            log.info("========================================");
            log.info("EMAIL (Dev Mode)");
            log.info("To: {}", to);
            log.info("Subject: {}", subject);
            log.info("Template: {}", templateName);
            log.info("Variables: {}", variables);
            log.info("========================================");
            return;
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(mimeMessage);
            log.info("Email sent to: {} [{}]", to, subject);
        } catch (MessagingException e) {
            log.error("Failed to send email to: {}. Error: {}", to, e.getMessage());
        }
    }

    /**
     * Send account verification email with the verification link.
     */
    public void sendVerificationEmail(String username, String email, String token) {
        String verificationUrl = verificationBaseUrl + "?token=" + token;

        Map<String, Object> variables = Map.of(
                "username", username,
                "verificationUrl", verificationUrl,
                "expiryMinutes", 10
        );

        sendHtmlEmail(email, "Verify your email - PDF API Hub", "verification", variables);
    }

    public void sendOtpEmail(String username, String email, String otp, int expiryMinutes) {
        Map<String, Object> variables = Map.of(
                "username", username,
                "otp", otp,
                "subject", "Password Reset OTP",
                "message", "Use the code below to reset your password.",
                "expiryMinutes", expiryMinutes
        );

        sendHtmlEmail(email, "Password Reset OTP - PDF API Hub", "otp", variables);
    }
}
