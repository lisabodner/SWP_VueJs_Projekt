using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Models;

namespace ORM.Services {
    // Freunde, Verschiebe-Anfragen und Posteingang stehen in DbManager.Social.cs
    public partial class DbManager : DbContext {

        private static readonly PasswordHasher<User> Hasher = new();

        public DbSet<User> Users { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<Lesson> Lessons { get; set; }
        public DbSet<Klasse> Classes { get; set; }
        public DbSet<Lehrer> Teachers { get; set; }
        public DbSet<Chat> Chats { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<Friendship> Friendships { get; set; }
        public DbSet<AppointmentChangeRequest> AppointmentChangeRequests { get; set; }

        // ===== User =====

        public async Task<List<User>> GetAllUsersAsync() {
            return await Users.AsNoTracking().OrderBy(u => u.Name).ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(int id) {
            return await Users.FindAsync(id);
        }

        public async Task<User?> GetUserByEmailAsync(string email) {
            return await Users.FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task<bool> CreateUserAsync(User user) {
            user.Password = Hasher.HashPassword(user, user.Password);
            await Users.AddAsync(user);
            return await SaveToDbAsync();
        }

        // Gibt den User zurück, wenn E-Mail und Passwort stimmen, sonst null.
        // (Ältere Datensätze haben teilweise doppelte E-Mails, deshalb werden alle Treffer geprüft.)
        public async Task<User?> CheckLoginAsync(string email, string password) {
            var users = await Users.Where(u => u.Email == email).ToListAsync();

            foreach (var user in users) {
                if (IsHashedPassword(user.Password)) {
                    if (Hasher.VerifyHashedPassword(user, user.Password, password) != PasswordVerificationResult.Failed) {
                        return user;
                    }
                }
                else if (user.Password == password) {
                    // alter Datensatz mit Klartext-Passwort -> jetzt gehasht speichern
                    user.Password = Hasher.HashPassword(user, password);
                    await SaveToDbAsync();
                    return user;
                }
            }
            return null;
        }

        // Hashes vom PasswordHasher (Identity V3) beginnen in Base64 immer mit "AQAAAA"
        private static bool IsHashedPassword(string password) => password.StartsWith("AQAAAA");

        // Löscht den User inklusive seiner Termine, Chats, Freundschaften und Anfragen
        public async Task<bool> DeleteUserAsync(int id) {
            var user = await Users.FindAsync(id);
            if (user == null) {
                return false;
            }

            Appointments.RemoveRange(Appointments.Where(a => a.UserId == id));
            Chats.RemoveRange(Chats.Where(c => c.UserId == id));
            Friendships.RemoveRange(Friendships.Where(f => f.RequesterId == id || f.AddresseeId == id));
            AppointmentChangeRequests.RemoveRange(
                AppointmentChangeRequests.Where(r => r.RequesterId == id || r.OwnerId == id));
            Users.Remove(user);
            return await SaveToDbAsync();
        }

        // ===== Stundenplan =====

        public async Task<List<Lesson>> GetAllLessonsPerClass(string classid) {
            var klasse = await Classes
                .Include(c => c.Stundenplan)
                .FirstOrDefaultAsync(c => c.Name == classid);

            return klasse?.Stundenplan ?? new List<Lesson>();
        }

        // ===== Termine =====

        public async Task<List<Appointment>> GetAppointmentsByUserIdAsync(int uid) {
            return await Appointments
                .AsNoTracking()
                .Where(a => a.UserId == uid)
                .OrderBy(a => a.StartTime)
                .ToListAsync();
        }

        // AsNoTracking, damit das Objekt danach mit Update() gespeichert werden kann
        public async Task<Appointment?> GetAppointmentByIdAsync(int uid, int id) {
            return await Appointments
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == uid);
        }

        public async Task<bool> CreateAppointmentAsync(Appointment appointment) {
            await Appointments.AddAsync(appointment);
            return await SaveToDbAsync();
        }

        public async Task<bool> UpdateAppointmentAsync(Appointment appointment) {
            Appointments.Update(appointment);
            return await SaveToDbAsync();
        }

        public async Task<bool> DeleteAppointmentAsync(int id) {
            var appointment = await Appointments.FindAsync(id);
            if (appointment == null) {
                return false;
            }
            Appointments.Remove(appointment);
            AppointmentChangeRequests.RemoveRange(AppointmentChangeRequests.Where(r => r.AppointmentId == id));
            return await SaveToDbAsync();
        }

        // ===== Chats =====

        // Alle Chats eines Users (ohne Nachrichten), neueste zuerst
        public async Task<List<Chat>> GetChatsByUserIdAsync(int uid) {
            return await Chats
                .AsNoTracking()
                .Where(c => c.UserId == uid)
                .OrderByDescending(c => c.UpdatedAt)
                .ToListAsync();
        }

        public async Task<Chat?> GetChatByIdAsync(int uid, int id) {
            return await Chats
                .AsNoTracking()
                .Include(c => c.Messages.OrderBy(m => m.Id))
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == uid);
        }

        public async Task<bool> CreateChatAsync(Chat chat) {
            chat.UpdatedAt = DateTime.Now;
            await Chats.AddAsync(chat);
            return await SaveToDbAsync();
        }

        public async Task<bool> AddChatMessagesAsync(int uid, int id, List<ChatMessage> messages) {
            var chat = await Chats.FirstOrDefaultAsync(c => c.Id == id && c.UserId == uid);
            if (chat == null) {
                return false;
            }
            foreach (var message in messages) {
                message.Id = 0;
                message.ChatId = id;
                await ChatMessages.AddAsync(message);
            }
            chat.UpdatedAt = DateTime.Now;
            return await SaveToDbAsync();
        }

        // ===== Hilfsmethoden =====

        public async Task<bool> SaveToDbAsync() {
            try {
                return await SaveChangesAsync() > 0;
            }
            catch (Exception e) {
                Console.WriteLine($"Fehler beim Speichern in der Datenbank: {e.Message}");
                return false;
            }
        }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder) {
            string connectionString = "Server=localhost;database=maui_projekt;user=root;password=Lodner1504";
            optionsBuilder.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString));
        }
    }
}
