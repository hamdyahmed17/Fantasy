package service;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import model.Footballer;
import model.League;
import model.Player;
import model.Team;
import model.User;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.Executors;

/**
 * Built-in Lightweight HTTP Web Server (Zero external dependencies).
 * Links the Java Data Structures backend to an ordinary HTML, CSS, and JS website.
 */
public class WebServer {
    private final int port;
    private final MarketService marketService;
    private final AdminService adminService;
    private final LeaderboardService leaderboardService;
    private final List<Player> players;
    private final List<Team> teams;
    private final FileService fileService;
    private final List<User> users;
    private final LuckyWheel luckyWheel;
    private HttpServer server;
    private boolean running = false;

    public WebServer(int port, MarketService marketService, AdminService adminService,
                     LeaderboardService leaderboardService, List<Player> players, List<Team> teams) {
        this(port, marketService, adminService, leaderboardService, players, teams, new FileService(), null);
    }

    public WebServer(int port, MarketService marketService, AdminService adminService,
                     LeaderboardService leaderboardService, List<Player> players, List<Team> teams,
                     FileService fileService, List<User> users) {
        this.port = port;
        this.marketService = marketService;
        this.adminService = adminService;
        this.leaderboardService = leaderboardService;
        this.players = players;
        this.teams = teams;
        this.fileService = (fileService != null) ? fileService : new FileService();
        this.users = users;
        this.luckyWheel = new LuckyWheel();
    }

    public synchronized void persist() {
        if (fileService != null) {
            try {
                List<User> toSave = users;
                if (toSave == null || toSave.isEmpty()) {
                    toSave = new ArrayList<>(players);
                }
                fileService.saveAll(teams, marketService, toSave);
            } catch (Exception e) {
                System.err.println("Warning: auto-persist failed: " + e.getMessage());
            }
        }
    }

    public synchronized void start() throws IOException {
        if (running) return;

        server = HttpServer.create(new InetSocketAddress(port), 0);

        // API Endpoints
        server.createContext("/api/status", new StatusHandler());
        server.createContext("/api/buy", new BuyHandler());
        server.createContext("/api/sell", new SellHandler());
        server.createContext("/api/match", new MatchHandler());
        server.createContext("/api/leaderboard", new LeaderboardHandler());
        server.createContext("/api/tactics", new TacticsHandler());
        server.createContext("/api/wheel", new WheelHandler());

        // Static Web Content Handler (serves HTML, CSS, JS from 'web/' directory)
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        running = true;
    }

    public synchronized void stop() {
        if (server != null) {
            server.stop(0);
            running = false;
        }
    }

    public boolean isRunning() {
        return running;
    }

    public int getPort() {
        return port;
    }

    // =========================================================================
    // API HANDLERS
    // =========================================================================

    private class StatusHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            StringBuilder json = new StringBuilder("{");

            // 1. Footballers
            json.append("\"footballers\":[");
            List<Footballer> allF = marketService.getAllFootballers();
            for (int i = 0; i < allF.size(); i++) {
                Footballer f = allF.get(i);
                json.append(String.format(Locale.US,
                        "{\"id\":%d,\"name\":\"%s\",\"club\":\"%s\",\"league\":\"%s\",\"pos\":\"%s\",\"price\":%.0f,\"points\":%d,\"goals\":%d}",
                        f.getId(), escape(f.getName()), escape(f.getClub()), escape(f.getLeague()),
                        f.getPosition(), f.getPrice(), f.getPoints(), f.getGoals()));
                if (i < allF.size() - 1) json.append(",");
            }
            json.append("],");

            // 2. Managers / Players
            json.append("\"managers\":[");
            for (int i = 0; i < players.size(); i++) {
                Player p = players.get(i);
                json.append(String.format(Locale.US,
                        "{\"id\":%d,\"name\":\"%s\",\"budget\":%.0f,\"totalPoints\":%d,\"formation\":\"%s\",\"squad\":[",
                        p.getId(), escape(p.getUsername()), p.getBudget(), p.calculateTotalPoints(), escape(p.getFormation())));
                for (int j = 0; j < p.getSquad().size(); j++) {
                    json.append(p.getSquad().get(j).getId());
                    if (j < p.getSquad().size() - 1) json.append(",");
                }
                json.append("],\"pitchLineup\":[");
                List<Integer> starters = p.getPitchLineup();
                for (int j = 0; j < starters.size(); j++) {
                    json.append(starters.get(j));
                    if (j < starters.size() - 1) json.append(",");
                }
                json.append("],\"freePositions\":");
                appendFreePositionsJson(json, p.getFreePositions());
                json.append("}");
                if (i < players.size() - 1) json.append(",");
            }
            json.append("]}");

            sendJsonResponse(exchange, 200, json.toString());
        }
    }

    private class BuyHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            Map<String, String> params = parseParams(exchange);
            int playerId = Integer.parseInt(params.getOrDefault("playerId", "2"));
            int footballerId = Integer.parseInt(params.getOrDefault("footballerId", "0"));

            Player player = findPlayer(playerId);
            Footballer footballer = marketService.getById(footballerId);

            if (player == null || footballer == null) {
                sendJsonResponse(exchange, 400, "{\"success\":false,\"message\":\"Invalid player or footballer ID\"}");
                return;
            }

            boolean ok = player.buyFootballer(footballer);
            if (ok) persist();
            String msg = ok ? "Successfully signed " + footballer.getName() : "Purchase failed (check budget or duplicates)";
            sendJsonResponse(exchange, 200, String.format(Locale.US,
                    "{\"success\":%b,\"message\":\"%s\",\"budget\":%.0f}", ok, escape(msg), player.getBudget()));
        }
    }

    private class SellHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            Map<String, String> params = parseParams(exchange);
            int playerId = Integer.parseInt(params.getOrDefault("playerId", "2"));
            int footballerId = Integer.parseInt(params.getOrDefault("footballerId", "0"));

            Player player = findPlayer(playerId);
            if (player == null) {
                sendJsonResponse(exchange, 400, "{\"success\":false,\"message\":\"Player not found\"}");
                return;
            }

            boolean ok = player.sellFootballer(footballerId);
            if (ok) persist();
            String msg = ok ? "Successfully sold footballer and refunded budget" : "Player not in squad";
            sendJsonResponse(exchange, 200, String.format(Locale.US,
                    "{\"success\":%b,\"message\":\"%s\",\"budget\":%.0f}", ok, escape(msg), player.getBudget()));
        }
    }

    private class MatchHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            Map<String, String> params = parseParams(exchange);
            int footballerId = Integer.parseInt(params.getOrDefault("footballerId", "0"));
            int goals = Integer.parseInt(params.getOrDefault("goals", "1"));

            boolean ok = adminService.recordMatchResult(footballerId, goals);
            if (ok) persist();
            Footballer f = marketService.getById(footballerId);
            String msg = ok ? String.format(Locale.US, "Goals recorded for %s! Points: %d, Price: $%,.0f",
                    f.getName(), f.getPoints(), f.getPrice()) : "Match recording failed";
            sendJsonResponse(exchange, 200, String.format(Locale.US,
                    "{\"success\":%b,\"message\":\"%s\"}", ok, escape(msg)));
        }
    }

    private class LeaderboardHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            List<Player> top3 = leaderboardService.getTop3Players(players);

            StringBuilder json = new StringBuilder("{\"top3\":[");
            for (int i = 0; i < top3.size(); i++) {
                Player p = top3.get(i);
                json.append(String.format(Locale.US,
                        "{\"rank\":%d,\"name\":\"%s\",\"points\":%d,\"budget\":%.0f}",
                        (i + 1), escape(p.getUsername()), p.calculateTotalPoints(), p.getBudget()));
                if (i < top3.size() - 1) json.append(",");
            }
            json.append("]}");
            sendJsonResponse(exchange, 200, json.toString());
        }
    }

    private class TacticsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            Map<String, String> params = parseParams(exchange);
            int playerId = Integer.parseInt(params.getOrDefault("playerId", "2"));
            String action = params.getOrDefault("action", "get");

            Player player = findPlayer(playerId);
            if (player == null) {
                sendJsonResponse(exchange, 400, "{\"success\":false,\"message\":\"Player not found\"}");
                return;
            }

            boolean ok = true;
            String msg = "Tactics updated";

            if ("setFormation".equalsIgnoreCase(action)) {
                String fmt = params.getOrDefault("formation", Player.DEFAULT_FORMATION);
                if (Player.isValidFormation(fmt)) {
                    player.setFormation(fmt);
                    msg = "Formation set to " + player.getFormation();
                } else {
                    ok = false;
                    msg = "Invalid 11-player formation: " + fmt;
                }
            } else if ("setLineup".equalsIgnoreCase(action)) {
                String rawLineup = params.getOrDefault("lineup", "");
                List<Integer> list = new ArrayList<>();
                if (!rawLineup.trim().isEmpty()) {
                    for (String s : rawLineup.split(",")) {
                        try {
                            list.add(Integer.parseInt(s.trim()));
                        } catch (NumberFormatException ignored) {}
                    }
                }
                player.setPitchLineup(list);
                msg = "Lineup updated with " + list.size() + " starters";
            } else if ("assignSlot".equalsIgnoreCase(action)) {
                int slotIndex = Integer.parseInt(params.getOrDefault("slotIndex", "0"));
                int footballerId = Integer.parseInt(params.getOrDefault("footballerId", "0"));
                ok = player.assignPitchSlot(slotIndex, footballerId);
                msg = ok ? "Player assigned to slot " + (slotIndex + 1) : "Assignment failed";
            } else if ("swapSlots".equalsIgnoreCase(action)) {
                int slot1 = Integer.parseInt(params.getOrDefault("slot1", params.getOrDefault("slotA", "0")));
                int slot2 = Integer.parseInt(params.getOrDefault("slot2", params.getOrDefault("slotB", "1")));
                ok = player.swapPitchSlots(slot1, slot2);
                msg = ok ? "Swapped slot " + (slot1 + 1) + " with slot " + (slot2 + 1) : "Swap failed";
            } else if ("removeFromPitch".equalsIgnoreCase(action)) {
                int footballerId = Integer.parseInt(params.getOrDefault("footballerId", "0"));
                ok = player.removeFromPitch(footballerId);
                msg = ok ? "Player moved to inventory bench" : "Player not on pitch";
            } else if ("moveFreeSlot".equalsIgnoreCase(action)) {
                try {
                    int slotIndex = Integer.parseInt(params.getOrDefault("slotIndex", "-1"));
                    double x = Double.parseDouble(params.getOrDefault("x", "50"));
                    double y = Double.parseDouble(params.getOrDefault("y", "50"));
                    ok = player.setFreeSlotPosition(slotIndex, x, y);
                    msg = ok ? "Moved slot " + (slotIndex + 1) : "Invalid free slot position";
                } catch (NumberFormatException e) {
                    ok = false;
                    msg = "Invalid coordinates";
                }
            } else if ("setFreePositions".equalsIgnoreCase(action)) {
                String rawPositions = params.getOrDefault("positions", "");
                List<double[]> coords = new ArrayList<>();
                for (String pair : rawPositions.split(";")) {
                    String[] xy = pair.split(",");
                    if (xy.length >= 2) {
                        try {
                            coords.add(new double[]{Double.parseDouble(xy[0].trim()), Double.parseDouble(xy[1].trim())});
                        } catch (NumberFormatException ignored) {}
                    }
                }
                player.setAllFreePositions(coords);
                msg = "Custom pitch layout saved";
            } else if ("resetFreePositions".equalsIgnoreCase(action)) {
                player.resetFreePositions();
                msg = "Free pitch positions reset";
            }

            if (ok) persist();

            StringBuilder json = new StringBuilder("{");
            json.append(String.format(Locale.US, "\"success\":%b,\"message\":\"%s\",\"formation\":\"%s\",\"pitchLineup\":[",
                    ok, escape(msg), escape(player.getFormation())));
            List<Integer> starters = player.getPitchLineup();
            for (int i = 0; i < starters.size(); i++) {
                json.append(starters.get(i));
                if (i < starters.size() - 1) json.append(",");
            }
            json.append("],\"freePositions\":");
            appendFreePositionsJson(json, player.getFreePositions());
            json.append("}");
            sendJsonResponse(exchange, 200, json.toString());
        }
    }

    private class WheelHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            Map<String, String> params = parseParams(exchange);
            int playerId = Integer.parseInt(params.getOrDefault("playerId", "2"));
            Player player = findPlayer(playerId);
            if (player == null) {
                sendJsonResponse(exchange, 400, "{\"success\":false,\"message\":\"Player not found\"}");
                return;
            }

            Footballer won = luckyWheel.spin(player, marketService.getAllFootballers());
            if (won == null) {
                sendJsonResponse(exchange, 200, "{\"success\":false,\"message\":\"No unowned footballers available to draft\"}");
                return;
            }

            persist();

            String json = String.format(Locale.US,
                    "{\"success\":true,\"won\":{\"id\":%d,\"name\":\"%s\",\"club\":\"%s\",\"league\":\"%s\",\"pos\":\"%s\",\"price\":%.0f,\"points\":%d,\"goals\":%d},\"budget\":%.0f,\"squadSize\":%d,\"message\":\"Drafted %s for FREE!\"}",
                    won.getId(), escape(won.getName()), escape(won.getClub()), escape(won.getLeague()),
                    escape(won.getPosition()), won.getPrice(), won.getPoints(), won.getGoals(),
                    player.getBudget(), player.getSquad().size(), escape(won.getName()));
            sendJsonResponse(exchange, 200, json);
        }
    }

    // =========================================================================
    // STATIC FILE HANDLER
    // =========================================================================

    private static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }

            File file = new File("web" + path);
            if (!file.exists() || file.isDirectory()) {
                String raw = path.startsWith("/") ? path.substring(1) : path;
                File rootFile = new File(raw);
                if (rootFile.exists() && !rootFile.isDirectory()) {
                    file = rootFile;
                } else {
                    file = new File("web/index.html");
                }
            }

            if (!file.exists()) {
                String notFound = "<h1>404 Not Found</h1><p>Website files not found in web/ directory.</p>";
                exchange.sendResponseHeaders(404, notFound.length());
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(notFound.getBytes(StandardCharsets.UTF_8));
                }
                return;
            }

            String mime = "application/octet-stream";
            String lower = file.getName().toLowerCase();
            if (lower.endsWith(".html")) mime = "text/html; charset=UTF-8";
            else if (lower.endsWith(".css")) mime = "text/css; charset=UTF-8";
            else if (lower.endsWith(".js")) mime = "application/javascript; charset=UTF-8";
            else if (lower.endsWith(".png")) mime = "image/png";
            else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) mime = "image/jpeg";
            else if (lower.endsWith(".svg")) mime = "image/svg+xml";
            else if (lower.endsWith(".webp")) mime = "image/webp";
            else if (lower.endsWith(".ico")) mime = "image/x-icon";
            else if (lower.endsWith(".json")) mime = "application/json; charset=UTF-8";

            exchange.getResponseHeaders().set("Content-Type", mime);
            exchange.sendResponseHeaders(200, file.length());

            try (OutputStream os = exchange.getResponseBody(); FileInputStream fis = new FileInputStream(file)) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = fis.read(buffer)) != -1) {
                    os.write(buffer, 0, count);
                }
            }
        }
    }

    // =========================================================================
    // HELPERS
    // =========================================================================

    private Player findPlayer(int id) {
        for (Player p : players) {
            if (p.getId() == id) return p;
        }
        return null;
    }

    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    private static void sendJsonResponse(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static Map<String, String> parseParams(HttpExchange exchange) throws IOException {
        Map<String, String> params = new HashMap<>();

        // Parse query string
        String query = exchange.getRequestURI().getQuery();
        if (query != null) {
            for (String pair : query.split("&")) {
                String[] kv = pair.split("=");
                if (kv.length >= 2) {
                    params.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8),
                               URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
                }
            }
        }

        // Parse POST body if present
        if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            try (InputStream is = exchange.getRequestBody();
                 BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                StringBuilder body = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) body.append(line);
                String bodyStr = body.toString().trim();
                if (bodyStr.startsWith("{") && bodyStr.endsWith("}")) {
                    String content = bodyStr.substring(1, bodyStr.length() - 1);
                    String[] tokens = content.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                    for (String token : tokens) {
                        String[] kv = token.split(":", 2);
                        if (kv.length == 2) {
                            String k = kv[0].trim().replaceAll("^\"|\"$", "");
                            String v = kv[1].trim().replaceAll("^\"|\"$", "");
                            params.put(k, v);
                        }
                    }
                } else if (!bodyStr.isEmpty() && bodyStr.contains("=")) {
                    for (String pair : bodyStr.split("&")) {
                        String[] kv = pair.split("=");
                        if (kv.length >= 2) {
                            params.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8),
                                       URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
                        }
                    }
                }
            }
        }

        return params;
    }

    private static String escape(String s) {
        if (s == null) return "";
        return s.replace("\"", "\\\"");
    }

    private static void appendFreePositionsJson(StringBuilder json, double[][] coords) {
        json.append("[");
        for (int i = 0; i < coords.length; i++) {
            json.append(String.format(Locale.US, "[%.1f,%.1f]", coords[i][0], coords[i][1]));
            if (i < coords.length - 1) json.append(",");
        }
        json.append("]");
    }

    public static void main(String[] args) {
        try {
            FileService fileService = new FileService();
            FileService.LoadedData data = fileService.loadAll();
            AdminService adminService = new AdminService(data.marketService);
            for (Team t : data.teams) adminService.registerTeam(t);
            for (League l : data.leagues) adminService.registerLeague(l);
            LeaderboardService leaderboardService = new LeaderboardService();

            int port = 8080;
            if (args.length > 0) {
                try {
                    port = Integer.parseInt(args[0]);
                } catch (NumberFormatException ignored) {}
            }

            WebServer webServer = new WebServer(port, data.marketService, adminService, leaderboardService, data.players, data.teams, fileService, data.users);
            webServer.start();
            System.out.println("==================================================================");
            System.out.println("  PITCHCRAFT WEB SERVER LIVE ON http://localhost:" + webServer.getPort());
            System.out.println("==================================================================");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
