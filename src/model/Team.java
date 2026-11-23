package model;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a real-world football team/club (e.g. Liverpool, Real Madrid)
 * containing a roster of footballers.
 */
public class Team {
    private int id;
    private String name;
    private String league;
    private List<Footballer> squad;

    public Team(int id, String name, String league) {
        this.id = id;
        this.name = name;
        this.league = league;
        this.squad = new ArrayList<>();
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLeague() { return league; }
    public void setLeague(String league) { this.league = league; }
    public List<Footballer> getSquad() { return squad; }

    public void addFootballer(Footballer footballer) {
        squad.add(footballer);
    }

    public boolean removeFootballer(int footballerId) {
        return squad.removeIf(f -> f.getId() == footballerId);
    }

    public Footballer findFootballerById(int footballerId) {
        for (Footballer f : squad) {
            if (f.getId() == footballerId) return f;
        }
        return null;
    }

    @Override
    public String toString() {
        return String.format("Team #%d: %s (%s) - %d footballers", id, name, league, squad.size());
    }
}
