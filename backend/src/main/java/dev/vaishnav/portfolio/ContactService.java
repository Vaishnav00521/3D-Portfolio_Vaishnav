package dev.vaishnav.portfolio;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class ContactService {
    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private final ContactMessageRepository repository;
    private final ObjectProvider<JavaMailSender> mailSender; // only present when spring.mail.host is set
    private final String notifyTo;

    public ContactService(ContactMessageRepository repository,
                          ObjectProvider<JavaMailSender> mailSender,
                          @Value("${portfolio.notify-to:}") String notifyTo) {
        this.repository = repository;
        this.mailSender = mailSender;
        this.notifyTo = notifyTo;
    }

    public void handle(ContactRequest req) {
        repository.save(new ContactMessage(req.name(), req.email(), req.message()));

        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null || notifyTo.isBlank()) return;
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setTo(notifyTo);
            mail.setReplyTo(req.email());
            mail.setSubject("Portfolio message from " + req.name());
            mail.setText(req.message());
            sender.send(mail);
        } catch (Exception e) {
            // The message is already stored, so a mail failure must not fail the request.
            log.warn("Could not send notification email", e);
        }
    }
}
