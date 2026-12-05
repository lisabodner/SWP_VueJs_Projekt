namespace Models {
    // Daten für PATCH /api/appointments/{uid}/{id} (nur Start- und Endzeit)
    public class AppUpdateDTO {
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int? UserId { get; set; }
    }
}
