namespace Backend.Models;

public class Lesson
{
    public int Id { get; set; }
    public string ClassId { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Subject { get; set; } = string.Empty;
}
