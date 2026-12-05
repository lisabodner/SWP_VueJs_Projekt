namespace Models {
    // Anfrage, einen Termin eines Freundes zu verschieben.
    // Erst wenn der Besitzer (Owner) annimmt, wird der Termin wirklich verschoben.
    public class AppointmentChangeRequest {
        public int Id { get; set; }
        public int AppointmentId { get; set; }
        public int RequesterId { get; set; } // möchte verschieben
        public int OwnerId { get; set; } // dem gehört der Termin
        public DateTime NewStartTime { get; set; }
        public DateTime NewEndTime { get; set; }
        public string Status { get; set; } = ChangeRequestStatus.Pending;
        public bool IsRead { get; set; } // hat der Besitzer die Anfrage im Posteingang gesehen?
        public DateTime CreatedAt { get; set; }
        public DateTime? DecidedAt { get; set; } // wann angenommen/abgelehnt wurde
        public bool IsReadByRequester { get; set; } // hat der Anfragende die Antwort gesehen?
    }

    public static class ChangeRequestStatus {
        public const string Pending = "pending";
        public const string Accepted = "accepted";
        public const string Declined = "declined";
    }
}
