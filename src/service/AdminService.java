package service;

import model.Footballer;
import model.League;
import model.Team;

import java.util.ArrayList;
import java.util.List;

/**
 * Handles administrative functions:
 * - Data entry, updates, and removal of teams & footballers.
 * - Recording match results and triggering dynamic point & price adjustments.
 */
public class AdminService {
    private final MarketService marketService;
    private final List<Team> teams;
    private final List<League> leagues;

    public AdminService(MarketService marketService) {
        this.marketService = marketService;
        this.teams = new ArrayList<>();
        this.leagues = new ArrayList<>();
    }

    public void registerLeague(League league) {
        leagues.add(league);
    }

    public void registerTeam(Team team) {
        teams.add(team);
    }

    public List<Team> getAllTeams() {
        return teams;
    }

    public List<League> getAllLeagues() {
        return leagues;
    }

    public Team findTeamById(int teamId) {
        for (Team t : teams) {
            if (t.getId() == teamId) return t;
        }
        return null;
    }

    public boolean addTeam(int id, String name, String league) {
        if (findTeamById(id) != null) {
            System.out.println("❌ Team with ID " + id + " already exists!");
            return false;
        }
        Team t = new Team(id, name, league);
        teams.add(t);
        System.out.println("✅ Successfully added team: " + t);
        return true;
    }

    public boolean removeTeam(int teamId) {
        return teams.removeIf(t -> t.getId() == teamId);
    }

    public boolean addFootballer(Footballer f) {
        if (marketService.getById(f.getId()) != null) {
            System.out.println("❌ Footballer with ID " + f.getId() + " already exists!");
            return false;
        }
        marketService.registerFootballer(f);

        // Also add to corresponding Team object
        for (Team t : teams) {
            if (t.getName().equalsIgnoreCase(f.getClub())) {
                t.addFootballer(f);
                break;
            }
        }
        System.out.println("✅ Footballer added to market: " + f.getName());
        return true;
    }

    public boolean removeFootballer(int id) {
        Footballer f = marketService.getById(id);
        if (f == null) {
            System.out.println("❌ Footballer ID " + id + " not found!");
            return false;
        }
        marketService.removeFootballer(id);
        for (Team t : teams) {
            t.removeFootballer(id);
        }
        System.out.println("✅ Removed " + f.getName() + " from market and teams.");
        return true;
    }

    /**
     * Requirement: After each match played in a specific league, Admin to update
     * footballers points per the goals they scored thus footballers price get
     * increased/decreased per new points.
     */
    public boolean recordMatchResult(int footballerId, int goalsScored) {
        Footballer f = marketService.getById(footballerId);
        if (f == null) {
            System.out.println("❌ Footballer ID " + footballerId + " not found in market!");
            return false;
        }

        double oldPrice = f.getPrice();
        int oldPoints = f.getPoints();

        // Perform dynamic update (+5 points per goal, +$1,000 price per goal)
        f.recordMatchGoals(goalsScored);

        System.out.println("\n⚽ MATCH RECORD APPLIED:");
        System.out.printf("   Player: %s (%s)%n", f.getName(), f.getClub());
        System.out.printf("   Goals Scored Today: %d%n", goalsScored);
        System.out.printf("   Points: %d ➔ %d (+%d pts)%n", oldPoints, f.getPoints(), (f.getPoints() - oldPoints));
        System.out.printf("   Market Price: $%,.0f ➔ $%,.0f (+$%,.0f)%n\n",
                oldPrice, f.getPrice(), (f.getPrice() - oldPrice));
        return true;
    }
}
