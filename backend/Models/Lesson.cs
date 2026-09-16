using System;
using System.Collections.Generic;
using System.Text;

namespace Models {
    public class Lesson {
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string Subject { get; set; }

    }
}
