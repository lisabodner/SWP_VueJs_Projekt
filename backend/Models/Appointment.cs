namespace Models {
    public class Appointment {
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string Description { get; set; } = "";
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? LocationName { get; set; }
        public int? UserId { get; set; }

        public override string ToString() {
            return $"Startzeit: {StartTime}, Endzeit: {EndTime}, Beschreibung: {Description}";
        }
    }
}
