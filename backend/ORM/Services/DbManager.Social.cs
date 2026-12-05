using Microsoft.EntityFrameworkCore;
using Models;

namespace ORM.Services {
    // Freunde, Verschiebe-Anfragen und Posteingang
    public partial class DbManager {

        // so lange bleiben Antworten auf eigene Verschiebe-Anfragen im Posteingang
        private static readonly TimeSpan DecisionVisibleFor = TimeSpan.FromDays(14);

        // ===== User-Suche =====

        // Sucht User, deren Name den Suchtext enthält (ohne den suchenden User selbst)
        public async Task<List<User>> SearchUsersAsync(string name, int excludeUserId) {
            return await Users
                .AsNoTracking()
                .Where(u => u.UserId != excludeUserId && u.Name.Contains(name))
                .OrderBy(u => u.Name)
                .Take(20)
                .ToListAsync();
        }

        // ===== Freundschaften =====

        // Alle Freundschaften und offenen Anfragen eines Users (gesendet und empfangen)
        public async Task<List<FriendshipDto>> GetFriendshipsAsync(int uid) {
            var friendships = await Friendships
                .AsNoTracking()
                .Where(f => f.RequesterId == uid || f.AddresseeId == uid)
                .OrderByDescending(f => f.CreatedAt)
                .ToListAsync();
            return await ToFriendshipDtosAsync(uid, friendships);
        }

        public async Task<bool> AreFriendsAsync(int userA, int userB) {
            return await Friendships.AnyAsync(f => f.IsAccepted &&
                ((f.RequesterId == userA && f.AddresseeId == userB) ||
                 (f.RequesterId == userB && f.AddresseeId == userA)));
        }

        // Gibt eine Fehlermeldung zurück, oder null wenn die Anfrage gesendet wurde
        public async Task<string?> SendFriendRequestAsync(int uid, int addresseeId) {
            if (uid == addresseeId) {
                return "Du kannst dir nicht selbst eine Anfrage schicken.";
            }
            if (await GetUserByIdAsync(addresseeId) == null) {
                return "Diesen User gibt es nicht.";
            }

            var existing = await Friendships.FirstOrDefaultAsync(f =>
                (f.RequesterId == uid && f.AddresseeId == addresseeId) ||
                (f.RequesterId == addresseeId && f.AddresseeId == uid));

            if (existing != null) {
                // Der andere hat schon eine Anfrage geschickt -> einfach annehmen
                if (!existing.IsAccepted && existing.AddresseeId == uid) {
                    existing.IsAccepted = true;
                    await SaveToDbAsync();
                    return null;
                }
                return existing.IsAccepted ? "Ihr seid schon befreundet." : "Die Anfrage wurde schon gesendet.";
            }

            await Friendships.AddAsync(new Friendship {
                RequesterId = uid,
                AddresseeId = addresseeId,
                CreatedAt = DateTime.Now,
            });
            return await SaveToDbAsync() ? null : "Die Anfrage konnte nicht gespeichert werden.";
        }

        // Nur der Empfänger kann eine Anfrage annehmen
        public async Task<bool> AcceptFriendRequestAsync(int uid, int friendshipId) {
            var request = await Friendships.FirstOrDefaultAsync(f =>
                f.Id == friendshipId && f.AddresseeId == uid && !f.IsAccepted);
            if (request == null) {
                return false;
            }
            request.IsAccepted = true;
            request.IsRead = true;
            return await SaveToDbAsync();
        }

        // Anfrage ablehnen, zurückziehen oder Freundschaft beenden
        public async Task<bool> DeleteFriendshipAsync(int uid, int friendshipId) {
            var friendship = await Friendships.FirstOrDefaultAsync(f =>
                f.Id == friendshipId && (f.RequesterId == uid || f.AddresseeId == uid));
            if (friendship == null) {
                return false;
            }
            Friendships.Remove(friendship);
            return await SaveToDbAsync();
        }

        // ===== Verschiebe-Anfragen =====

        // Gibt eine Fehlermeldung zurück, oder null wenn die Anfrage gesendet wurde
        public async Task<string?> CreateChangeRequestAsync(int uid, ChangeRequestCreate data) {
            var appointment = await Appointments.AsNoTracking().FirstOrDefaultAsync(a => a.Id == data.AppointmentId);
            if (appointment?.UserId == null) {
                return "Diesen Termin gibt es nicht.";
            }
            int ownerId = appointment.UserId.Value;
            if (ownerId == uid) {
                return "Eigene Termine kannst du direkt verschieben.";
            }
            if (!await AreFriendsAsync(uid, ownerId)) {
                return "Du kannst nur Termine von Freunden verschieben.";
            }
            if (data.NewEndTime <= data.NewStartTime) {
                return "Das Ende muss nach dem Start liegen.";
            }

            // gibt es schon eine offene Anfrage für diesen Termin, wird sie aktualisiert
            var request = await AppointmentChangeRequests.FirstOrDefaultAsync(r =>
                r.AppointmentId == data.AppointmentId && r.RequesterId == uid && r.Status == ChangeRequestStatus.Pending);
            if (request == null) {
                request = new AppointmentChangeRequest { AppointmentId = data.AppointmentId, RequesterId = uid, OwnerId = ownerId };
                await AppointmentChangeRequests.AddAsync(request);
            }
            request.NewStartTime = data.NewStartTime;
            request.NewEndTime = data.NewEndTime;
            request.IsRead = false;
            request.CreatedAt = DateTime.Now;

            return await SaveToDbAsync() ? null : "Die Anfrage konnte nicht gespeichert werden.";
        }

        // offene Anfragen, die der User selbst gestellt hat
        public async Task<List<ChangeRequestDto>> GetOutgoingChangeRequestsAsync(int uid) {
            var requests = await AppointmentChangeRequests
                .AsNoTracking()
                .Where(r => r.RequesterId == uid && r.Status == ChangeRequestStatus.Pending)
                .ToListAsync();
            return await ToChangeRequestDtosAsync(requests);
        }

        // Annehmen verschiebt den Termin, Ablehnen nicht. Nur der Besitzer darf entscheiden.
        public async Task<bool> DecideChangeRequestAsync(int uid, int requestId, bool accept) {
            var request = await AppointmentChangeRequests.FirstOrDefaultAsync(r =>
                r.Id == requestId && r.OwnerId == uid && r.Status == ChangeRequestStatus.Pending);
            if (request == null) {
                return false;
            }

            if (accept) {
                var appointment = await Appointments.FirstOrDefaultAsync(a => a.Id == request.AppointmentId && a.UserId == uid);
                if (appointment == null) {
                    return false;
                }
                appointment.StartTime = request.NewStartTime;
                appointment.EndTime = request.NewEndTime;
            }

            request.Status = accept ? ChangeRequestStatus.Accepted : ChangeRequestStatus.Declined;
            request.IsRead = true;
            request.DecidedAt = DateTime.Now;
            request.IsReadByRequester = false; // der Anfragende bekommt die Antwort in seinen Posteingang
            return await SaveToDbAsync();
        }

        // ===== Posteingang =====

        // offene Anfragen an den User und Antworten auf seine eigenen Verschiebe-Anfragen
        public async Task<InboxDto> GetInboxAsync(int uid) {
            var friendRequests = await Friendships
                .AsNoTracking()
                .Where(f => f.AddresseeId == uid && !f.IsAccepted)
                .OrderByDescending(f => f.CreatedAt)
                .ToListAsync();

            var changeRequests = await AppointmentChangeRequests
                .AsNoTracking()
                .Where(r => r.OwnerId == uid && r.Status == ChangeRequestStatus.Pending)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            var decidedSince = DateTime.Now - DecisionVisibleFor;
            var decisions = await AppointmentChangeRequests
                .AsNoTracking()
                .Where(r => r.RequesterId == uid && r.Status != ChangeRequestStatus.Pending && r.DecidedAt >= decidedSince)
                .OrderByDescending(r => r.DecidedAt)
                .ToListAsync();

            return new InboxDto(
                await ToFriendshipDtosAsync(uid, friendRequests),
                await ToChangeRequestDtosAsync(changeRequests),
                await ToChangeRequestDtosAsync(decisions, forRequester: true));
        }

        // markiert alle Einträge im Posteingang des Users als gelesen
        public async Task MarkInboxAsReadAsync(int uid) {
            await Friendships
                .Where(f => f.AddresseeId == uid && !f.IsRead)
                .ExecuteUpdateAsync(s => s.SetProperty(f => f.IsRead, true));
            await AppointmentChangeRequests
                .Where(r => r.OwnerId == uid && !r.IsRead)
                .ExecuteUpdateAsync(s => s.SetProperty(r => r.IsRead, true));
            await AppointmentChangeRequests
                .Where(r => r.RequesterId == uid && r.Status != ChangeRequestStatus.Pending && !r.IsReadByRequester)
                .ExecuteUpdateAsync(s => s.SetProperty(r => r.IsReadByRequester, true));
        }

        // ===== Umwandlung in DTOs =====

        private async Task<List<FriendshipDto>> ToFriendshipDtosAsync(int uid, List<Friendship> friendships) {
            var otherIds = friendships.Select(f => f.RequesterId == uid ? f.AddresseeId : f.RequesterId).ToList();
            var users = await LoadUsersAsync(otherIds);

            return friendships
                .Where(f => users.ContainsKey(f.RequesterId == uid ? f.AddresseeId : f.RequesterId))
                .Select(f => new FriendshipDto(
                    f.Id,
                    users[f.RequesterId == uid ? f.AddresseeId : f.RequesterId],
                    f.IsAccepted,
                    Incoming: f.AddresseeId == uid,
                    f.IsRead,
                    f.CreatedAt))
                .ToList();
        }

        // forRequester: IsRead aus Sicht des Anfragenden (für Antworten) statt aus Sicht des Besitzers
        private async Task<List<ChangeRequestDto>> ToChangeRequestDtosAsync(
            List<AppointmentChangeRequest> requests, bool forRequester = false) {
            var appointmentIds = requests.Select(r => r.AppointmentId).ToList();
            var appointments = await Appointments
                .AsNoTracking()
                .Where(a => appointmentIds.Contains(a.Id))
                .ToDictionaryAsync(a => a.Id);
            var users = await LoadUsersAsync(requests.SelectMany(r => new[] { r.RequesterId, r.OwnerId }).ToList());

            return requests
                .Where(r => appointments.ContainsKey(r.AppointmentId) &&
                            users.ContainsKey(r.RequesterId) && users.ContainsKey(r.OwnerId))
                .Select(r => new ChangeRequestDto(
                    r.Id,
                    r.AppointmentId,
                    appointments[r.AppointmentId].Description,
                    appointments[r.AppointmentId].StartTime,
                    appointments[r.AppointmentId].EndTime,
                    r.NewStartTime,
                    r.NewEndTime,
                    users[r.RequesterId],
                    users[r.OwnerId],
                    r.Status,
                    forRequester ? r.IsReadByRequester : r.IsRead,
                    r.CreatedAt,
                    r.DecidedAt))
                .ToList();
        }

        // lädt mehrere User auf einmal: User-ID -> UserDto
        private async Task<Dictionary<int, UserDto>> LoadUsersAsync(List<int> userIds) {
            return await Users
                .AsNoTracking()
                .Where(u => userIds.Contains(u.UserId))
                .ToDictionaryAsync(u => u.UserId, u => UserDto.FromUser(u));
        }
    }
}
