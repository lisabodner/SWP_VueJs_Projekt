using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Models {
    public class Lehrer {
        [Key]
        public int PersonalNummer { get; set; }
        public string Vorname { get; set; }
        public string Nachname { get; set; }
        public string Email { get; set; }
        public List<Lesson> Stundenplan { get; set; }

    }
}
