package dev.vaishnav.portfolio;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class ProdStartupGuardTest {
    private static final String SECRET = "b".repeat(26);

    @Test
    void refusesInMemoryDatabase() {
        assertThrows(IllegalStateException.class, () -> new ProdStartupGuard("jdbc:h2:mem:portfolio", SECRET, "https://example.com"));
    }

    @Test
    void refusesMissingOrShortSecret() {
        assertThrows(IllegalStateException.class, () -> new ProdStartupGuard("jdbc:postgresql://db/x", "", "https://example.com"));
        assertThrows(IllegalStateException.class, () -> new ProdStartupGuard("jdbc:postgresql://db/x", "short", "https://example.com"));
    }

    @Test
    void refusesLocalhostOrigin() {
        assertThrows(IllegalStateException.class, () -> new ProdStartupGuard("jdbc:postgresql://db/x", SECRET, "http://localhost:3000"));
    }

    @Test
    void acceptsSafeConfiguration() {
        assertDoesNotThrow(() -> new ProdStartupGuard("jdbc:postgresql://db/x", SECRET, "https://example.com"));
    }
}
