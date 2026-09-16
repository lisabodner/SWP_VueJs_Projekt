namespace Backend.Models;

public enum UserGender
{
    male,
    female,
    other
}

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public DateTime Birthdate { get; set; }
    public string Password { get; set; } = string.Empty;
    public UserGender Gender { get; set; }
    public string EMail { get; set; } = string.Empty;

    public User()
    {
    }

    public User(int id, string username, DateTime birthdate, string password, UserGender gender, string eMail)
    {
        Id = id;
        Username = username;
        Birthdate = birthdate;
        Password = password;
        Gender = gender;
        EMail = eMail;
    }
}
