using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KutuphaneApi.Migrations
{
    /// <inheritdoc />
    public partial class ProfilGorselleriEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AvatarFoto",
                table: "Uyeler",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AvatarIkon",
                table: "Uyeler",
                type: "character varying(16)",
                maxLength: 16,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AvatarRenk",
                table: "Uyeler",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Biyografi",
                table: "Uyeler",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FavoriTur",
                table: "Uyeler",
                type: "character varying(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "HeaderFoto",
                table: "Uyeler",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OkumaHedefi",
                table: "Uyeler",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AvatarFoto",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "AvatarIkon",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "AvatarRenk",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "Biyografi",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "FavoriTur",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "HeaderFoto",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "OkumaHedefi",
                table: "Uyeler");
        }
    }
}
