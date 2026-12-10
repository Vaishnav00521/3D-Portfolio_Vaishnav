package dev.vaishnav.portfolio;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;

/**
 * Allows at most {@code max} events per key within a sliding window (single instance, in memory).
 * The table of keys is bounded: expired keys are dropped, and if the table is still full the limiter
 * refuses new keys (fails closed) instead of growing without limit.
 */
final class SlidingWindowLimiter {
    private final int max;
    private final long windowMs;
    private final int maxKeys;
    private final LongSupplier clock;
    private final ConcurrentHashMap<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    SlidingWindowLimiter(int max, long windowMs, int maxKeys, LongSupplier clock) {
        this.max = max;
        this.windowMs = windowMs;
        this.maxKeys = maxKeys;
        this.clock = clock;
    }

    /** Records one event for the key and returns true if it is allowed. */
    boolean tryAcquire(String key) {
        long now = clock.getAsLong();
        if (hits.size() >= maxKeys && !hits.containsKey(key)) {
            prune(now);
            if (hits.size() >= maxKeys) return false;
        }
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() >= windowMs) q.pollFirst();
            if (q.size() >= max) return false;
            q.addLast(now);
            return true;
        }
    }

    int trackedKeys() {
        return hits.size();
    }

    private void prune(long now) {
        hits.entrySet().removeIf(e -> {
            Deque<Long> q = e.getValue();
            synchronized (q) {
                return q.isEmpty() || now - q.peekLast() >= windowMs;
            }
        });
    }
}
