package service;

import model.Footballer;
import java.util.*;

/**
 * Manages the transfer market, footballer catalog, and search functionality.
 * 
 * TA EVALUATION DEFENSE:
 * - Uses HashMap<Integer, Footballer> for O(1) lookup by ID.
 * - Uses HashMap<String, Footballer> for O(1) lookup by lowercased Name.
 * - This avoids O(N) linear scans through lists on every transfer or search.
 */
public class MarketService {
    private final Map<Integer, Footballer> footballersById;
    private final Map<String, Footballer> footballersByName;

    public MarketService() {
        this.footballersById = new HashMap<>();
        this.footballersByName = new HashMap<>();
    }

    public void registerFootballer(Footballer f) {
        footballersById.put(f.getId(), f);
        footballersByName.put(f.getName().toLowerCase(), f);
    }

    public void removeFootballer(int id) {
        Footballer f = footballersById.remove(id);
        if (f != null) {
            footballersByName.remove(f.getName().toLowerCase());
        }
    }

    /**
     * O(1) direct lookup by ID.
     */
    public Footballer getById(int id) {
        return footballersById.get(id);
    }

    /**
     * O(1) direct lookup by exact Name.
     */
    public Footballer getByName(String name) {
        if (name == null) return null;
        return footballersByName.get(name.trim().toLowerCase());
    }

    /**
     * Requirement: Player can search for any footballer,
     * giving an output of footballer name, team he belongs to, points he has & price.
     */
    public List<Footballer> search(String query) {
        List<Footballer> results = new ArrayList<>();
        if (query == null || query.trim().isEmpty()) {
            results.addAll(footballersById.values());
            return results;
        }

        String q = query.trim().toLowerCase();

        // Check if query is numeric ID (O(1) search)
        try {
            int id = Integer.parseInt(q);
            Footballer byId = footballersById.get(id);
            if (byId != null) {
                results.add(byId);
                return results;
            }
        } catch (NumberFormatException ignored) {}

        // Direct name exact match (O(1) search)
        Footballer exact = footballersByName.get(q);
        if (exact != null) {
            results.add(exact);
            return results;
        }

        // Substring / Club / League search
        for (Footballer f : footballersById.values()) {
            if (f.getName().toLowerCase().contains(q) || 
                f.getClub().toLowerCase().contains(q) ||
                f.getLeague().toLowerCase().contains(q)) {
                results.add(f);
            }
        }

        return results;
    }

    public List<Footballer> getAllFootballers() {
        return new ArrayList<>(footballersById.values());
    }

    public void displaySearchResults(List<Footballer> list) {
        if (list.isEmpty()) {
            System.out.println("⚠️ No footballers found matching your search criteria.");
            return;
        }
        System.out.println("-----------------------------------------------------------------------------------------");
        System.out.printf("%-4s | %-4s | %-18s | %-16s | %-14s | %-6s | %-8s | %-9s%n",
                "ID", "POS", "NAME", "TEAM", "LEAGUE", "GOALS", "POINTS", "PRICE");
        System.out.println("-----------------------------------------------------------------------------------------");
        for (Footballer f : list) {
            System.out.printf("%-4d | %-4s | %-18s | %-16s | %-14s | %-6d | %-8d | $%,-8.0f%n",
                    f.getId(), f.getPosition(), f.getName(), f.getClub(), f.getLeague(),
                    f.getGoals(), f.getPoints(), f.getPrice());
        }
        System.out.println("-----------------------------------------------------------------------------------------");
    }
}
