using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    [Route("api/timetable")]
    [ApiController]
    public class TimeTableController(DbManager _dbManager) : ControllerBase {

        [HttpGet("{classid}")]
        [ProducesResponseType(StatusCodes.Status200OK, Type = typeof(List<Lesson>))]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<List<Lesson>>> GetTimeTableAsync(string classid) {
            if (string.IsNullOrWhiteSpace(classid)) {
                return BadRequest("Class ID is required.");
            }

            try {
                var lessons = await _dbManager.GetAllLessonsPerClass(classid);
                
                if (lessons == null || lessons.Count == 0) {
                    return NotFound($"No timetable found for class '{classid}'.");
                }
                
                return Ok(lessons);
            }
            catch (Exception ex) {
                System.Diagnostics.Debug.WriteLine($"Error retrieving timetable for class {classid}: {ex.Message}");
                return StatusCode(500, "An error occurred while retrieving the timetable.");
            }
        }
    }
}
