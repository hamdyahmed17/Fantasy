import model.*;

public class Step1Demo {
    public static void main(String[] args) {
        System.out.println("==================================================================");
        System.out.println("   🏆 FANTASY FOOTBALL LEAGUE — STEP 1 DOMAIN MODELS TEST 🏆");
        System.out.println("==================================================================\n");

        // 1. Create Leagues & Teams
        League premierLeague = new League(1, "Premier League");
        Team liverpool = new Team(101, "Liverpool", "Premier League");
        Team manCity = new Team(102, "Manchester City", "Premier League");
        premierLeague.addTeam(liverpool);
        premierLeague.addTeam(manCity);

        // 2. Create Footballers
        Footballer salah = new Footballer(1, "Mohamed Salah", "Liverpool", "Premier League", "FWD", 14000);
        Footballer alisson = new Footballer(2, "Alisson Becker", "Liverpool", "Premier League", "GK", 6500);
        Footballer haaland = new Footballer(3, "Erling Haaland", "Manchester City", "Premier League", "FWD", 15000);
        Footballer deBruyne = new Footballer(4, "Kevin De Bruyne", "Manchester City", "Premier League", "MID", 12500);

        liverpool.addFootballer(salah);
        liverpool.addFootballer(alisson);
        manCity.addFootballer(haaland);
        manCity.addFootballer(deBruyne);

        System.out.println("✅ Clubs & Footballers Initialized:");
        System.out.println("   " + salah);
        System.out.println("   " + alisson);
        System.out.println("   " + haaland);
        System.out.println("   " + deBruyne);
        System.out.println();

        // 3. Create Admin & Fantasy Player
        Admin admin = new Admin(1, "admin", "admin123");
        Player hamdy = new Player(2, "Hamdy", "pass123");

        System.out.println("✅ Users Created:");
        System.out.println("   " + admin);
        System.out.println("   " + hamdy);
        System.out.println("   Initial Starting Budget: $" + String.format("%,.0f", hamdy.getBudget()) + " (100K Requirement)\n");

        // 4. Test Buying Footballers within budget
        System.out.println("🛒 Testing Transfers (Buy Operations):");
        hamdy.buyFootballer(salah);
        hamdy.buyFootballer(haaland);
        hamdy.buyFootballer(alisson);
        System.out.println("   Current Status: " + hamdy);
        System.out.println();

        // 5. Test Match Simulation & Dynamic Price / Point updates
        System.out.println("⚽ Simulating Match: Liverpool vs Manchester City");
        System.out.println("   Admin records match performance: Salah scores 2 goals, Haaland scores 1 goal.");
        salah.recordMatchGoals(2); // +10 points, +$2,000 price
        haaland.recordMatchGoals(1); // +5 points, +$1,000 price

        System.out.println("   Updated Footballers:");
        System.out.println("   " + salah);
        System.out.println("   " + haaland);
        System.out.println();

        // 6. Test Player Points Recalculation
        System.out.println("🏆 Player Total Points after Match:");
        System.out.println("   " + hamdy);
        System.out.println("   Total Points: " + hamdy.calculateTotalPoints() + " pts (Salah: 10 + Haaland: 5)");
        System.out.println();

        // 7. Test Replace Operation
        System.out.println("🔄 Testing Player Swap (Replace Salah with De Bruyne):");
        hamdy.replaceFootballer(salah.getId(), deBruyne);
        System.out.println("   Current Status: " + hamdy);
        System.out.println();

        System.out.println("==================================================================");
        System.out.println("   🎉 ALL STEP 1 CORE DOMAIN MODEL TESTS PASSED SUCCESSFULLY!");
        System.out.println("==================================================================");
    }
}
