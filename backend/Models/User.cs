namespace Models {
    public class User {
        public int UserId { get; set; }
        public string Name { get; set; } = "";
        public string Email { get; set; } = "";
        public string Password { get; set; } = "";
        public string School { get; set; } = "";
        public string Class { get; set; } = "";
        public List<Appointment> Appointments { get; set; } = new();
    }
}
