package dev.vaishnav.portfolio;

import jakarta.persistence.*;

@Entity
@Table(name = "site_stats")
public class SiteStat {
    @Id
    private Long id = 1L;
    private long visits;

    public long getVisits() { return visits; }
    public void increment() { visits++; }
}
