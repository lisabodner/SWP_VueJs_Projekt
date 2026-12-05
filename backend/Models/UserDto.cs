namespace Models {
    // Benutzer ohne Passwort - wird an das Frontend zurückgegeben
    public record UserDto(int UserId, string Name, string Email, string School, string Class) {
        public static UserDto FromUser(User user) =>
            new(user.UserId, user.Name, user.Email, user.School, user.Class);
    }

    // Login-Daten aus dem Frontend
    public record LoginRequest(string Email, string Password);
}
