package dev.vaishnav.portfolio;

import java.util.Map;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stats")
public class StatsController {
    private final SiteStatRepository repository;

    public StatsController(SiteStatRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public Map<String, Long> get() {
        return Map.of("visits", repository.findById(1L).map(SiteStat::getVisits).orElse(0L));
    }

    @PostMapping("/visit")
    @Transactional
    public Map<String, Long> visit() {
        SiteStat stat = repository.findById(1L).orElseGet(SiteStat::new);
        stat.increment();
        repository.save(stat);
        return Map.of("visits", stat.getVisits());
    }
}
