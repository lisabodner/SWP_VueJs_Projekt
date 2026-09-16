using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Infrastructure;

namespace Backend.ORM;

public class DbManager : DbContext
{
    private const string ConnectionString = "server=localhost;port=3306;database=db_vue_basics;user=root;password=FabiKli10";

    public DbSet<User> Users => Set<User>();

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
    }
}
