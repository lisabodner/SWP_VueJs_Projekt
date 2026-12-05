namespace Models {
    // ===== Antworten an das Frontend =====

    // Freundschaft aus Sicht des anfragenden Users: "User" ist immer die andere Person
    public record FriendshipDto(int Id, UserDto User, bool IsAccepted, bool Incoming, bool IsRead, DateTime CreatedAt);

    public record ChangeRequestDto(
        int Id,
        int AppointmentId,
        string AppointmentTitle,
        DateTime OldStartTime,
        DateTime OldEndTime,
        DateTime NewStartTime,
        DateTime NewEndTime,
        UserDto Requester,
        UserDto Owner,
        string Status,
        bool IsRead, // aus Sicht des Users, der den Posteingang öffnet
        DateTime CreatedAt,
        DateTime? DecidedAt);

    // Posteingang: offene Anfragen an den User und Antworten auf seine eigenen Verschiebe-Anfragen
    public record InboxDto(
        List<FriendshipDto> FriendRequests,
        List<ChangeRequestDto> ChangeRequests,
        List<ChangeRequestDto> Decisions);

    // ===== Anfragen vom Frontend =====

    public record FriendRequestCreate(int AddresseeId);

    public record ChangeRequestCreate(int AppointmentId, DateTime NewStartTime, DateTime NewEndTime);
}
