using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public class Lehrer
{
    [Key]
    public int PersonalNummer { get; set; }
    public string Vorname { get; set; } = string.Empty;
    public string Nachname { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public List<Lesson> Stundenplan { get; set; } = [];
}
