using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Models {
    public class Klasse {
        [Key]
        public string Name { get; set; }
        public List<User> Schueler { get; set; }
        public List<Lesson> Stundenplan { get; set; }

    }
}
