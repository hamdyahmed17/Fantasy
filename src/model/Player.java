package model;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a Fantasy Manager / Player competing in the league.
 * Each player has: ID, username, password, budget (default 100K) & created team.
 */
public class Player extends User {
    public static final double DEFAULT_STARTUP_BUDGET = 100000.0; // 100K as specified
    public static final int MAX_SQUAD_CAPACITY = 15; // Full club inventory capacity (11 starters + up to 4 bench reserves)
    public static final int MIN_SQUAD_CAPACITY = 11; // Full 11-player starting XI requirement
    public static final String DEFAULT_FORMATION = "4-3-3";
    public static final String FREE_FORMATION = "FREE";

    private static final double[][] DEFAULT_FREE_COORDS = {
        {22.0, 16.0}, {50.0, 14.0}, {78.0, 16.0},
        {24.0, 42.0}, {50.0, 44.0}, {76.0, 42.0},
        {16.0, 68.0}, {38.5, 70.0}, {61.5, 70.0}, {84.0, 68.0},
        {50.0, 88.0}
    };

    private double budget;
    private List<Footballer> squad; // Complete Player Inventory of owned contracts
    private String formation = DEFAULT_FORMATION; // Current 11-player tactical formation plan
    private List<Integer> pitchLineup = new ArrayList<>(); // Starters assigned to pitch slots
    private double[][] freePositions; // Custom (x%, y%) pitch coordinates for FREE plan

    public Player(int id, String username, String password) {
        super(id, username, password, "PLAYER");
        this.budget = DEFAULT_STARTUP_BUDGET;
        this.squad = new ArrayList<>();
    }

    public Player(int id, String username, String password, double budget) {
        super(id, username, password, "PLAYER");
        this.budget = budget;
        this.squad = new ArrayList<>();
    }

    public double getBudget() { return budget; }
    public void setBudget(double budget) { this.budget = budget; }
    public List<Footballer> getSquad() { return squad; }

    /**
     * Checks whether this player already has a specific footballer in their squad.
     */
    public boolean hasFootballer(int footballerId) {
        for (Footballer f : squad) {
            if (f.getId() == footballerId) return true;
        }
        return false;
    }

    /**
     * Requirement: Player can buy any footballer within his budget.
     * Budget is updated with each purchase.
     */
    public boolean buyFootballer(Footballer footballer) {
        if (footballer == null) return false;
        if (hasFootballer(footballer.getId())) {
            System.out.println("❌ Error: " + footballer.getName() + " is already in your squad!");
            return false;
        }
        if (squad.size() >= MAX_SQUAD_CAPACITY) {
            System.out.println("❌ Error: Squad is full (Max " + MAX_SQUAD_CAPACITY + " players). Sell a player first.");
            return false;
        }
        if (this.budget < footballer.getPrice()) {
            System.out.printf("❌ Error: Insufficient budget! Needed $%,.0f, but current budget is $%,.0f%n",
                    footballer.getPrice(), this.budget);
            return false;
        }

        this.budget -= footballer.getPrice();
        this.squad.add(footballer);
        boolean placed = false;
        for (int i = 0; i < pitchLineup.size(); i++) {
            if (pitchLineup.get(i) == 0) {
                pitchLineup.set(i, footballer.getId());
                placed = true;
                break;
            }
        }
        if (!placed && pitchLineup.size() < getFormationRequiredSlots()) {
            pitchLineup.add(footballer.getId());
        }
        System.out.printf("✅ Bought %s for $%,.0f. Remaining budget: $%,.0f%n",
                footballer.getName(), footballer.getPrice(), this.budget);
        return true;
    }

    /**
     * Requirement: Player can sell any footballer he owns.
     * Player price is refunded back to his budget.
     */
    public boolean sellFootballer(int footballerId) {
        for (int i = 0; i < squad.size(); i++) {
            Footballer f = squad.get(i);
            if (f.getId() == footballerId) {
                this.budget += f.getPrice();
                squad.remove(i);
                pitchLineup.remove((Integer) footballerId);
                System.out.printf("✅ Sold %s. Refunded $%,.0f to budget. New budget: $%,.0f%n",
                        f.getName(), f.getPrice(), this.budget);
                return true;
            }
        }
        System.out.println("❌ Error: Footballer ID " + footballerId + " is not in your squad.");
        return false;
    }

    /**
     * Requirement: Player can replace an existing footballer with a new one within budget.
     */
    public boolean replaceFootballer(int oldFootballerId, Footballer newFootballer) {
        if (newFootballer == null) return false;
        if (hasFootballer(newFootballer.getId())) {
            System.out.println("❌ Error: " + newFootballer.getName() + " is already in your squad!");
            return false;
        }

        Footballer old = null;
        int oldIndex = -1;
        for (int i = 0; i < squad.size(); i++) {
            if (squad.get(i).getId() == oldFootballerId) {
                old = squad.get(i);
                oldIndex = i;
                break;
            }
        }

        if (old == null) {
            System.out.println("❌ Error: Old footballer not found in squad.");
            return false;
        }

        double netCost = newFootballer.getPrice() - old.getPrice();
        if (netCost > this.budget) {
            System.out.printf("❌ Error: Replacement exceeds budget! Net cost: $%,.0f, Available budget: $%,.0f%n",
                    netCost, this.budget);
            return false;
        }

        this.budget -= netCost;
        squad.set(oldIndex, newFootballer);
        int pIdx = pitchLineup.indexOf(oldFootballerId);
        if (pIdx != -1) {
            pitchLineup.set(pIdx, newFootballer.getId());
        }
        System.out.printf("✅ Replaced %s with %s. Net cost: $%,.0f. New budget: $%,.0f%n",
                old.getName(), newFootballer.getName(), netCost, this.budget);
        return true;
    }

    // =========================================================================
    // TACTICAL FORMATION & PITCH LINEUP MANAGEMENT
    // =========================================================================

    /**
     * Validates that a formation string represents a real 11-player team plan
     * (either "FREE" custom pitch or 10 outfield players across 3-4 lines + 1 goalkeeper).
     */
    public static boolean isValidFormation(String fmt) {
        if (fmt == null || fmt.trim().isEmpty()) return false;
        String trimmed = fmt.trim();
        if (FREE_FORMATION.equalsIgnoreCase(trimmed)) return true;
        String[] parts = trimmed.split("-");
        if (parts.length < 3 || parts.length > 4) return false;
        int sum = 0;
        for (String p : parts) {
            try {
                int n = Integer.parseInt(p.trim());
                if (n <= 0 || n > 6) return false;
                sum += n;
            } catch (NumberFormatException e) {
                return false;
            }
        }
        return sum == 10;
    }

    public int getFormationRequiredSlots() {
        String f = getFormation();
        if (FREE_FORMATION.equalsIgnoreCase(f)) {
            return MIN_SQUAD_CAPACITY;
        }
        String[] parts = f.split("-");
        int sum = 0;
        for (String p : parts) {
            try {
                sum += Integer.parseInt(p.trim());
            } catch (NumberFormatException ignored) {}
        }
        return (sum > 0) ? (sum + 1) : MIN_SQUAD_CAPACITY;
    }

    public String getFormation() {
        if (!isValidFormation(formation)) return DEFAULT_FORMATION;
        return FREE_FORMATION.equalsIgnoreCase(formation.trim()) ? FREE_FORMATION : formation.trim();
    }

    public void setFormation(String formation) {
        if (!isValidFormation(formation)) {
            return;
        }
        String trimmed = formation.trim();
        this.formation = FREE_FORMATION.equalsIgnoreCase(trimmed) ? FREE_FORMATION : trimmed;
        getPitchLineup();
    }

    public double[][] getFreePositions() {
        if (freePositions == null || freePositions.length != MIN_SQUAD_CAPACITY) {
            resetFreePositions();
        }
        return freePositions;
    }

    public void resetFreePositions() {
        freePositions = new double[MIN_SQUAD_CAPACITY][2];
        for (int i = 0; i < MIN_SQUAD_CAPACITY; i++) {
            freePositions[i][0] = DEFAULT_FREE_COORDS[i][0];
            freePositions[i][1] = DEFAULT_FREE_COORDS[i][1];
        }
    }

    public boolean setFreeSlotPosition(int slotIndex, double x, double y) {
        double[][] coords = getFreePositions();
        if (slotIndex < 0 || slotIndex >= coords.length || Double.isNaN(x) || Double.isNaN(y)) {
            return false;
        }
        coords[slotIndex][0] = clampPercent(x, 8.0, 92.0);
        coords[slotIndex][1] = clampPercent(y, 8.0, 92.0);
        return true;
    }

    public void setAllFreePositions(List<double[]> positions) {
        double[][] coords = getFreePositions();
        if (positions == null) return;
        int limit = Math.min(coords.length, positions.size());
        for (int i = 0; i < limit; i++) {
            double[] pair = positions.get(i);
            if (pair != null && pair.length >= 2) {
                setFreeSlotPosition(i, pair[0], pair[1]);
            }
        }
    }

    private static double clampPercent(double val, double min, double max) {
        return Math.max(min, Math.min(max, Math.round(val * 10.0) / 10.0));
    }

    public List<Integer> getPitchLineup() {
        // Purge any IDs that are no longer in squad
        for (int i = 0; i < pitchLineup.size(); i++) {
            int id = pitchLineup.get(i);
            if (id != 0 && !hasFootballer(id)) {
                pitchLineup.set(i, 0);
            }
        }
        int targetSlots = getFormationRequiredSlots();
        if (pitchLineup.isEmpty() && !squad.isEmpty()) {
            for (Footballer sq : squad) {
                if (pitchLineup.size() >= targetSlots) break;
                pitchLineup.add(sq.getId());
            }
        }
        while (pitchLineup.size() < targetSlots) {
            pitchLineup.add(0);
        }
        while (pitchLineup.size() > targetSlots) {
            pitchLineup.remove(pitchLineup.size() - 1);
        }
        return pitchLineup;
    }

    public void setPitchLineup(List<Integer> newLineup) {
        this.pitchLineup = new ArrayList<>();
        if (newLineup != null) {
            for (Integer id : newLineup) {
                if (id != null && (id == 0 || hasFootballer(id))) {
                    this.pitchLineup.add(id);
                } else {
                    this.pitchLineup.add(0);
                }
            }
        }
        int targetSlots = getFormationRequiredSlots();
        while (pitchLineup.size() < targetSlots) {
            pitchLineup.add(0);
        }
        while (pitchLineup.size() > targetSlots) {
            pitchLineup.remove(pitchLineup.size() - 1);
        }
    }

    public boolean assignPitchSlot(int slotIndex, int footballerId) {
        if (!hasFootballer(footballerId)) return false;
        getPitchLineup();
        // Remove footballer from existing slot if already on pitch
        int existingIdx = pitchLineup.indexOf(footballerId);
        if (existingIdx != -1) {
            pitchLineup.set(existingIdx, 0);
        }
        if (slotIndex >= 0 && slotIndex < pitchLineup.size()) {
            pitchLineup.set(slotIndex, footballerId);
            return true;
        }
        return false;
    }

    public boolean swapPitchSlots(int slot1, int slot2) {
        getPitchLineup();
        if (slot1 >= 0 && slot1 < pitchLineup.size() && slot2 >= 0 && slot2 < pitchLineup.size()) {
            int temp = pitchLineup.get(slot1);
            pitchLineup.set(slot1, pitchLineup.get(slot2));
            pitchLineup.set(slot2, temp);
            return true;
        }
        return false;
    }

    public boolean removeFromPitch(int footballerId) {
        int idx = pitchLineup.indexOf(footballerId);
        if (idx != -1) {
            pitchLineup.set(idx, 0);
            return true;
        }
        return false;
    }

    public List<Footballer> getBench() {
        List<Integer> starters = getPitchLineup();
        List<Footballer> bench = new ArrayList<>();
        for (Footballer f : squad) {
            if (!starters.contains(f.getId())) {
                bench.add(f);
            }
        }
        return bench;
    }

    /**
     * Calculates the sum of points of all footballers currently in the squad.
     */
    public int calculateTotalPoints() {
        int total = 0;
        for (Footballer f : squad) {
            total += f.getPoints();
        }
        return total;
    }

    @Override
    public String toString() {
        return String.format("Manager: %-12s | Squad: %d/%d | Budget: $%,.0f | Total Points: %d",
                username, squad.size(), MAX_SQUAD_CAPACITY, budget, calculateTotalPoints());
    }
}
