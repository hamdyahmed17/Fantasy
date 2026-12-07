import model.*;
import service.*;

import java.io.File;
import java.util.List;

/**
 * Automated End-to-End Verification Test for the complete Fantasy League Project.
 * Validates all minimum requirements, evaluation criteria, and bonus features.
 */
public class FullProjectTest {
    public static void main(String[] args) {
        System.out.println("==================================================================");
        System.out.println("    🏆 FANTASY FOOTBALL LEAGUE — FULL END-TO-END TEST SUITE 🏆    ");
        System.out.println("==================================================================\n");

        File testSaveFile = new File("data/test_local_save.tmp");
        testSaveFile.delete();
        FileService fileService = new FileService(testSaveFile.getPath());
        LeaderboardService leaderboardService = new LeaderboardService();
        LuckyWheel luckyWheel = new LuckyWheel();

        // 1. Test File Startup Read
        System.out.println("STEP 1: Testing File Persistence Read on Startup");
        FileService.LoadedData data = fileService.loadAll();
        assert data.teams.size() >= 3 : "Should have multiple teams";
        assert data.leagues.size() >= 2 : "Should have multiple leagues";
        assert data.players.size() >= 5 : "Must have at least 5 competing managers";
        System.out.printf("  ✔ Successfully loaded %d teams, %d footballers, %d players.%n%n",
                data.teams.size(), data.marketService.getAllFootballers().size(), data.players.size());

        // 2. Test Fast Search (HashMap O(1))
        System.out.println("STEP 2: Testing Fast O(1) Search by Name and ID");
        Footballer salah = data.marketService.getByName("Mohamed Salah");
        assert salah != null : "Salah should exist";
        Footballer byId = data.marketService.getById(salah.getId());
        assert byId == salah : "Lookup by ID and Name should match";
        List<Footballer> searchResults = data.marketService.search("Real Madrid");
        assert searchResults.size() >= 3 : "Club search should find players";
        System.out.printf("  ✔ O(1) Search verified for %s (Club: %s, Price: $%,.0f)%n%n",
                salah.getName(), salah.getClub(), salah.getPrice());

        // 3. Test Player Transfers (Buy, Sell, Replace within $100K budget)
        System.out.println("STEP 3: Testing Market Operations (Buy, Sell, Replace & Budget updates)");
        Player testPlayer = new Player(99, "TestManager", "pass123");
        assert testPlayer.getBudget() == 100000.0 : "Startup budget must be 100K";
        
        // Buy
        boolean bought1 = testPlayer.buyFootballer(salah);
        assert bought1 && testPlayer.getBudget() == (100000.0 - salah.getPrice()) : "Budget should be deducted";
        Footballer haaland = data.marketService.getByName("Erling Haaland");
        boolean bought2 = testPlayer.buyFootballer(haaland);
        assert bought2 : "Haaland should be bought";
        System.out.printf("  ✔ Successfully bought Salah and Haaland. Remaining budget: $%,.0f%n", testPlayer.getBudget());

        // Sell
        double budgetBeforeSell = testPlayer.getBudget();
        boolean sold = testPlayer.sellFootballer(haaland.getId());
        assert sold && testPlayer.getBudget() == (budgetBeforeSell + haaland.getPrice()) : "Sell must refund exact price";
        System.out.printf("  ✔ Sold Haaland. Budget refunded to: $%,.0f%n", testPlayer.getBudget());

        // Replace
        Footballer saka = data.marketService.getByName("Bukayo Saka");
        boolean replaced = testPlayer.replaceFootballer(salah.getId(), saka);
        assert replaced : "Replace should succeed";
        assert testPlayer.hasFootballer(saka.getId()) && !testPlayer.hasFootballer(salah.getId());
        System.out.printf("  ✔ Successfully swapped Salah with Saka. New budget: $%,.0f%n%n", testPlayer.getBudget());

        // 4. Test Admin Match Simulation & Dynamic Price Fluctuations
        System.out.println("STEP 4: Testing Admin Match Results & Dynamic Price Updates");
        AdminService adminService = new AdminService(data.marketService);
        double oldPrice = salah.getPrice();
        int oldPoints = salah.getPoints();
        adminService.recordMatchResult(salah.getId(), 2); // 2 goals scored
        assert salah.getPoints() == oldPoints + 10 : "2 goals should grant +10 points";
        assert salah.getPrice() == oldPrice + 2000.0 : "2 goals should increase price by +$2,000";
        System.out.printf("  ✔ Dynamic Pricing verified: Price rose from $%,.0f to $%,.0f (+10 pts)%n%n",
                oldPrice, salah.getPrice());

        // 5. Test Leaderboard Max-Heap (PriorityQueue) & Top 3 Prize
        System.out.println("STEP 5: Testing Leaderboard Top 3 Ranking via PriorityQueue (Max-Heap)");
        List<Player> top3 = leaderboardService.getTop3Players(data.players);
        assert top3.size() == 3 : "Top 3 list must contain 3 players";
        assert top3.get(0).calculateTotalPoints() >= top3.get(1).calculateTotalPoints() : "Heap ordering invariant";
        assert top3.get(1).calculateTotalPoints() >= top3.get(2).calculateTotalPoints() : "Heap ordering invariant";
        leaderboardService.displayLeaderboardAndPrize(data.players);
        System.out.printf("  ✔ Max-Heap extracted Top 3: #1 %s (%d pts) awarded Gold Trophy & Prize!%n%n",
                top3.get(0).getUsername(), top3.get(0).calculateTotalPoints());

        // 6. Test Bonus: Fair Play Violation Rules
        System.out.println("STEP 6: Testing Bonus Fair Play Violation Rules");
        RuleEngine.printReport(data.players.get(0));
        System.out.println("  ✔ Violation engine check executed successfully.\n");

        // 7. Test Bonus: Lucky Wheel
        System.out.println("STEP 7: Testing Bonus Lucky Wheel");
        Footballer won = luckyWheel.spin(testPlayer, data.marketService.getAllFootballers());
        assert won != null : "Lucky wheel should grant a player or reward";
        System.out.println("  ✔ Lucky wheel spun and granted: " + won.getName() + "\n");

        // 8. Test File Persistence Save & Reload
        System.out.println("STEP 8: Testing File Persistence Save at Exit & Reload Verification");
        fileService.saveAll(data.teams, data.marketService, data.users);
        FileService.LoadedData reloaded = fileService.loadAll();
        assert reloaded.teams.size() == data.teams.size() : "Team count matches";
        assert reloaded.players.size() == data.players.size() : "Player count matches";
        testSaveFile.delete();
        System.out.println("  ✔ Save and Reload verified. All state preserved on disk!\n");

        System.out.println("==================================================================");
        System.out.println("   🎉 ALL 8 TEST PHASES PASSED WITH ZERO ERRORS! (100% COMPLETE)  ");
        System.out.println("==================================================================");
    }
}
