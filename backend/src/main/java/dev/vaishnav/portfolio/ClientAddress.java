package dev.vaishnav.portfolio;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.regex.Pattern;

/**
 * Works out who a request really came from.
 * Tomcat already resolves X-Forwarded-For against the trusted proxy list (server.tomcat.remoteip), so
 * {@code getRemoteAddr()} is safe to use. The only extra source is the visitor address that the Next.js server
 * forwards in X-Client-IP, and that is believed only when the request also carries the shared secret.
 */
final class ClientAddress {
    static final String KEY_HEADER = "X-Portfolio-Key";
    static final String CLIENT_HEADER = "X-Client-IP";
    private static final Pattern IP_LITERAL = Pattern.compile("^[0-9a-fA-F:.]{2,45}$");

    private ClientAddress() {}

    static boolean hasValidKey(HttpServletRequest request, String secret) {
        if (secret == null || secret.isBlank()) return false;
        String given = request.getHeader(KEY_HEADER);
        if (given == null) return false;
        return MessageDigest.isEqual(given.getBytes(StandardCharsets.UTF_8), secret.getBytes(StandardCharsets.UTF_8));
    }

    static String of(HttpServletRequest request, String secret) {
        if (hasValidKey(request, secret)) {
            String forwarded = request.getHeader(CLIENT_HEADER);
            if (forwarded != null && IP_LITERAL.matcher(forwarded.trim()).matches()) return forwarded.trim();
        }
        return request.getRemoteAddr();
    }
}
