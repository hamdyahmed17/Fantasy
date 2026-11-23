package model;

/**
 * Represents a professional footballer in a real-world club and league.
 * Tracks performance statistics, points, and dynamic market valuation.
 */
public class Footballer {
    private int id;
    private String name;
    private String club;
    private String league;
    private String position; // "FWD", "MID", "DEF", "GK"
    private double price;
    private int points;
    private int goals;

    public Footballer(int id, String name, String club, String league, String position, double price) {
        this.id = id;
        this.name = name;
        this.club = club;
        this.league = league;
        this.position = position;
        this.price = price;
        this.points = 0;
        this.goals = 0;
    }

    public Footballer(int id, String name, String club, String league, String position, double price, int points, int goals) {
        this.id = id;
        this.name = name;
        this.club = club;
        this.league = league;
        this.position = position;
        this.price = price;
        this.points = points;
        this.goals = goals;
    }

    // Getters and Setters
    public int getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getClub() { return club; }
    public void setClub(String club) { this.club = club; }
    public String getLeague() { return league; }
    public void setLeague(String league) { this.league = league; }
    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }
    public int getGoals() { return goals; }
    public void setGoals(int goals) { this.goals = goals; }

    /**
     * Requirement: After match played, Admin updates points per goals scored,
     * and footballer price increases/decreases per new points.
     * 
     * Rule: +5 points per goal, +$1,000 to price per goal.
     */
    public void recordMatchGoals(int scoredGoals) {
        this.goals += scoredGoals;
        int newPoints = scoredGoals * 5;
        this.points += newPoints;
        double priceIncrease = scoredGoals * 1000.0;
        this.price += priceIncrease;
    }

    @Override
    public String toString() {
        return String.format("[%s] %-18s | %-16s (%s) | Goals: %2d | Pts: %2d | Price: $%,.0f",
                position, name, club, league, goals, points, price);
    }
}
