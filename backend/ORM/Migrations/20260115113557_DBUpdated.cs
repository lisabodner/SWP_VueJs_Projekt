using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ORM.Migrations
{
    /// <inheritdoc />
    public partial class DBUpdated : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_TimeTables",
                table: "TimeTables");

            migrationBuilder.DropColumn(
                name: "Klasse",
                table: "TimeTables");

            migrationBuilder.RenameTable(
                name: "TimeTables",
                newName: "Lessons");

            migrationBuilder.AddColumn<string>(
                name: "KlasseName",
                table: "Users",
                type: "varchar(255)",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "KlasseName",
                table: "Lessons",
                type: "varchar(255)",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "LehrerPersonalNummer",
                table: "Lessons",
                type: "int",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_Lessons",
                table: "Lessons",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "Classes",
                columns: table => new
                {
                    Name = table.Column<string>(type: "varchar(255)", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Classes", x => x.Name);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Teachers",
                columns: table => new
                {
                    PersonalNummer = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Vorname = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Nachname = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Email = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Teachers", x => x.PersonalNummer);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_Users_KlasseName",
                table: "Users",
                column: "KlasseName");

            migrationBuilder.CreateIndex(
                name: "IX_Lessons_KlasseName",
                table: "Lessons",
                column: "KlasseName");

            migrationBuilder.CreateIndex(
                name: "IX_Lessons_LehrerPersonalNummer",
                table: "Lessons",
                column: "LehrerPersonalNummer");

            migrationBuilder.AddForeignKey(
                name: "FK_Lessons_Classes_KlasseName",
                table: "Lessons",
                column: "KlasseName",
                principalTable: "Classes",
                principalColumn: "Name");

            migrationBuilder.AddForeignKey(
                name: "FK_Lessons_Teachers_LehrerPersonalNummer",
                table: "Lessons",
                column: "LehrerPersonalNummer",
                principalTable: "Teachers",
                principalColumn: "PersonalNummer");

            migrationBuilder.AddForeignKey(
                name: "FK_Users_Classes_KlasseName",
                table: "Users",
                column: "KlasseName",
                principalTable: "Classes",
                principalColumn: "Name");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Lessons_Classes_KlasseName",
                table: "Lessons");

            migrationBuilder.DropForeignKey(
                name: "FK_Lessons_Teachers_LehrerPersonalNummer",
                table: "Lessons");

            migrationBuilder.DropForeignKey(
                name: "FK_Users_Classes_KlasseName",
                table: "Users");

            migrationBuilder.DropTable(
                name: "Classes");

            migrationBuilder.DropTable(
                name: "Teachers");

            migrationBuilder.DropIndex(
                name: "IX_Users_KlasseName",
                table: "Users");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Lessons",
                table: "Lessons");

            migrationBuilder.DropIndex(
                name: "IX_Lessons_KlasseName",
                table: "Lessons");

            migrationBuilder.DropIndex(
                name: "IX_Lessons_LehrerPersonalNummer",
                table: "Lessons");

            migrationBuilder.DropColumn(
                name: "KlasseName",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "KlasseName",
                table: "Lessons");

            migrationBuilder.DropColumn(
                name: "LehrerPersonalNummer",
                table: "Lessons");

            migrationBuilder.RenameTable(
                name: "Lessons",
                newName: "TimeTables");

            migrationBuilder.AddColumn<string>(
                name: "Klasse",
                table: "TimeTables",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TimeTables",
                table: "TimeTables",
                column: "Id");
        }
    }
}
