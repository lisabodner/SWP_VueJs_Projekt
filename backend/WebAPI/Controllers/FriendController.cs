using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    [Route("api/friends")]
    [ApiController]
    public class FriendController(DbManager _dbManager) : ControllerBase {

        // alle Freundschaften und offenen Anfragen des Users
        [HttpGet("{uid}")]
        public async Task<ActionResult<List<FriendshipDto>>> GetFriendshipsAsync(int uid) {
            return Ok(await _dbManager.GetFriendshipsAsync(uid));
        }

        // Freundschaftsanfrage senden
        [HttpPost("{uid}")]
        public async Task<ActionResult> SendRequestAsync(int uid, [FromBody] FriendRequestCreate request) {
            var error = await _dbManager.SendFriendRequestAsync(uid, request.AddresseeId);
            if (error != null) {
                return BadRequest(error);
            }
            return NoContent();
        }

        [HttpPost("{uid}/{friendshipId}/accept")]
        public async Task<ActionResult> AcceptRequestAsync(int uid, int friendshipId) {
            if (!await _dbManager.AcceptFriendRequestAsync(uid, friendshipId)) {
                return NotFound();
            }
            return NoContent();
        }

        // Anfrage ablehnen/zurückziehen oder Freundschaft beenden
        [HttpDelete("{uid}/{friendshipId}")]
        public async Task<ActionResult> DeleteAsync(int uid, int friendshipId) {
            if (!await _dbManager.DeleteFriendshipAsync(uid, friendshipId)) {
                return NotFound();
            }
            return NoContent();
        }
    }
}
