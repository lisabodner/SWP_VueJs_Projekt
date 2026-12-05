using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    // Alle Routen enthalten die User-ID (uid). Die Datenbankabfragen filtern danach,
    // dadurch kann ein User nur seine eigenen Termine lesen und ändern.
    [Route("api/appointments")]
    [ApiController]
    public class AppointmentController(DbManager _dbManager) : ControllerBase {

        [HttpGet("{uid}")]
        public async Task<ActionResult<List<Appointment>>> GetAppointmentsAsync(int uid) {
            return Ok(await _dbManager.GetAppointmentsByUserIdAsync(uid));
        }

        [HttpGet("{uid}/{id}")]
        public async Task<ActionResult<Appointment>> GetAppointmentById(int uid, int id) {
            var appointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            if (appointment == null) {
                return NotFound();
            }
            return Ok(appointment);
        }

        [HttpPost("{uid}")]
        public async Task<ActionResult<Appointment>> CreateAppointmentAsync(int uid, [FromBody] Appointment appointment) {
            if (await _dbManager.GetUserByIdAsync(uid) == null) {
                return NotFound($"User with ID {uid} not found.");
            }

            appointment.Id = 0; // neue ID vergibt die Datenbank
            appointment.UserId = uid;
            if (!await _dbManager.CreateAppointmentAsync(appointment)) {
                return StatusCode(500, "An error occurred while creating the appointment.");
            }

            return CreatedAtAction(nameof(GetAppointmentById), new { uid, id = appointment.Id }, appointment);
        }

        [HttpPut("{uid}/{id}")]
        public async Task<ActionResult> UpdateAppointmentAsync(int uid, int id, [FromBody] Appointment appointment) {
            if (id != appointment.Id) {
                return BadRequest("ID mismatch.");
            }
            if (await _dbManager.GetAppointmentByIdAsync(uid, id) == null) {
                return NotFound();
            }

            appointment.UserId = uid;
            if (!await _dbManager.UpdateAppointmentAsync(appointment)) {
                return StatusCode(500, "An error occurred while updating the appointment.");
            }

            return NoContent();
        }

        // Ändert nur Start- und Endzeit
        [HttpPatch("{uid}/{id}")]
        public async Task<ActionResult> PatchAppointmentAsync(int uid, int id, [FromBody] AppUpdateDTO changes) {
            var appointment = await _dbManager.GetAppointmentByIdAsync(uid, id);
            if (appointment == null) {
                return NotFound();
            }

            if (changes.StartTime != default) {
                appointment.StartTime = changes.StartTime;
            }
            if (changes.EndTime != default) {
                appointment.EndTime = changes.EndTime;
            }

            if (!await _dbManager.UpdateAppointmentAsync(appointment)) {
                return StatusCode(500, "An error occurred while updating the appointment.");
            }

            return NoContent();
        }

        [HttpDelete("{uid}/{id}")]
        public async Task<ActionResult> DeleteAppointmentAsync(int uid, int id) {
            if (await _dbManager.GetAppointmentByIdAsync(uid, id) == null) {
                return NotFound();
            }
            if (!await _dbManager.DeleteAppointmentAsync(id)) {
                return StatusCode(500, "An error occurred while deleting the appointment.");
            }
            return NoContent();
        }
    }
}
