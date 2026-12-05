using System.ComponentModel.DataAnnotations;

namespace Models {
    public class Klasse {
        [Key]
        public string Name { get; set; } = "";
        public List<User> Schueler { get; set; } = new();
        public List<Lesson> Stundenplan { get; set; } = new();
    }
}
