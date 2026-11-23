package model;

/**
 * Represents an Administrator in the system who controls teams,
 * footballers, and match records.
 */
public class Admin extends User {

    public Admin(int id, String username, String password) {
        super(id, username, password, "ADMIN");
    }

    @Override
    public String toString() {
        return String.format("Admin [ID: %d, Username: %s]", id, username);
    }
}
