using System;
using System.Collections.Generic;
using System.Text;

namespace Models {
    public class AppUpdateDTO { 
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int? UserId { get; set; }

    }
}
