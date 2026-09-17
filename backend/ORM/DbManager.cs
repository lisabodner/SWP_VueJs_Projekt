using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;

namespace Backend.ORM;

public class DbManager : DbContext
{
    private const string ConnectionString = "server=localhost;port=3306;database=db_vue_basics;user=root;password=FabiKli10";

    public DbSet<User> Users => Set<User>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<Lesson> Lessons => Set<Lesson>();

    public Task<User?> GetUserByIdAsync(int id)
    {
        return Users.FirstOrDefaultAsync(user => user.Id == id);
    }

    public Task<List<User>> GetAllUsersAsync()
    {
        return Users.ToListAsync();
    }

    public Task<User?> GetUserByEmailAsync(string email)
    {
        return Users.FirstOrDefaultAsync(user => user.EMail == email);
    }

    public async Task<bool> CreateUserAsync(User user)
    {
        Users.Add(user);
        return await SaveChangesAsync() > 0;
    }

    public Task<List<Appointment>> GetAllAppointmentsById(int userId)
    {
        return Appointments.Where(appointment => appointment.UserId == userId).ToListAsync();
    }

    public Task<Appointment?> GetAppointmentByIdAsync(int userId, int appointmentId)
    {
        return Appointments.FirstOrDefaultAsync(appointment =>
            appointment.Id == appointmentId && appointment.UserId == userId);
    }

    public async Task<bool> CreateAppointmentAsync(Appointment appointment)
    {
        Appointments.Add(appointment);
        return await SaveChangesAsync() > 0;
    }

    public async Task<bool> UpdateAppointmentAsync(Appointment appointment)
    {
        Appointments.Update(appointment);
        return await SaveChangesAsync() > 0;
    }

    public async Task<bool> DeleteAppointmentAsync(int appointmentId)
    {
        var appointment = await Appointments.FindAsync(appointmentId);
        if (appointment is null)
        {
            return false;
        }

        Appointments.Remove(appointment);
        return await SaveChangesAsync() > 0;
    }

    public Task<List<Lesson>> GetAllLessonsPerClass(string classId)
    {
        return Lessons.Where(lesson => lesson.ClassId == classId).ToListAsync();
    }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (!optionsBuilder.IsConfigured)
        {
            optionsBuilder.UseMySql(ConnectionString, new MySqlServerVersion(new Version(8, 0, 36)));
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Id).ValueGeneratedOnAdd();
            entity.Property(user => user.Username).IsRequired().HasMaxLength(100);
            entity.Property(user => user.Birthdate).IsRequired();
            entity.Property(user => user.Password).IsRequired().HasMaxLength(200);
            entity.Property(user => user.Gender).IsRequired();
            entity.Property(user => user.EMail).IsRequired().HasMaxLength(255);
        });

        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.HasKey(appointment => appointment.Id);
            entity.Property(appointment => appointment.Description).IsRequired();
            entity.Property(appointment => appointment.LocationName).HasMaxLength(255);
        });

        modelBuilder.Entity<Lesson>(entity =>
        {
            entity.HasKey(lesson => lesson.Id);
            entity.Property(lesson => lesson.ClassId).IsRequired().HasMaxLength(100);
            entity.Property(lesson => lesson.Subject).IsRequired().HasMaxLength(255);
        });
    }
}
