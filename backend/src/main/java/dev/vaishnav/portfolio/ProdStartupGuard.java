package dev.vaishnav.portfolio;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/** In the "prod" profile the app refuses to start with unsafe defaults instead of quietly running on them. */
@Configuration
@Profile("prod")
public class ProdStartupGuard {
    public ProdStartupGuard(@Value("${spring.datasource.url}") String dbUrl,
                            @Value("${portfolio.shared-secret:}") String secret,
                            @Value("${portfolio.allowed-origins}") String origins) {
        if (dbUrl.startsWith("jdbc:h2:")) {
            throw new IllegalStateException("DB_URL is not set: refusing to run production on the in-memory H2 database (messages would be lost on restart).");
        }
        if (secret.length() < 24) {
            throw new IllegalStateException("API_SHARED_SECRET must be set to at least 24 characters in production.");
        }
        if (origins.contains("localhost")) {
            // Origins are public site addresses, not secrets, so showing the value makes "unset" vs "typo" obvious in the host's log.
            throw new IllegalStateException("ALLOWED_ORIGINS is \"" + origins + "\" and still points at localhost: set it to the real site origin, e.g. https://your-site.vercel.app (no trailing slash).");
        }
    }
}
