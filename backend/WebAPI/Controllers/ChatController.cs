using Microsoft.AspNetCore.Mvc;
using Models;
using ORM.Services;

namespace WebAPI.Controllers {
    [Route("api/chats")]
    [ApiController]
    public class ChatController(DbManager _dbManager) : ControllerBase {

        // Alle Chats eines Users (ohne Nachrichten), neueste zuerst
        [HttpGet("{uid}")]
        public async Task<ActionResult<List<Chat>>> GetChatsAsync(int uid) {
            return Ok(await _dbManager.GetChatsByUserIdAsync(uid));
        }

        // Ein Chat mit allen Nachrichten
        [HttpGet("{uid}/{id}")]
        public async Task<ActionResult<Chat>> GetChatAsync(int uid, int id) {
            var chat = await _dbManager.GetChatByIdAsync(uid, id);

            if (chat == null) {
                return NotFound();
            }

            return Ok(chat);
        }

        // Neuen Chat (mit den ersten Nachrichten) anlegen
        [HttpPost("{uid}")]
        public async Task<ActionResult<Chat>> CreateChatAsync(int uid, [FromBody] Chat chat) {
            chat.Id = 0;
            chat.UserId = uid;

            if (!await _dbManager.CreateChatAsync(chat)) {
                return StatusCode(500, "An error occurred while creating the chat.");
            }

            return Ok(chat);
        }

        // Neue Nachrichten an einen bestehenden Chat anhängen
        [HttpPost("{uid}/{id}/messages")]
        public async Task<ActionResult<List<ChatMessage>>> AddMessagesAsync(int uid, int id, [FromBody] List<ChatMessage> messages) {
            if (!await _dbManager.AddChatMessagesAsync(uid, id, messages)) {
                return NotFound();
            }

            return Ok(messages);
        }
    }
}
