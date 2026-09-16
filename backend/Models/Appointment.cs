using System;
using System.Collections.Generic;
using System.Text;
using Syncfusion.Maui.Maps;

namespace Models {
    public class Appointment {
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string Description { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? LocationName { get; set; }
        public MapLatLng Centerpoint { get {
                return new MapLatLng(Latitude ?? 0, Longitude ?? 0);
            } 
        }

        public int? UserId { get; set; }

        public bool HasLocation => Latitude.HasValue && Longitude.HasValue;

        public override string ToString() {
            return $" Startzeit: {this.StartTime}, Endzeit: {this.EndTime}, Beschreibung: {this.Description} ";
        }
    }
}
