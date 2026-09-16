using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    [Route("api/users")]
    [ApiController]
    public class UserController(DbManager _dbManager) : ControllerBase {

        [HttpGet("{id}")]
        public async Task<ActionResult<User>> GetUserById(int id) {
            var user = await _dbManager.GetUserByIdAsync(id);
            
            if (user == null) {
                return NotFound();
            }
            
            return Ok(user);
        }

        [HttpGet]
        public async Task<ActionResult<User>> GetAllUsers() {
            var users = await _dbManager.GetAllUsersAsync();

            if (users.Count == 0) {
                return NotFound();
            }

            return Ok(users);
        }

        [HttpGet("email/{email}")]
        public async Task<ActionResult<User>> GetUserByEmailAsync(string email) {
            var user = await _dbManager.GetUserByEmailAsync(email);
            
            if (user == null) {
                return NotFound();
            }
            
            return Ok(user);
        }

        [HttpPost]
        public async Task<ActionResult<User>> AddUserAsync([FromBody] User user) {
            if (user == null) {
                return BadRequest("User data is required.");
            }

            var created = await _dbManager.CreateUserAsync(user);
            
            if (!created) {
                return StatusCode(500, "An error occurred while creating the user.");
            }
            
            return CreatedAtAction(
                nameof(GetUserById),
                new { id = user.UserId },
                user
            );
        }
    }
}
