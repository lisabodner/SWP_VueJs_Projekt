using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    [Route("api/appointments")]
    [ApiController]
    public class AppointmentController(DbManager _dbManager) : ControllerBase {

        [HttpGet("{uid}")]
        public async Task<ActionResult<List<Appointment>>> GetAppointmentsAsync(int uid) {
            var appointments = await _dbManager.GetAllAppointmentsById(uid);
            
            if (appointments == null || appointments.Count == 0) {
                return NotFound();
            }
            
            return Ok(appointments);
        }


        [HttpPost("{uid}")]
        public async Task<ActionResult<Appointment>> CreateAppointmentAsync(int uid, [FromBody] Appointment appointment) {
            if (appointment == null) {
                return BadRequest("Appointment data is required.");
            }

            var user = await _dbManager.GetUserByIdAsync(uid);
            if (user == null) {
                return NotFound($"User with ID {uid} not found.");
            }

            appointment.UserId = uid;
            var created = await _dbManager.CreateAppointmentAsync(appointment);
            
            if (!created) {
                return StatusCode(500, "An error occurred while creating the appointment.");
            }

            return CreatedAtAction(nameof(GetAppointmentById), new { uid = uid, id = appointment.Id }, appointment);
        }


        [HttpGet("{uid}/{id}")]
        public async Task<ActionResult<Appointment>> GetAppointmentById(int uid, int id) {
            var appointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            
            if (appointment == null) {
                return NotFound();
            }
            
            return Ok(appointment);
        }


        [HttpPut("{uid}/{id}")]
        public async Task<ActionResult> UpdateAppointmentAsync(int uid, int id, [FromBody] Appointment appointment) {
            if (appointment == null) {
                return BadRequest("Appointment data is required.");
            }

            if (id != appointment.Id) {
                return BadRequest("ID mismatch.");
            }

            var existingAppointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            if (existingAppointment == null) {
                return NotFound();
            }

            if (existingAppointment.UserId != uid) {
                return Forbid();
            }

            appointment.UserId = uid;
            var updated = await _dbManager.UpdateAppointmentAsync(appointment);
            
            if (!updated) {
                return StatusCode(500, "An error occurred while updating the appointment.");
            }

            return NoContent();
        }


        [HttpPatch("{uid}/{id}")]
        public async Task<ActionResult> PatchAppointmentAsync(int uid, int id, [FromBody] AppUpdateDTO partialAppointment) {
            var existingAppointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            
            if (existingAppointment == null) {
                return NotFound();
            }

            if (existingAppointment.UserId != uid) {
                return Forbid();
            }

            if (partialAppointment.StartTime != default) {
                existingAppointment.StartTime = partialAppointment.StartTime;
            }
            if (partialAppointment.EndTime != default) {
                existingAppointment.EndTime = partialAppointment.EndTime;
            }
            /*
            if (!string.IsNullOrEmpty(partialAppointment.Description)) {
                existingAppointment.Description = partialAppointment.Description;
            }
            if (partialAppointment.Latitude.HasValue) {
                existingAppointment.Latitude = partialAppointment.Latitude;
            }
            if (partialAppointment.Longitude.HasValue) {
                existingAppointment.Longitude = partialAppointment.Longitude;
            }
            if (!string.IsNullOrEmpty(partialAppointment.LocationName)) {
                existingAppointment.LocationName = partialAppointment.LocationName;
            }
            */

            var updated = await _dbManager.UpdateAppointmentAsync(existingAppointment);
            
            if (!updated) {
                return StatusCode(500, "An error occurred while updating the appointment.");
            }

            return NoContent();
        }


        [HttpDelete("{uid}/{id}")]
        public async Task<ActionResult> DeleteAppointmentAsync(int uid, int id) {
            var appointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            
            if (appointment == null) {
                return NotFound();
            }

            if (appointment.UserId != uid) {
                return Forbid();
            }

            var deleted = await _dbManager.DeleteAppointmentAsync(id);
            
            if (!deleted) {
                return StatusCode(500, "An error occurred while deleting the appointment.");
            }

            return NoContent();
        }
    }
}
