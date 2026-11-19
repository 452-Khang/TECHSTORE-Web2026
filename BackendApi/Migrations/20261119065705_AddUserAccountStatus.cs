using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BackendApi.Migrations
{
    /// <inheritdoc />
    public partial class AddUserAccountStatus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_active",
                table: "users",
                type: "bit",
                nullable: false,
                defaultValue: true);

            // Các tài khoản dùng role="locked" trước đây tiếp tục bị khóa.
            migrationBuilder.Sql("""
                UPDATE [users] SET [is_active] = 0, [role] = 'customer'
                WHERE LOWER([role]) = 'locked';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE [users] SET [role] = 'locked' WHERE [is_active] = 0;");

            migrationBuilder.DropColumn(
                name: "is_active",
                table: "users");
        }
    }
}
