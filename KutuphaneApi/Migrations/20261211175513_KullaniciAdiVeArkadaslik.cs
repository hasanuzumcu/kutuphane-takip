using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace KutuphaneApi.Migrations
{
    /// <inheritdoc />
    public partial class KullaniciAdiVeArkadaslik : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "KullaniciAdi",
                table: "Uyeler",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Arkadasliklar",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    GonderenUyeId = table.Column<int>(type: "integer", nullable: false),
                    AlanUyeId = table.Column<int>(type: "integer", nullable: false),
                    Durum = table.Column<string>(type: "text", nullable: false),
                    OlusturmaTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Arkadasliklar", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Arkadasliklar_Uyeler_AlanUyeId",
                        column: x => x.AlanUyeId,
                        principalTable: "Uyeler",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Arkadasliklar_Uyeler_GonderenUyeId",
                        column: x => x.GonderenUyeId,
                        principalTable: "Uyeler",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Uyeler_KullaniciAdi",
                table: "Uyeler",
                column: "KullaniciAdi",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Arkadasliklar_AlanUyeId",
                table: "Arkadasliklar",
                column: "AlanUyeId");

            migrationBuilder.CreateIndex(
                name: "IX_Arkadasliklar_GonderenUyeId_AlanUyeId",
                table: "Arkadasliklar",
                columns: new[] { "GonderenUyeId", "AlanUyeId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Arkadasliklar");

            migrationBuilder.DropIndex(
                name: "IX_Uyeler_KullaniciAdi",
                table: "Uyeler");

            migrationBuilder.DropColumn(
                name: "KullaniciAdi",
                table: "Uyeler");
        }
    }
}
