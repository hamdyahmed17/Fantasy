package model;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a Fantasy Manager / Player competing in the league.
 * Each player has: ID, username, password, budget (default 100K) & created team.
 */
public class Player extends User {
    public static final double DEFAULT_STARTUP_BUDGET = 100000.0; // 100K as specified
    public static final int MAX_SQUAD_CAPACITY = 11; // Full club inventory capacity (allows bench reserves)
    public static final int MIN_SQUAD_CAPACITY = 5;  // Minimum starting lineup requirement

    private double budget;
    private List<Footballer> squad; // Complete Player Inventory of owned contracts
    private String formation = "1-2-1"; // Current tactical formation plan
    private List<Integer> pitchLineup = new ArrayList<>(); // Starters assigned to pitch slots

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

    public int getFormationRequiredSlots() {
        String f = getFormation();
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
        return (formation != null && !formation.isEmpty()) ? formation : "1-2-1";
    }

    public void setFormation(String formation) {
        this.formation = formation;
        int targetSlots = getFormationRequiredSlots();
        while (pitchLineup.size() < targetSlots) {
            pitchLineup.add(0);
        }
        while (pitchLineup.size() > targetSlots) {
            pitchLineup.remove(pitchLineup.size() - 1);
        }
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
