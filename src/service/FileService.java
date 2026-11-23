package service;

import model.*;

import java.io.*;
import java.util.*;

/**
 * Handles File Persistence for the project.
 * 
 * Requirement:
 * "You should read data once at the beginning of your run then do your
 * operations and accessing data structures then save in files at the end of
 * your program"
 */
public class FileService {
    private static final String DATA_DIR = "data";
    private static final String TEAMS_FILE = "data/teams.txt";
    private static final String FOOTBALLERS_FILE = "data/footballers.txt";
    private static final String USERS_FILE = "data/users.txt";

    public static class LoadedData {
        public List<League> leagues = new ArrayList<>();
        public List<Team> teams = new ArrayList<>();
        public MarketService marketService = new MarketService();
        public List<User> users = new ArrayList<>();
        public List<Player> players = new ArrayList<>();
        public Admin admin;
    }

    /**
     * Reads all data once at program startup.
     * If data files do not exist yet, creates default seed files.
     */
    public LoadedData loadAll() {
        File dir = new File(DATA_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        File fFile = new File(FOOTBALLERS_FILE);
        if (!fFile.exists()) {
            createDefaultSeedData();
        }

        LoadedData data = new LoadedData();
        loadTeamsAndLeagues(data);
        loadFootballers(data);
        loadUsers(data);

        return data;
    }

    private void loadTeamsAndLeagues(LoadedData data) {
        Map<String, League> leagueMap = new HashMap<>();
        try (BufferedReader br = new BufferedReader(new FileReader(TEAMS_FILE))) {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                String[] parts = line.split(",");
                if (parts.length >= 3) {
                    int id = Integer.parseInt(parts[0].trim());
                    String name = parts[1].trim();
                    String leagueName = parts[2].trim();

                    League league = leagueMap.computeIfAbsent(leagueName, k -> {
                        League l = new League(leagueMap.size() + 1, k);
                        data.leagues.add(l);
                        return l;
                    });

                    Team team = new Team(id, name, leagueName);
                    league.addTeam(team);
                    data.teams.add(team);
                }
            }
        } catch (IOException e) {
            System.out.println("Note: Loading default teams due to: " + e.getMessage());
        }
    }

    private void loadFootballers(LoadedData data) {
        try (BufferedReader br = new BufferedReader(new FileReader(FOOTBALLERS_FILE))) {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                String[] p = line.split(",");
                if (p.length >= 8) {
                    int id = Integer.parseInt(p[0].trim());
                    String name = p[1].trim();
                    String club = p[2].trim();
                    String league = p[3].trim();
                    String pos = p[4].trim();
                    double price = Double.parseDouble(p[5].trim());
                    int points = Integer.parseInt(p[6].trim());
                    int goals = Integer.parseInt(p[7].trim());

                    Footballer f = new Footballer(id, name, club, league, pos, price, points, goals);
                    data.marketService.registerFootballer(f);

                    // Attach to club
                    for (Team t : data.teams) {
                        if (t.getName().equalsIgnoreCase(club)) {
                            t.addFootballer(f);
                            break;
                        }
                    }
                }
            }
        } catch (IOException e) {
            System.out.println("Error reading footballers: " + e.getMessage());
        }
    }

    private void loadUsers(LoadedData data) {
        try (BufferedReader br = new BufferedReader(new FileReader(USERS_FILE))) {
            String line;
            while ((line = br.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                String[] p = line.split(",", -1);
                if (p.length >= 5) {
                    String role = p[0].trim();
                    int id = Integer.parseInt(p[1].trim());
                    String username = p[2].trim();
                    String password = p[3].trim();

                    if ("ADMIN".equalsIgnoreCase(role)) {
                        Admin admin = new Admin(id, username, password);
                        data.admin = admin;
                        data.users.add(admin);
                    } else {
                        double budget = Double.parseDouble(p[4].trim());
                        Player player = new Player(id, username, password, budget);

                        if (p.length >= 6 && !p[5].trim().isEmpty()) {
                            String[] squadIds = p[5].trim().split(";");
                            for (String sid : squadIds) {
                                if (!sid.trim().isEmpty()) {
                                    int fId = Integer.parseInt(sid.trim());
                                    Footballer f = data.marketService.getById(fId);
                                    if (f != null) {
                                        player.getSquad().add(f);
                                    }
                                }
                            }
                        }
                        data.players.add(player);
                        data.users.add(player);
                    }
                }
            }
        } catch (IOException e) {
            System.out.println("Error reading users: " + e.getMessage());
        }
    }

    /**
     * Saves all data once at program shutdown.
     */
    public void saveAll(List<Team> teams, MarketService marketService, List<User> users) {
        saveTeams(teams);
        saveFootballers(marketService.getAllFootballers());
        saveUsers(users);
        System.out.println("💾 [FileManager] All application state successfully saved to disk files!");
    }

    private void saveTeams(List<Team> teams) {
        try (PrintWriter pw = new PrintWriter(new FileWriter(TEAMS_FILE))) {
            pw.println("# ID,NAME,LEAGUE");
            for (Team t : teams) {
                pw.printf("%d,%s,%s%n", t.getId(), t.getName(), t.getLeague());
            }
        } catch (IOException e) {
            System.out.println("Error saving teams: " + e.getMessage());
        }
    }

    private void saveFootballers(List<Footballer> footballers) {
        try (PrintWriter pw = new PrintWriter(new FileWriter(FOOTBALLERS_FILE))) {
            pw.println("# ID,NAME,CLUB,LEAGUE,POSITION,PRICE,POINTS,GOALS");
            for (Footballer f : footballers) {
                pw.printf("%d,%s,%s,%s,%s,%.0f,%d,%d%n",
                        f.getId(), f.getName(), f.getClub(), f.getLeague(),
                        f.getPosition(), f.getPrice(), f.getPoints(), f.getGoals());
            }
        } catch (IOException e) {
            System.out.println("Error saving footballers: " + e.getMessage());
        }
    }

    private void saveUsers(List<User> users) {
        try (PrintWriter pw = new PrintWriter(new FileWriter(USERS_FILE))) {
            pw.println("# ROLE,ID,USERNAME,PASSWORD,BUDGET,SQUAD_IDS");
            for (User u : users) {
                if (u instanceof Admin) {
                    pw.printf("ADMIN,%d,%s,%s,0,%n", u.getId(), u.getUsername(), u.getPassword());
                } else if (u instanceof Player) {
                    Player p = (Player) u;
                    StringBuilder sb = new StringBuilder();
                    for (int i = 0; i < p.getSquad().size(); i++) {
                        sb.append(p.getSquad().get(i).getId());
                        if (i < p.getSquad().size() - 1) sb.append(";");
                    }
                    pw.printf("PLAYER,%d,%s,%s,%.0f,%s%n",
                            p.getId(), p.getUsername(), p.getPassword(), p.getBudget(), sb.toString());
                }
            }
        } catch (IOException e) {
            System.out.println("Error saving users: " + e.getMessage());
        }
    }

    private void createDefaultSeedData() {
        try {
            // 1. Teams
            try (PrintWriter pw = new PrintWriter(new FileWriter(TEAMS_FILE))) {
                pw.println("# ID,NAME,LEAGUE");
                pw.println("1,Liverpool,Premier League");
                pw.println("2,Manchester City,Premier League");
                pw.println("3,Arsenal,Premier League");
                pw.println("4,Real Madrid,La Liga");
                pw.println("5,Barcelona,La Liga");
            }

            // 2. Footballers
            try (PrintWriter pw = new PrintWriter(new FileWriter(FOOTBALLERS_FILE))) {
                pw.println("# ID,NAME,CLUB,LEAGUE,POSITION,PRICE,POINTS,GOALS");
                pw.println("1,Mohamed Salah,Liverpool,Premier League,FWD,14000,25,5");
                pw.println("2,Erling Haaland,Manchester City,Premier League,FWD,15000,30,6");
                pw.println("3,Vinicius Jr,Real Madrid,La Liga,FWD,14500,28,5");
                pw.println("4,Bukayo Saka,Arsenal,Premier League,FWD,12000,20,4");
                pw.println("5,Jude Bellingham,Real Madrid,La Liga,MID,13000,22,4");
                pw.println("6,Kevin De Bruyne,Manchester City,Premier League,MID,12500,18,2");
                pw.println("7,Rodri,Manchester City,Premier League,MID,11000,15,2");
                pw.println("8,Pedri,Barcelona,La Liga,MID,10500,14,1");
                pw.println("9,Martin Odegaard,Arsenal,Premier League,MID,11000,16,2");
                pw.println("10,Virgil van Dijk,Liverpool,Premier League,DEF,8500,12,1");
                pw.println("11,William Saliba,Arsenal,Premier League,DEF,8000,14,1");
                pw.println("12,Antonio Rudiger,Real Madrid,La Liga,DEF,8000,11,0");
                pw.println("13,Kyle Walker,Manchester City,Premier League,DEF,7500,10,0");
                pw.println("14,Alisson Becker,Liverpool,Premier League,GK,6500,15,0");
                pw.println("15,Thibaut Courtois,Real Madrid,La Liga,GK,6500,12,0");
                pw.println("16,David Raya,Arsenal,Premier League,GK,6000,14,0");
            }

            // 3. Users (Min 5 Players + 1 Admin)
            try (PrintWriter pw = new PrintWriter(new FileWriter(USERS_FILE))) {
                pw.println("# ROLE,ID,USERNAME,PASSWORD,BUDGET,SQUAD_IDS");
                pw.println("ADMIN,1,admin,admin123,0,");
                pw.println("PLAYER,2,Hamdy,pass123,100000,");
                pw.println("PLAYER,3,Omar,pass123,15000,2;7;11;14;5");
                pw.println("PLAYER,4,Karim,pass123,12500,1;6;10;16;4");
                pw.println("PLAYER,5,Youssef,pass123,18000,3;8;12;15;9");
                pw.println("PLAYER,6,Mostafa,pass123,11000,2;1;13;16;8");
            }
        } catch (IOException e) {
            System.out.println("Error initializing default seed files: " + e.getMessage());
        }
    }
}
