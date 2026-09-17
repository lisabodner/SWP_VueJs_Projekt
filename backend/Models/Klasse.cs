using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public class Klasse
{
    [Key]
    public string Name { get; set; } = string.Empty;
    public List<User> Schueler { get; set; } = [];
    public List<Lesson> Stundenplan { get; set; } = [];
}
