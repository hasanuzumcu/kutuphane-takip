using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KutuphaneApi.Migrations
{
    /// <inheritdoc />
    public partial class KitapAciklamaEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Aciklama",
                table: "Kitaplar",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Aciklama",
                table: "Kitaplar");
        }
    }
}
