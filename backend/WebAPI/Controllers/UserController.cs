using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    // Gibt User immer als UserDto zurück, damit der Passwort-Hash nie das Backend verlässt
    [Route("api/users")]
    [ApiController]
    public class UserController(DbManager _dbManager) : ControllerBase {

        [HttpGet]
        public async Task<ActionResult<List<UserDto>>> GetAllUsersAsync() {
            var users = await _dbManager.GetAllUsersAsync();
            return Ok(users.Select(UserDto.FromUser));
        }

        // Suche nach Name, z. B. GET /api/users/search?name=lisa&excludeId=3
        [HttpGet("search")]
        public async Task<ActionResult<List<UserDto>>> SearchUsersAsync([FromQuery] string name, [FromQuery] int excludeId) {
            if (string.IsNullOrWhiteSpace(name)) {
                return Ok(new List<UserDto>());
            }
            var users = await _dbManager.SearchUsersAsync(name.Trim(), excludeId);
            return Ok(users.Select(UserDto.FromUser));
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UserDto>> GetUserById(int id) {
            var user = await _dbManager.GetUserByIdAsync(id);
            if (user == null) {
                return NotFound();
            }
            return Ok(UserDto.FromUser(user));
        }

        // Registrierung
        [HttpPost]
        public async Task<ActionResult<UserDto>> AddUserAsync([FromBody] User user) {
            if (await _dbManager.GetUserByEmailAsync(user.Email) != null) {
                return Conflict("Diese E-Mail ist bereits registriert.");
            }

            if (!await _dbManager.CreateUserAsync(user)) {
                return StatusCode(500, "An error occurred while creating the user.");
            }

            return CreatedAtAction(nameof(GetUserById), new { id = user.UserId }, UserDto.FromUser(user));
        }

        // Login: Passwort wird hier im Backend geprüft
        [HttpPost("login")]
        public async Task<ActionResult<UserDto>> LoginAsync([FromBody] LoginRequest login) {
            var user = await _dbManager.CheckLoginAsync(login.Email.Trim(), login.Password);
            if (user == null) {
                return Unauthorized();
            }
            return Ok(UserDto.FromUser(user));
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteUserAsync(int id) {
            if (!await _dbManager.DeleteUserAsync(id)) {
                return NotFound();
            }
            return NoContent();
        }
    }
}
