namespace Models {
    public class Chat {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Title { get; set; } = "";
        public DateTime UpdatedAt { get; set; }
        public List<ChatMessage> Messages { get; set; } = new List<ChatMessage>();
    }
}
