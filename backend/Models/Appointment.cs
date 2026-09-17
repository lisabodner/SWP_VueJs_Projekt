namespace Backend.Models;

public class Appointment
{
    public int Id { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Description { get; set; } = string.Empty;
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string? LocationName { get; set; }
    public int? UserId { get; set; }

    public bool HasLocation => Latitude.HasValue && Longitude.HasValue;

    public override string ToString()
    {
        return $" Startzeit: {StartTime}, Endzeit: {EndTime}, Beschreibung: {Description} ";
    }
}
