import model.Footballer;
import model.Player;

import java.util.List;

public class TacticsInventoryTest {
    public static void main(String[] args) {
        System.out.println("=== TESTING TACTICS & INVENTORY ARCHITECTURE ===");
        
        Player manager = new Player(999, "TacticsMaster", "pass123", 200000);
        
        // 1. Verify default formation and max capacity
        assert manager.getFormation().equals("1-2-1") : "Default formation should be 1-2-1";
        assert Player.MAX_SQUAD_CAPACITY == 11 : "MAX_SQUAD_CAPACITY should be 11";
        assert Player.MIN_SQUAD_CAPACITY == 5 : "MIN_SQUAD_CAPACITY should be 5";
        System.out.println("✔ Default formation and squad capacities verified.");
        
        // 2. Buy 7 footballers into inventory (exceeding old 5 cap)
        for (int i = 1; i <= 7; i++) {
            Footballer f = new Footballer(i, "Player_" + i, "Club_" + i, "League_1", "FWD", 10000, 20 + i, 2);
            boolean bought = manager.buyFootballer(f);
            assert bought : "Should successfully buy player " + i;
        }
        assert manager.getSquad().size() == 7 : "Squad size should be 7";
        System.out.println("✔ Successfully purchased 7 players into inventory (capacity > 5).");
        
        // 3. Lineup check: 1-2-1 has 4 outfield + 1 GK = 5 slots
        List<Integer> lineup = manager.getPitchLineup();
        assert lineup.size() == 5 : "1-2-1 lineup should have 5 slots";
        System.out.println("✔ Initial lineup slots: " + lineup);
        
        // 4. Bench check
        List<Footballer> bench = manager.getBench();
        assert bench.size() == 2 : "Bench should have 2 players (7 total - 5 starters)";
        System.out.println("✔ Bench reserves correctly identified (" + bench.size() + " on bench): " 
                + bench.get(0).getName() + ", " + bench.get(1).getName());
        
        // 5. Swap slots test
        int slot0Before = lineup.get(0);
        int slot1Before = lineup.get(1);
        manager.swapPitchSlots(0, 1);
        assert manager.getPitchLineup().get(0) == slot1Before : "Slot 0 should now be " + slot1Before;
        assert manager.getPitchLineup().get(1) == slot0Before : "Slot 1 should now be " + slot0Before;
        System.out.println("✔ Slot swap verified (Slot 0 <-> Slot 1).");
        
        // 6. Assign bench player to pitch slot
        int benchPlayerId = bench.get(0).getId();
        manager.assignPitchSlot(2, benchPlayerId);
        assert manager.getPitchLineup().get(2) == benchPlayerId : "Slot 2 should now have bench player";
        System.out.println("✔ Bench player successfully deployed to pitch slot 2.");
        
        // 7. Change formation to 2-1-1 and 4-3-3
        manager.setFormation("2-1-1");
        assert manager.getFormation().equals("2-1-1") : "Formation should be 2-1-1";
        assert manager.getPitchLineup().size() == 5 : "2-1-1 lineup should have 5 slots";
        
        manager.setFormation("4-3-3");
        assert manager.getFormation().equals("4-3-3") : "Formation should be 4-3-3";
        assert manager.getPitchLineup().size() == 11 : "4-3-3 lineup should have 11 slots";
        System.out.println("✔ Formation switching verified for both 5-a-side and 11-a-side plans.");
        
        // 8. Remove from pitch / Bench player
        int removedId = manager.getPitchLineup().get(0);
        manager.removeFromPitch(removedId);
        assert manager.getPitchLineup().get(0) == 0 : "Slot 0 should now be empty (0)";
        assert manager.getBench().stream().anyMatch(f -> f.getId() == removedId) : "Removed player should be on bench";
        System.out.println("✔ Benched starter successfully, slot set to unassigned.");
        
        System.out.println("=== ALL TACTICS & INVENTORY TESTS PASSED! ===");
    }
}
