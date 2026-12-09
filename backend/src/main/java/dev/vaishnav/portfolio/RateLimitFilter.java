package dev.vaishnav.portfolio;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Limits contact submissions to 5 per 10 minutes per client IP (single-instance, in memory). */
@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private static final int MAX = 5;
    private static final long WINDOW_MS = Duration.ofMinutes(10).toMillis();
    private final ConcurrentHashMap<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !(request.getMethod().equals("POST") && request.getRequestURI().equals("/api/contact"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = forwarded != null ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        long now = System.currentTimeMillis();

        Deque<Long> q = hits.computeIfAbsent(ip, k -> new ArrayDeque<>());
        boolean blocked;
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() > WINDOW_MS) q.pollFirst();
            blocked = q.size() >= MAX;
            if (!blocked) q.addLast(now);
        }
        if (blocked) {
            response.setStatus(429);
            return;
        }
        chain.doFilter(request, response);
    }
}
