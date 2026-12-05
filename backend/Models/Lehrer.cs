using System.ComponentModel.DataAnnotations;

namespace Models {
    public class Lehrer {
        [Key]
        public int PersonalNummer { get; set; }
        public string Vorname { get; set; } = "";
        public string Nachname { get; set; } = "";
        public string Email { get; set; } = "";
        public List<Lesson> Stundenplan { get; set; } = new();
    }
}
