package com.flowerdesk.dto;

import java.util.Map;

public class DashboardStatsResponse {
    private long totalTickets;
    private long totalUsers;
    private long totalAgents;
    private Map<String, Long> statusCounts;
    private Map<String, Long> priorityCounts;

    public DashboardStatsResponse(long totalTickets, long totalUsers, long totalAgents,
                                  Map<String, Long> statusCounts, Map<String, Long> priorityCounts) {
        this.totalTickets = totalTickets;
        this.totalUsers = totalUsers;
        this.totalAgents = totalAgents;
        this.statusCounts = statusCounts;
        this.priorityCounts = priorityCounts;
    }

    public long getTotalTickets() { return totalTickets; }
    public void setTotalTickets(long totalTickets) { this.totalTickets = totalTickets; }

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalAgents() { return totalAgents; }
    public void setTotalAgents(long totalAgents) { this.totalAgents = totalAgents; }

    public Map<String, Long> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, Long> statusCounts) { this.statusCounts = statusCounts; }

    public Map<String, Long> getPriorityCounts() { return priorityCounts; }
    public void setPriorityCounts(Map<String, Long> priorityCounts) { this.priorityCounts = priorityCounts; }
}
