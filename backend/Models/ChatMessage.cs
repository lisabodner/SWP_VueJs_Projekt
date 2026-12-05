namespace Models {
    public class ChatMessage {
        public int Id { get; set; }
        public int ChatId { get; set; }
        public string Author { get; set; } = "";
        public string Text { get; set; } = "";
    }
}
