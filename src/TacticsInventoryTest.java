import model.Footballer;
import model.Player;

import java.util.List;

public class TacticsInventoryTest {
    public static void main(String[] args) {
        System.out.println("=== TESTING TACTICS & INVENTORY ARCHITECTURE ===");
        
        Player manager = new Player(999, "TacticsMaster", "pass123", 200000);
        
        // 1. Verify default formation and max capacity
        assert manager.getFormation().equals("4-3-3") : "Default formation should be 4-3-3";
        assert Player.MAX_SQUAD_CAPACITY == 15 : "MAX_SQUAD_CAPACITY should be 15";
        assert Player.MIN_SQUAD_CAPACITY == 11 : "MIN_SQUAD_CAPACITY should be 11";
        System.out.println("✔ Default formation (4-3-3) and 11-player squad capacities verified.");
        
        // 2. Buy 13 footballers into inventory (11 starters + 2 bench reserves)
        for (int i = 1; i <= 13; i++) {
            Footballer f = new Footballer(i, "Player_" + i, "Club_" + i, "League_1", "FWD", 10000, 20 + i, 2);
            boolean bought = manager.buyFootballer(f);
            assert bought : "Should successfully buy player " + i;
        }
        assert manager.getSquad().size() == 13 : "Squad size should be 13";
        System.out.println("✔ Successfully purchased 13 players into inventory (11 starters + reserves).");
        
        // 3. Lineup check: 4-3-3 has 10 outfield + 1 GK = 11 slots
        List<Integer> lineup = manager.getPitchLineup();
        assert lineup.size() == 11 : "4-3-3 lineup should have 11 slots";
        System.out.println("✔ Initial 11-player lineup slots: " + lineup);
        
        // 4. Bench check
        List<Footballer> bench = manager.getBench();
        assert bench.size() == 2 : "Bench should have 2 players (13 total - 11 starters)";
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
        
        // 7. Reject legacy 5-a-side formation and switch across real 11-player plans
        manager.setFormation("2-1-1");
        assert manager.getFormation().equals("4-3-3") : "Legacy 2-1-1 plan should be rejected";

        for (String plan : new String[]{"4-4-2", "4-2-3-1", "3-5-2", "3-4-3", "4-5-1", "5-3-2", "5-4-1", "FREE"}) {
            manager.setFormation(plan);
            assert manager.getFormation().equals(plan) : "Formation should be " + plan;
            assert manager.getPitchLineup().size() == 11 : plan + " lineup should have 11 slots";
        }
        assert manager.setFreeSlotPosition(0, 33.5, 22.0) : "Should move free slot 0";
        assert manager.getFreePositions()[0][0] == 33.5 && manager.getFreePositions()[0][1] == 22.0 : "Free coordinates should match";
        manager.setFreeSlotPosition(1, -10.0, 150.0);
        assert manager.getFreePositions()[1][0] >= 8.0 && manager.getFreePositions()[1][1] <= 92.0 : "Free coordinates should clamp";
        manager.resetFreePositions();
        assert manager.getFreePositions()[0][0] == 22.0 && manager.getFreePositions()[0][1] == 16.0 : "Free reset should restore defaults";
        System.out.println("✔ Formation switching and FREE plan coordinates verified across real 11-a-side plans.");
        
        // 8. Remove from pitch / Bench player
        int removedId = manager.getPitchLineup().get(0);
        manager.removeFromPitch(removedId);
        assert manager.getPitchLineup().get(0) == 0 : "Slot 0 should now be empty (0)";
        assert manager.getBench().stream().anyMatch(f -> f.getId() == removedId) : "Removed player should be on bench";
        System.out.println("✔ Benched starter successfully, slot set to unassigned.");
        
        System.out.println("=== ALL TACTICS & INVENTORY TESTS PASSED! ===");
    }
}
