package dev.vaishnav.portfolio;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.Test;

class SlidingWindowLimiterTest {
    private final AtomicLong now = new AtomicLong(1_000);

    @Test
    void blocksAfterMaxWithinWindowAndRecovers() {
        var limiter = new SlidingWindowLimiter(3, 10_000, 100, now::get);
        assertTrue(limiter.tryAcquire("a"));
        assertTrue(limiter.tryAcquire("a"));
        assertTrue(limiter.tryAcquire("a"));
        assertFalse(limiter.tryAcquire("a"));
        assertTrue(limiter.tryAcquire("b"), "other clients are unaffected");
        now.addAndGet(10_000);
        assertTrue(limiter.tryAcquire("a"), "allowed again once the window has passed");
    }

    @Test
    void tableStaysBoundedAndFailsClosed() {
        var limiter = new SlidingWindowLimiter(5, 10_000, 10, now::get);
        for (int i = 0; i < 10; i++) assertTrue(limiter.tryAcquire("ip" + i));
        assertFalse(limiter.tryAcquire("brand-new"), "a full table refuses new keys instead of growing");
        assertEquals(10, limiter.trackedKeys());
        assertTrue(limiter.tryAcquire("ip3"), "known keys keep working");
        now.addAndGet(20_000);
        assertTrue(limiter.tryAcquire("brand-new"), "expired keys are pruned to make room");
        assertTrue(limiter.trackedKeys() <= 10);
    }
}
