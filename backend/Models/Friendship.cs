namespace Models {
    // Freundschaft zwischen zwei Usern. Solange IsAccepted false ist, ist es eine offene Anfrage.
    public class Friendship {
        public int Id { get; set; }
        public int RequesterId { get; set; } // hat die Anfrage geschickt
        public int AddresseeId { get; set; } // hat die Anfrage bekommen
        public bool IsAccepted { get; set; }
        public bool IsRead { get; set; } // hat der Empfänger die Anfrage im Posteingang gesehen?
        public DateTime CreatedAt { get; set; }
    }
}
