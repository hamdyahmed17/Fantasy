import model.*;
import service.*;

import java.util.List;
import java.util.Scanner;

/**
 * Main Interactive Application Entry Point.
 * 
 * Satisfies all project requirements:
 * 1. Startup: Reads data once from files into memory data structures (HashMaps, Lists).
 * 2. Minimum 5 players competing with $100K startup budget.
 * 3. Market search, buy, sell, replace operations updating budget in real-time.
 * 4. Admin match recording: goals scored award points and dynamically adjust footballer market value.
 * 5. Top 3 Leaderboard ranking via Max-Heap (PriorityQueue) with #1 winner prize.
 * 6. Bonus: Lucky Wheel mini-game & Fair Play violation rules.
 * 7. Choice 5: Web GUI link with ordinary HTML, CSS, and JS website.
 * 8. Shutdown: Saves data structures back to files upon exit.
 */
public class Main {
    private static FileService fileService;
    private static FileService.LoadedData data;
    private static AdminService adminService;
    private static LeaderboardService leaderboardService;
    private static LuckyWheel luckyWheel;
    private static WebServer webServer;
    private static Scanner scanner;

    public static void main(String[] args) {
        scanner = new Scanner(System.in);
        fileService = new FileService();
        leaderboardService = new LeaderboardService();
        luckyWheel = new LuckyWheel();

        // 1. Startup: Read data once from disk
        System.out.println("==================================================================");
        System.out.println("       ⚽ FANTASY FOOTBALL LEAGUE — DATA STRUCTURES PROJECT ⚽   ");
        System.out.println("==================================================================");
        System.out.println("📂 [Startup] Loading league database from files...");
        data = fileService.loadAll();
        adminService = new AdminService(data.marketService);
        for (Team t : data.teams) adminService.registerTeam(t);
        for (League l : data.leagues) adminService.registerLeague(l);
        System.out.printf("✅ Loaded %d teams, %d footballers, and %d managers into RAM.%n%n",
                data.teams.size(), data.marketService.getAllFootballers().size(), data.players.size());

        // Initialize Web Server instance
        webServer = new WebServer(8080, data.marketService, adminService, leaderboardService, data.players, data.teams, fileService, data.users);

        // Main Login / Session Loop
        boolean running = true;
        while (running) {
            System.out.println("==================================================================");
            System.out.println("                       👤 MAIN LOGIN MENU                         ");
            System.out.println("==================================================================");
            System.out.println("1. Login as Fantasy Manager (Player)");
            System.out.println("2. Login as Administrator (Admin)");
            System.out.println("3. Register New Fantasy Manager ($100K Budget)");
            System.out.println("4. View Live Top 3 Leaderboard & Podium");
            System.out.println("5. Launch Web GUI");
            System.out.println("0. Save All Data & Exit");
            System.out.print("👉 Select option [0-5]: ");

            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    handlePlayerLogin();
                    break;
                case "2":
                    handleAdminLogin();
                    break;
                case "3":
                    handlePlayerRegistration();
                    break;
                case "4":
                    leaderboardService.displayLeaderboardAndPrize(data.players);
                    break;
                case "5":
                    handleLaunchWebGUI();
                    break;
                case "0":
                    shutdown();
                    running = false;
                    break;
                default:
                    System.out.println("❌ Invalid option. Please choose between 0 and 5.");
            }
        }
    }

    private static void handleLaunchWebGUI() {
        try {
            if (!webServer.isRunning()) {
                webServer.start();
            }
            String url = "http://localhost:" + webServer.getPort();
            System.out.println("\n==================================================================");
            System.out.println("            🌐 OPENING FANTASY WEB GUI IN BROWSER 🌐              ");
            System.out.println("==================================================================");
            System.out.println("✅ Web Server active on: " + url);
            System.out.println("🚀 Automatically launching your web browser window...");
            openBrowser(url);
            System.out.println("🔗 The website is directly linked to your Java Data Structures!");
            System.out.println("------------------------------------------------------------------");
            System.out.print("Press [ENTER] to return to CLI menu (web GUI stays active)...");
            scanner.nextLine();
        } catch (Exception e) {
            System.out.println("❌ Could not start web server: " + e.getMessage());
        }
    }

    private static void openBrowser(String url) {
        try {
            if (java.awt.Desktop.isDesktopSupported() && java.awt.Desktop.getDesktop().isSupported(java.awt.Desktop.Action.BROWSE)) {
                java.awt.Desktop.getDesktop().browse(new java.net.URI(url));
                return;
            }
        } catch (Throwable ignored) {}

        // Fallback for Linux, Windows, Mac
        String os = System.getProperty("os.name", "").toLowerCase();
        try {
            if (os.contains("win")) {
                new ProcessBuilder("rundll32", "url.dll,FileProtocolHandler", url).start();
            } else if (os.contains("mac")) {
                new ProcessBuilder("open", url).start();
            } else {
                // Linux
                try {
                    new ProcessBuilder("xdg-open", url).start();
                } catch (Exception e1) {
                    try {
                        new ProcessBuilder("google-chrome", url).start();
                    } catch (Exception e2) {
                        new ProcessBuilder("firefox", url).start();
                    }
                }
            }
        } catch (Exception e) {
            System.out.println("👉 Browser couldn't be opened automatically. Open: " + url);
        }
    }

    private static void handlePlayerLogin() {
        System.out.println("\n--- Select Manager Account ---");
        for (int i = 0; i < data.players.size(); i++) {
            Player p = data.players.get(i);
            System.out.printf("%d. %-15s (Budget: $%,.0f | Squad: %d/%d | Points: %d)%n",
                    (i + 1), p.getUsername(), p.getBudget(), p.getSquad().size(), Player.MAX_SQUAD_CAPACITY, p.calculateTotalPoints());
        }
        System.out.print("👉 Enter manager number (or 0 to cancel): ");
        try {
            int sel = Integer.parseInt(scanner.nextLine().trim());
            if (sel >= 1 && sel <= data.players.size()) {
                Player active = data.players.get(sel - 1);
                System.out.println("\n✅ Logged in as: " + active.getUsername());
                playerDashboard(active);
            }
        } catch (NumberFormatException e) {
            System.out.println("Invalid input.");
        }
    }

    private static void handleAdminLogin() {
        System.out.print("Enter Admin password (default: admin123): ");
        String pass = scanner.nextLine().trim();
        if (data.admin.authenticate(pass)) {
            System.out.println("\n✅ Admin authentication granted.");
            adminDashboard();
        } else {
            System.out.println("❌ Incorrect admin password!");
        }
    }

    private static void handlePlayerRegistration() {
        System.out.print("Enter new username: ");
        String name = scanner.nextLine().trim();
        if (name.isEmpty()) return;

        for (Player p : data.players) {
            if (p.getUsername().equalsIgnoreCase(name)) {
                System.out.println("❌ Username already taken!");
                return;
            }
        }

        System.out.print("Enter password: ");
        String pass = scanner.nextLine().trim();

        int newId = data.players.size() + 2;
        Player newPlayer = new Player(newId, name, pass);
        data.players.add(newPlayer);
        data.users.add(newPlayer);

        System.out.printf("🎉 Account created successfully! Welcome %s! You received $%,.0f startup budget.%n",
                name, newPlayer.getBudget());
    }

    // =========================================================================
    // PLAYER DASHBOARD
    // =========================================================================
    private static void playerDashboard(Player player) {
        boolean inSession = true;
        while (inSession) {
            System.out.println("\n==================================================================");
            System.out.printf(" 🏟️ MANAGER: %s | Budget: $%,.0f | Points: %d pts | Squad: %d/%d%n",
                    player.getUsername(), player.getBudget(), player.calculateTotalPoints(),
                    player.getSquad().size(), Player.MAX_SQUAD_CAPACITY);
            System.out.println("==================================================================");
            System.out.println("1. View My Squad & Tactics");
            System.out.println("2. Search Transfer Market (O(1) Fast Search)");
            System.out.println("3. Browse Full Market Catalog");
            System.out.println("4. Sign / Buy Footballer");
            System.out.println("5. Sell Footballer (Full Refund)");
            System.out.println("6. Replace / Swap Footballer");
            System.out.println("7. 🎡 Spin Lucky Wheel (Bonus)");
            System.out.println("8. ⚖️ Check Fair Play Violation Rules (Bonus)");
            System.out.println("9. 🏆 View Top 3 Leaderboard");
            System.out.println("0. Back to Main Menu");
            System.out.print("👉 Choose action [0-9]: ");

            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    viewMySquad(player);
                    break;
                case "2":
                    searchMarket();
                    break;
                case "3":
                    data.marketService.displaySearchResults(data.marketService.getAllFootballers());
                    break;
                case "4":
                    buyFootballer(player);
                    break;
                case "5":
                    sellFootballer(player);
                    break;
                case "6":
                    replaceFootballer(player);
                    break;
                case "7":
                    luckyWheel.spin(player, data.marketService.getAllFootballers());
                    break;
                case "8":
                    RuleEngine.printReport(player);
                    break;
                case "9":
                    leaderboardService.displayLeaderboardAndPrize(data.players);
                    break;
                case "0":
                    inSession = false;
                    break;
                default:
                    System.out.println("Invalid choice.");
            }
        }
    }

    private static void viewMySquad(Player player) {
        System.out.println("\n--- 🏟️ " + player.getUsername().toUpperCase() + "'S SQUAD & TACTICS ---");
        System.out.println("Active Formation: " + player.getFormation());
        System.out.println("Squad Capacity: " + player.getSquad().size() + "/" + Player.MAX_SQUAD_CAPACITY + " players");
        System.out.println("Total Squad Points: " + player.calculateTotalPoints() + " pts");

        if (player.getSquad().isEmpty()) {
            System.out.println("Your squad is currently empty! Use option 4 to sign players.");
            return;
        }

        System.out.println("\n--- 🟢 PITCH STARTERS (ACTIVE FORMATION) ---");
        List<Integer> lineup = player.getPitchLineup();
        if (lineup.isEmpty()) {
            System.out.println("No starters placed on pitch yet.");
        } else {
            for (int i = 0; i < lineup.size(); i++) {
                int fid = lineup.get(i);
                Footballer f = null;
                for (Footballer sq : player.getSquad()) {
                    if (sq.getId() == fid) { f = sq; break; }
                }
                if (f != null) {
                    System.out.printf("   Slot %d: [%-3s] ID: %-3d | %-16s | %-12s | Pts: %-3d | $%,.0f%n",
                            i + 1, f.getPosition(), f.getId(), f.getName(), f.getClub(), f.getPoints(), f.getPrice());
                } else {
                    System.out.printf("   Slot %d: [EMPTY / UNASSIGNED]%n", i + 1);
                }
            }
        }

        List<Footballer> bench = player.getBench();
        System.out.println("\n--- 💺 BENCH RESERVES (INVENTORY) ---");
        if (bench.isEmpty()) {
            System.out.println("No reserves on bench.");
        } else {
            for (Footballer f : bench) {
                System.out.printf("   [%-3s] ID: %-3d | %-16s | %-12s | Pts: %-3d | $%,.0f%n",
                        f.getPosition(), f.getId(), f.getName(), f.getClub(), f.getPoints(), f.getPrice());
            }
        }

        System.out.println("\n[1] Switch Formation  [2] Swap Pitch Slots  [3] Assign Bench Player to Slot  [0] Done");
        System.out.print("👉 Choice: ");
        String opt = scanner.nextLine().trim();
        if ("1".equals(opt)) {
            System.out.println("Available 11-Player Formations: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 3-4-3, 4-5-1, 5-3-2, 5-4-1, FREE");
            System.out.print("👉 Enter formation: ");
            String form = scanner.nextLine().trim();
            if (Player.isValidFormation(form)) {
                player.setFormation(form);
                System.out.println("✅ Formation changed to " + player.getFormation());
            } else {
                System.out.println("❌ Invalid formation. Please enter a valid 11-player plan (e.g. 4-3-3, 4-4-2, 4-2-3-1).");
            }
        } else if ("2".equals(opt)) {
            try {
                System.out.print("👉 Enter first slot (1-" + lineup.size() + "): ");
                int s1 = Integer.parseInt(scanner.nextLine().trim()) - 1;
                System.out.print("👉 Enter second slot (1-" + lineup.size() + "): ");
                int s2 = Integer.parseInt(scanner.nextLine().trim()) - 1;
                player.swapPitchSlots(s1, s2);
                System.out.println("✅ Swapped slots " + (s1 + 1) + " and " + (s2 + 1));
            } catch (Exception e) {
                System.out.println("❌ Invalid slot numbers.");
            }
        } else if ("3".equals(opt)) {
            try {
                System.out.print("👉 Enter footballer ID: ");
                int fid = Integer.parseInt(scanner.nextLine().trim());
                System.out.print("👉 Enter target pitch slot (1-" + lineup.size() + "): ");
                int slot = Integer.parseInt(scanner.nextLine().trim()) - 1;
                player.assignPitchSlot(slot, fid);
                System.out.println("✅ Assigned footballer " + fid + " to slot " + (slot + 1));
            } catch (Exception e) {
                System.out.println("❌ Invalid input.");
            }
        }
    }

    private static void searchMarket() {
        System.out.print("👉 Enter footballer name, ID, or club to search: ");
        String q = scanner.nextLine().trim();
        List<Footballer> results = data.marketService.search(q);
        data.marketService.displaySearchResults(results);
    }

    private static void buyFootballer(Player player) {
        System.out.print("👉 Enter footballer ID to buy (or 0 to cancel): ");
        try {
            int id = Integer.parseInt(scanner.nextLine().trim());
            if (id == 0) return;
            Footballer f = data.marketService.getById(id);
            if (f == null) {
                System.out.println("❌ Footballer ID " + id + " does not exist!");
                return;
            }
            player.buyFootballer(f);
        } catch (NumberFormatException e) {
            System.out.println("Invalid ID format.");
        }
    }

    private static void sellFootballer(Player player) {
        if (player.getSquad().isEmpty()) {
            System.out.println("Your squad is empty.");
            return;
        }
        System.out.println("Your current squad:");
        for (Footballer f : player.getSquad()) {
            System.out.printf("   ID: %-3d | %-16s | Price: $%,.0f%n", f.getId(), f.getName(), f.getPrice());
        }
        System.out.print("👉 Enter ID of footballer to sell (or 0 to cancel): ");
        try {
            int id = Integer.parseInt(scanner.nextLine().trim());
            if (id == 0) return;
            player.sellFootballer(id);
        } catch (NumberFormatException e) {
            System.out.println("Invalid ID format.");
        }
    }

    private static void replaceFootballer(Player player) {
        if (player.getSquad().isEmpty()) {
            System.out.println("Your squad is empty. Sign players first.");
            return;
        }
        System.out.println("Your current squad:");
        for (Footballer f : player.getSquad()) {
            System.out.printf("   ID: %-3d | %-16s | Price: $%,.0f%n", f.getId(), f.getName(), f.getPrice());
        }
        System.out.print("👉 Enter ID of player to replace: ");
        try {
            int oldId = Integer.parseInt(scanner.nextLine().trim());
            System.out.print("👉 Enter ID of new footballer to sign: ");
            int newId = Integer.parseInt(scanner.nextLine().trim());
            Footballer newF = data.marketService.getById(newId);
            if (newF == null) {
                System.out.println("❌ New footballer ID not found.");
                return;
            }
            player.replaceFootballer(oldId, newF);
        } catch (NumberFormatException e) {
            System.out.println("Invalid ID format.");
        }
    }

    // =========================================================================
    // ADMIN DASHBOARD
    // =========================================================================
    private static void adminDashboard() {
        boolean inSession = true;
        while (inSession) {
            System.out.println("\n==================================================================");
            System.out.println("                 ⚙️ ADMINISTRATOR CONTROL PANEL                   ");
            System.out.println("==================================================================");
            System.out.println("1. ⚽ Record Match Performance (Update Goals, Points & Prices)");
            System.out.println("2. ➕ Add New Footballer to Market");
            System.out.println("3. ➖ Remove Footballer from Market");
            System.out.println("4. 🏟️ Add New Club / Team");
            System.out.println("5. 👥 View All Registered Managers");
            System.out.println("6. 🏆 View Full Leaderboard");
            System.out.println("0. Back to Main Menu");
            System.out.print("👉 Choose action [0-6]: ");

            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    recordMatch();
                    break;
                case "2":
                    addNewFootballer();
                    break;
                case "3":
                    removeFootballer();
                    break;
                case "4":
                    addNewTeam();
                    break;
                case "5":
                    viewAllManagers();
                    break;
                case "6":
                    leaderboardService.displayLeaderboardAndPrize(data.players);
                    break;
                case "0":
                    inSession = false;
                    break;
                default:
                    System.out.println("Invalid choice.");
            }
        }
    }

    private static void recordMatch() {
        System.out.println("\n--- Record Match Performance ---");
        System.out.print("👉 Enter Footballer ID who scored: ");
        try {
            int id = Integer.parseInt(scanner.nextLine().trim());
            System.out.print("👉 Enter number of goals scored: ");
            int goals = Integer.parseInt(scanner.nextLine().trim());
            if (goals <= 0) {
                System.out.println("Goals must be greater than 0.");
                return;
            }
            adminService.recordMatchResult(id, goals);
        } catch (NumberFormatException e) {
            System.out.println("Invalid input.");
        }
    }

    private static void addNewFootballer() {
        try {
            int newId = data.marketService.getAllFootballers().size() + 1;
            System.out.print("Enter Player Name: ");
            String name = scanner.nextLine().trim();
            System.out.print("Enter Club: ");
            String club = scanner.nextLine().trim();
            System.out.print("Enter League (e.g. Premier League, La Liga): ");
            String league = scanner.nextLine().trim();
            System.out.print("Enter Position (FWD, MID, DEF, GK): ");
            String pos = scanner.nextLine().trim().toUpperCase();
            System.out.print("Enter Price ($): ");
            double price = Double.parseDouble(scanner.nextLine().trim());

            Footballer f = new Footballer(newId, name, club, league, pos, price);
            adminService.addFootballer(f);
        } catch (Exception e) {
            System.out.println("Error adding footballer: " + e.getMessage());
        }
    }

    private static void removeFootballer() {
        System.out.print("Enter Footballer ID to remove: ");
        try {
            int id = Integer.parseInt(scanner.nextLine().trim());
            adminService.removeFootballer(id);
        } catch (NumberFormatException e) {
            System.out.println("Invalid ID format.");
        }
    }

    private static void addNewTeam() {
        try {
            int id = data.teams.size() + 1;
            System.out.print("Enter Team Name: ");
            String name = scanner.nextLine().trim();
            System.out.print("Enter League Name: ");
            String league = scanner.nextLine().trim();
            adminService.addTeam(id, name, league);
        } catch (Exception e) {
            System.out.println("Error adding team: " + e.getMessage());
        }
    }

    private static void viewAllManagers() {
        System.out.println("\n--- All Registered Managers ---");
        for (Player p : data.players) {
            System.out.printf("ID: %-3d | %-14s | Budget: $%,-10.0f | Squad Size: %d/%d | Total Points: %d%n",
                    p.getId(), p.getUsername(), p.getBudget(), p.getSquad().size(), Player.MAX_SQUAD_CAPACITY, p.calculateTotalPoints());
        }
    }

    // =========================================================================
    // SHUTDOWN
    // =========================================================================
    private static void shutdown() {
        if (webServer != null && webServer.isRunning()) {
            webServer.stop();
        }
        System.out.println("\n📂 [Shutdown] Saving state back to disk files...");
        fileService.saveAll(data.teams, data.marketService, data.users);
        System.out.println("👋 Goodbye! Thank you for playing Fantasy League.");
    }
}
