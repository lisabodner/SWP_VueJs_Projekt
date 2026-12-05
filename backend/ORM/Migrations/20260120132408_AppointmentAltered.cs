using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ORM.Migrations
{
    /// <inheritdoc />
    public partial class AppointmentAltered : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Subject",
                table: "Appointments",
                newName: "Description");

            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "Appointments",
                type: "double",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "LocationName",
                table: "Appointments",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "Appointments",
                type: "double",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "LocationName",
                table: "Appointments");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "Appointments");

            migrationBuilder.RenameColumn(
                name: "Description",
                table: "Appointments",
                newName: "Subject");
        }
    }
}
