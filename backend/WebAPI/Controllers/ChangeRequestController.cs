using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    // Anfragen, einen Termin eines Freundes zu verschieben
    [Route("api/change-requests")]
    [ApiController]
    public class ChangeRequestController(DbManager _dbManager) : ControllerBase {

        [HttpPost("{uid}")]
        public async Task<ActionResult> CreateAsync(int uid, [FromBody] ChangeRequestCreate request) {
            var error = await _dbManager.CreateChangeRequestAsync(uid, request);
            if (error != null) {
                return BadRequest(error);
            }
            return NoContent();
        }

        // offene Anfragen, die der User gestellt hat (werden im Kalender als Vorschau angezeigt)
        [HttpGet("{uid}/outgoing")]
        public async Task<ActionResult<List<ChangeRequestDto>>> GetOutgoingAsync(int uid) {
            return Ok(await _dbManager.GetOutgoingChangeRequestsAsync(uid));
        }

        [HttpPost("{uid}/{id}/accept")]
        public async Task<ActionResult> AcceptAsync(int uid, int id) {
            return await _dbManager.DecideChangeRequestAsync(uid, id, accept: true) ? NoContent() : NotFound();
        }

        [HttpPost("{uid}/{id}/decline")]
        public async Task<ActionResult> DeclineAsync(int uid, int id) {
            return await _dbManager.DecideChangeRequestAsync(uid, id, accept: false) ? NoContent() : NotFound();
        }
    }
}
