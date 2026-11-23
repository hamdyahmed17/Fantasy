package service;

import model.Footballer;
import model.Player;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * BONUS REQUIREMENT: Lucky Wheel to pick a footballer and add him to the team.
 * (Random choice among footballers).
 */
public class LuckyWheel {
    private final Random random = new Random();

    public Footballer spin(Player player, List<Footballer> allFootballers) {
        if (allFootballers == null || allFootballers.isEmpty()) {
            System.out.println("No footballers available in market.");
            return null;
        }

        System.out.println("\n🎡 --- SPINNING THE LUCKY WHEEL --- 🎡");
        System.out.println("   The wheel is spinning... ⚽ ⚡ 🌟");

        // Filter for players not already in squad
        List<Footballer> eligible = new ArrayList<>();
        for (Footballer f : allFootballers) {
            if (!player.hasFootballer(f.getId())) {
                eligible.add(f);
            }
        }

        if (eligible.isEmpty()) {
            System.out.println("⭐ Amazing! You already own every single footballer in the catalog!");
            return null;
        }

        // Random pick
        Footballer won = eligible.get(random.nextInt(eligible.size()));
        System.out.println("🎉 CONGRATULATIONS! The wheel stopped on: " + won.getName() + " (" + won.getClub() + ")!");

        if (player.getSquad().size() < Player.MAX_SQUAD_CAPACITY) {
            player.getSquad().add(won);
            System.out.println("✅ " + won.getName() + " has been added to your squad for FREE!");
        } else {
            System.out.printf("⚠️ Your squad is already full! As a consolation, you receive his market value of $%,.0f added to your budget!%n",
                    won.getPrice());
            player.setBudget(player.getBudget() + won.getPrice());
        }
        System.out.println("----------------------------------------\n");
        return won;
    }
}
