using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    // Posteingang: offene Freundschafts- und Verschiebe-Anfragen an den User
    [Route("api/inbox")]
    [ApiController]
    public class InboxController(DbManager _dbManager) : ControllerBase {

        [HttpGet("{uid}")]
        public async Task<ActionResult<InboxDto>> GetInboxAsync(int uid) {
            return Ok(await _dbManager.GetInboxAsync(uid));
        }

        // alle Anfragen als gelesen markieren
        [HttpPost("{uid}/read")]
        public async Task<ActionResult> MarkAsReadAsync(int uid) {
            await _dbManager.MarkInboxAsReadAsync(uid);
            return NoContent();
        }
    }
}
