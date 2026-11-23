package model;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a league (e.g., Premier League, La Liga) containing multiple teams.
 */
public class League {
    private int id;
    private String name;
    private List<Team> teams;

    public League(int id, String name) {
        this.id = id;
        this.name = name;
        this.teams = new ArrayList<>();
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public List<Team> getTeams() { return teams; }

    public void addTeam(Team team) {
        teams.add(team);
    }

    public Team findTeamByName(String teamName) {
        for (Team t : teams) {
            if (t.getName().equalsIgnoreCase(teamName)) return t;
        }
        return null;
    }

    @Override
    public String toString() {
        return String.format("League #%d: %s (%d clubs)", id, name, teams.size());
    }
}
