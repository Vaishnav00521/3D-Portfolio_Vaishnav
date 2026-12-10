package dev.vaishnav.portfolio;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Answers GET / so opening the bare API address shows a clear "running" message instead of Spring's
 * "Whitelabel Error Page". It reveals nothing beyond the service name; real checks use /actuator/health.
 */
@RestController
public class RootController {
    @GetMapping("/")
    public Map<String, String> root() {
        return Map.of("service", "portfolio-api", "status", "running");
    }
}
