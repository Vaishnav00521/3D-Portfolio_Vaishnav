package dev.vaishnav.portfolio;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Per-client limits (single instance, in memory):
 * contact submissions 5 per 10 minutes, visit-counter increments 30 per 10 minutes.
 * When the shared secret is set, contact submissions without it are refused outright (401).
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private static final long WINDOW_MS = Duration.ofMinutes(10).toMillis();
    private static final int MAX_KEYS = 20_000;

    private final String secret;
    private final SlidingWindowLimiter contact = new SlidingWindowLimiter(5, WINDOW_MS, MAX_KEYS, System::currentTimeMillis);
    private final SlidingWindowLimiter visit = new SlidingWindowLimiter(30, WINDOW_MS, MAX_KEYS, System::currentTimeMillis);

    public RateLimitFilter(@Value("${portfolio.shared-secret:}") String secret) {
        this.secret = secret;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getMethod().equals("POST") || !isContact(request) && !isVisit(request);
    }

    private static boolean isContact(HttpServletRequest r) {
        return r.getRequestURI().equals("/api/contact");
    }

    private static boolean isVisit(HttpServletRequest r) {
        return r.getRequestURI().equals("/api/stats/visit");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        boolean isContact = isContact(request);

        if (isContact && !secret.isBlank() && !ClientAddress.hasValidKey(request, secret)) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        String ip = ClientAddress.of(request, secret);
        if (!(isContact ? contact : visit).tryAcquire(ip)) {
            response.setStatus(429);
            response.setHeader("Retry-After", String.valueOf(WINDOW_MS / 1000));
            return;
        }
        chain.doFilter(request, response);
    }
}
