using System.Collections.ObjectModel;

namespace Backend.Models;

public class Meeting
{
    public DateTime From { get; set; }
    public DateTime To { get; set; }
    public bool IsAllDay { get; set; }
    public string EventName { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public object? RecurrenceId { get; set; }
    public object? Id { get; set; }
    public string RecurrenceRule { get; set; } = string.Empty;
    public ObservableCollection<DateTime> RecurrenceExceptions { get; set; } = [];
}
