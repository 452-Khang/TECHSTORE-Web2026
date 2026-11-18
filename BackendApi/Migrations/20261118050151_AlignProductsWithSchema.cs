using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BackendApi.Migrations;

public partial class AlignProductsWithSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Fail before changing data if old values cannot fit the new schema.
        ExecuteSql(migrationBuilder, """
            IF EXISTS (SELECT 1 FROM [products] WHERE LEN([author]) > 100)
                THROW 50001, 'A product brand exceeds 100 characters. Shorten it before migrating.', 1;
            IF EXISTS (SELECT 1 FROM [products] WHERE [price] <= 0 OR [price] > 9999999999.99 OR [stock] < 0)
                THROW 50002, 'A product price or stock is outside the new schema range.', 1;
            IF EXISTS (SELECT 1 FROM [order_items] WHERE [unit_price] > 9999999999.99)
                THROW 50003, 'An order unit price exceeds decimal(12,2). Review it before migrating.', 1;
            """);

        DropRelationships(migrationBuilder);

        // Rename columns so existing names, brands, images, visibility and stock survive.
        migrationBuilder.RenameColumn("title", "products", "name");
        migrationBuilder.RenameColumn("author", "products", "brand");
        migrationBuilder.RenameColumn("stock", "products", "stock_quantity");
        migrationBuilder.RenameColumn("image_url", "products", "image_path");
        migrationBuilder.RenameColumn("is_active", "products", "is_visible");

        ResizeKeys(migrationBuilder, widen: true);
        migrationBuilder.AlterColumn<string>("brand", "products", "nvarchar(100)", maxLength: 100,
            nullable: true, oldClrType: typeof(string), oldType: "nvarchar(150)", oldMaxLength: 150);
        migrationBuilder.AlterColumn<string>("image_path", "products", "nvarchar(500)", maxLength: 500,
            nullable: true, oldClrType: typeof(string), oldType: "nvarchar(255)", oldMaxLength: 255,
            oldNullable: true);
        migrationBuilder.AlterColumn<bool>("is_visible", "products", "bit", nullable: false, defaultValue: true,
            oldClrType: typeof(bool), oldType: "bit");
        migrationBuilder.AlterColumn<long>("stock_quantity", "products", "bigint", nullable: false,
            oldClrType: typeof(int), oldType: "int");
        migrationBuilder.AlterColumn<decimal>("price", "products", "decimal(12,2)", nullable: false,
            oldClrType: typeof(decimal), oldType: "decimal(12,0)");
        migrationBuilder.AlterColumn<decimal>("unit_price", "order_items", "decimal(12,2)", nullable: false,
            oldClrType: typeof(decimal), oldType: "decimal(12,0)");

        migrationBuilder.AddColumn<decimal>("sale_price", "products", "decimal(12,2)", nullable: true);
        migrationBuilder.AddColumn<string>("specifications", "products", "nvarchar(max)", nullable: true);
        migrationBuilder.AddColumn<string>("slug", "products", "nvarchar(220)", maxLength: 220, nullable: true);
        migrationBuilder.AddColumn<DateTime>("updated_at", "products", "datetime2", nullable: true);
        ExecuteSql(migrationBuilder, """
            UPDATE [products]
            SET [slug] = CONCAT('product-', [id]), [updated_at] = [created_at];
            """);
        migrationBuilder.AlterColumn<string>("slug", "products", "nvarchar(220)", maxLength: 220,
            nullable: false, oldClrType: typeof(string), oldType: "nvarchar(220)", oldMaxLength: 220,
            oldNullable: true);
        migrationBuilder.AlterColumn<DateTime>("updated_at", "products", "datetime2", nullable: false,
            oldClrType: typeof(DateTime), oldType: "datetime2", oldNullable: true);

        RestoreRelationships(migrationBuilder);
        migrationBuilder.CreateIndex("IX_products_name", "products", "name");
        migrationBuilder.CreateIndex("IX_products_brand", "products", "brand");
        migrationBuilder.CreateIndex("IX_products_slug", "products", "slug", unique: true);
        migrationBuilder.AddCheckConstraint("CK_products_id", "products", "[id] > 0");
        migrationBuilder.AddCheckConstraint("CK_products_category_id", "products", "[category_id] > 0");
        migrationBuilder.AddCheckConstraint("CK_products_price", "products", "[price] > 0");
        migrationBuilder.AddCheckConstraint("CK_products_sale_price", "products",
            "[sale_price] IS NULL OR ([sale_price] >= 0 AND [sale_price] < [price])");
        migrationBuilder.AddCheckConstraint("CK_products_stock_quantity", "products",
            "[stock_quantity] >= 0 AND [stock_quantity] <= 4294967295");
        migrationBuilder.AddCheckConstraint("CK_products_slug", "products", "[slug] <> ''");
        migrationBuilder.AddCheckConstraint("CK_products_specifications", "products",
            "[specifications] IS NULL OR ISJSON([specifications]) = 1");
        migrationBuilder.AddCheckConstraint("CK_categories_id", "categories", "[id] > 0");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Avoid silently rounding prices or truncating values during a rollback.
        ExecuteSql(migrationBuilder, """
            IF EXISTS (SELECT 1 FROM [products]
                       WHERE [id] > 2147483647 OR [category_id] > 2147483647
                          OR [stock_quantity] > 2147483647 OR LEN([image_path]) > 255
                          OR [price] <> FLOOR([price]))
               OR EXISTS (SELECT 1 FROM [categories] WHERE [id] > 2147483647)
               OR EXISTS (SELECT 1 FROM [order_items] WHERE [unit_price] <> FLOOR([unit_price]))
                THROW 50004, 'New product data cannot fit the old schema. Review it before rolling back.', 1;
            """);

        foreach (var name in new[] { "id", "category_id", "price", "sale_price", "stock_quantity", "slug", "specifications" })
            migrationBuilder.DropCheckConstraint($"CK_products_{name}", "products");
        migrationBuilder.DropCheckConstraint("CK_categories_id", "categories");
        migrationBuilder.DropIndex("IX_products_name", "products");
        migrationBuilder.DropIndex("IX_products_brand", "products");
        migrationBuilder.DropIndex("IX_products_slug", "products");
        DropRelationships(migrationBuilder);

        migrationBuilder.DropColumn("sale_price", "products");
        migrationBuilder.DropColumn("specifications", "products");
        migrationBuilder.DropColumn("slug", "products");
        migrationBuilder.DropColumn("updated_at", "products");
        ExecuteSql(migrationBuilder, "UPDATE [products] SET [brand] = N'' WHERE [brand] IS NULL;");
        migrationBuilder.AlterColumn<string>("brand", "products", "nvarchar(150)", maxLength: 150,
            nullable: false, oldClrType: typeof(string), oldType: "nvarchar(100)", oldMaxLength: 100,
            oldNullable: true);
        migrationBuilder.AlterColumn<string>("image_path", "products", "nvarchar(255)", maxLength: 255,
            nullable: true, oldClrType: typeof(string), oldType: "nvarchar(500)", oldMaxLength: 500,
            oldNullable: true);
        migrationBuilder.AlterColumn<bool>("is_visible", "products", "bit", nullable: false,
            oldClrType: typeof(bool), oldType: "bit", oldDefaultValue: true);
        migrationBuilder.AlterColumn<int>("stock_quantity", "products", "int", nullable: false,
            oldClrType: typeof(long), oldType: "bigint");
        migrationBuilder.AlterColumn<decimal>("price", "products", "decimal(12,0)", nullable: false,
            oldClrType: typeof(decimal), oldType: "decimal(12,2)");
        migrationBuilder.AlterColumn<decimal>("unit_price", "order_items", "decimal(12,0)", nullable: false,
            oldClrType: typeof(decimal), oldType: "decimal(12,2)");
        ResizeKeys(migrationBuilder, widen: false);
        migrationBuilder.RenameColumn("name", "products", "title");
        migrationBuilder.RenameColumn("brand", "products", "author");
        migrationBuilder.RenameColumn("stock_quantity", "products", "stock");
        migrationBuilder.RenameColumn("image_path", "products", "image_url");
        migrationBuilder.RenameColumn("is_visible", "products", "is_active");
        RestoreRelationships(migrationBuilder);
    }

    // Defer column binding until execution, including when idempotent scripts skip this migration.
    private static void ExecuteSql(MigrationBuilder migrationBuilder, string sql) =>
        migrationBuilder.Sql("EXEC(N'" + sql.Replace("'", "''") + "');");

    private static void DropRelationships(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey("FK_products_categories_category_id", "products");
        migrationBuilder.DropForeignKey("FK_cart_items_products_product_id", "cart_items");
        migrationBuilder.DropForeignKey("FK_order_items_products_product_id", "order_items");
        migrationBuilder.DropIndex("IX_products_category_id", "products");
        migrationBuilder.DropIndex("IX_cart_items_product_id", "cart_items");
        migrationBuilder.DropIndex("IX_cart_items_user_id_product_id", "cart_items");
        migrationBuilder.DropIndex("IX_order_items_product_id", "order_items");
        migrationBuilder.DropPrimaryKey("PK_products", "products");
        migrationBuilder.DropPrimaryKey("PK_categories", "categories");
    }

    private static void RestoreRelationships(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddPrimaryKey("PK_categories", "categories", "id");
        migrationBuilder.AddPrimaryKey("PK_products", "products", "id");
        migrationBuilder.CreateIndex("IX_products_category_id", "products", "category_id");
        migrationBuilder.CreateIndex("IX_cart_items_product_id", "cart_items", "product_id");
        migrationBuilder.CreateIndex("IX_cart_items_user_id_product_id", "cart_items",
            new[] { "user_id", "product_id" }, unique: true);
        migrationBuilder.CreateIndex("IX_order_items_product_id", "order_items", "product_id");
        migrationBuilder.AddForeignKey("FK_products_categories_category_id", "products", "category_id",
            "categories", principalColumn: "id", onDelete: ReferentialAction.Restrict);
        migrationBuilder.AddForeignKey("FK_cart_items_products_product_id", "cart_items", "product_id",
            "products", principalColumn: "id", onDelete: ReferentialAction.Restrict);
        migrationBuilder.AddForeignKey("FK_order_items_products_product_id", "order_items", "product_id",
            "products", principalColumn: "id", onDelete: ReferentialAction.Restrict);
    }

    private static void ResizeKeys(MigrationBuilder migrationBuilder, bool widen)
    {
        foreach (var (table, column) in new[]
        {
            ("categories", "id"), ("products", "id"), ("products", "category_id"),
            ("cart_items", "product_id"), ("order_items", "product_id")
        })
        {
            var operation = widen
                ? migrationBuilder.AlterColumn<long>(column, table, "bigint", nullable: false,
                    oldClrType: typeof(int), oldType: "int")
                : migrationBuilder.AlterColumn<int>(column, table, "int", nullable: false,
                    oldClrType: typeof(long), oldType: "bigint");
            if (column == "id")
                operation.Annotation("SqlServer:Identity", "1, 1").OldAnnotation("SqlServer:Identity", "1, 1");
        }
    }
}
