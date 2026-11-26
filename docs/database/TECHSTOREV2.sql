-- TECHSTORE V2 — Cấu trúc và toàn bộ dữ liệu tại ngày 26/11/2026
-- Mở bằng SSMS, kết nối SQL Server và chạy cả file.
-- Để nhập vào tên khác, đổi duy nhất giá trị @DatabaseName bên dưới.
-- File tạo database mới. Nếu tên đã tồn tại, script dừng trước khi ghi dữ liệu.
-- Dùng cùng mã nguồn có các tệp ảnh mà thumbnail_url và image_url tham chiếu.

USE [master];
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET QUOTED_IDENTIFIER ON;
SET NUMERIC_ROUNDABORT OFF;

DECLARE @DatabaseName sysname = N'TechStore_10Bang_7TrangThai_V2';
DECLARE @Batch nvarchar(max);
DECLARE @RunInDatabase nvarchar(517) = QUOTENAME(@DatabaseName) + N'.sys.sp_executesql';

IF DB_ID(@DatabaseName) IS NOT NULL THROW 51000, N'Tên database đã tồn tại. Hãy đổi @DatabaseName để nhập vào một database mới.', 1;
IF @@TRANCOUNT <> 0 THROW 51001, N'Hãy chạy file bên ngoài transaction hiện tại.', 1;
SET IMPLICIT_TRANSACTIONS OFF;

SET @Batch = N'CREATE DATABASE ' + QUOTENAME(@DatabaseName) + N' COLLATE SQL_Latin1_General_CP1_CI_AS;';
EXEC sys.sp_executesql @Batch;

BEGIN TRY
    BEGIN TRANSACTION;

    -- Cấu trúc dbo.users
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[users](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[full_name] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[email] [nvarchar](255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[password_hash] [nvarchar](255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[phone] [nvarchar](20) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[address] [nvarchar](500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[role] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[is_locked] [bit] NOT NULL,
	[is_deleted] [bit] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_users] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_users_email] UNIQUE NONCLUSTERED
(
	[email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[users] ADD  CONSTRAINT [DF_users_role]  DEFAULT (N''customer'') FOR [role]
ALTER TABLE [dbo].[users] ADD  CONSTRAINT [DF_users_is_locked]  DEFAULT ((0)) FOR [is_locked]
ALTER TABLE [dbo].[users] ADD  CONSTRAINT [DF_users_is_deleted]  DEFAULT ((0)) FOR [is_deleted]
ALTER TABLE [dbo].[users] ADD  CONSTRAINT [DF_users_created_at]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[users] ADD  CONSTRAINT [DF_users_updated_at]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[users]  WITH CHECK ADD  CONSTRAINT [CK_users_full_name] CHECK  ((len(ltrim(rtrim([full_name])))>(0)))
ALTER TABLE [dbo].[users] CHECK CONSTRAINT [CK_users_full_name]
ALTER TABLE [dbo].[users]  WITH CHECK ADD  CONSTRAINT [CK_users_role] CHECK  (([role]=N''admin'' OR [role]=N''customer''))
ALTER TABLE [dbo].[users] CHECK CONSTRAINT [CK_users_role]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.categories
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[categories](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[name] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[slug] [nvarchar](150) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[description] [nvarchar](max) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[is_active] [bit] NOT NULL,
	[is_deleted] [bit] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_categories] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_categories_name] UNIQUE NONCLUSTERED
(
	[name] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_categories_slug] UNIQUE NONCLUSTERED
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

ALTER TABLE [dbo].[categories] ADD  CONSTRAINT [DF_categories_is_active]  DEFAULT ((1)) FOR [is_active]
ALTER TABLE [dbo].[categories] ADD  CONSTRAINT [DF_categories_is_deleted]  DEFAULT ((0)) FOR [is_deleted]
ALTER TABLE [dbo].[categories] ADD  CONSTRAINT [DF_categories_created_at]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[categories] ADD  CONSTRAINT [DF_categories_updated_at]  DEFAULT (sysutcdatetime()) FOR [updated_at]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.coupons
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[coupons](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[code] [nvarchar](40) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[description] [nvarchar](255) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[discount_type] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[discount_value] [int] NOT NULL,
	[min_order_amount] [bigint] NOT NULL,
	[max_discount_amount] [bigint] NULL,
	[starts_at] [datetime2](0) NOT NULL,
	[expires_at] [datetime2](0) NOT NULL,
	[usage_limit] [int] NULL,
	[is_active] [bit] NOT NULL,
	[is_deleted] [bit] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_coupons] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_coupons_code] UNIQUE NONCLUSTERED
(
	[code] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[coupons] ADD  CONSTRAINT [DF_coupons_min]  DEFAULT ((0)) FOR [min_order_amount]
ALTER TABLE [dbo].[coupons] ADD  CONSTRAINT [DF_coupons_active]  DEFAULT ((1)) FOR [is_active]
ALTER TABLE [dbo].[coupons] ADD  CONSTRAINT [DF_coupons_deleted]  DEFAULT ((0)) FOR [is_deleted]
ALTER TABLE [dbo].[coupons] ADD  CONSTRAINT [DF_coupons_created_at]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[coupons] ADD  CONSTRAINT [DF_coupons_updated_at]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[coupons]  WITH CHECK ADD  CONSTRAINT [CK_coupons_date] CHECK  (([expires_at]>[starts_at]))
ALTER TABLE [dbo].[coupons] CHECK CONSTRAINT [CK_coupons_date]
ALTER TABLE [dbo].[coupons]  WITH CHECK ADD  CONSTRAINT [CK_coupons_nonnegative] CHECK  (([min_order_amount]>=(0) AND ([max_discount_amount] IS NULL OR [max_discount_amount]>=(0)) AND ([usage_limit] IS NULL OR [usage_limit]>(0))))
ALTER TABLE [dbo].[coupons] CHECK CONSTRAINT [CK_coupons_nonnegative]
ALTER TABLE [dbo].[coupons]  WITH CHECK ADD  CONSTRAINT [CK_coupons_type] CHECK  (([discount_type]=N''fixed'' OR [discount_type]=N''percent''))
ALTER TABLE [dbo].[coupons] CHECK CONSTRAINT [CK_coupons_type]
ALTER TABLE [dbo].[coupons]  WITH CHECK ADD  CONSTRAINT [CK_coupons_value] CHECK  (([discount_value]>(0) AND ([discount_type]<>N''percent'' OR [discount_value]<=(100))))
ALTER TABLE [dbo].[coupons] CHECK CONSTRAINT [CK_coupons_value]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.products
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[products](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[category_id] [bigint] NOT NULL,
	[sku] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[name] [nvarchar](255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[slug] [nvarchar](300) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[brand] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[short_description] [nvarchar](500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[description] [nvarchar](max) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[specifications] [nvarchar](max) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[price] [bigint] NOT NULL,
	[sale_price] [bigint] NULL,
	[stock] [int] NOT NULL,
	[thumbnail_url] [nvarchar](500) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[is_visible] [bit] NOT NULL,
	[is_deleted] [bit] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_products] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_products_sku] UNIQUE NONCLUSTERED
(
	[sku] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_products_slug] UNIQUE NONCLUSTERED
(
	[slug] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_products_category_visible] ON [dbo].[products]
(
	[category_id] ASC,
	[is_visible] ASC,
	[is_deleted] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
CREATE NONCLUSTERED INDEX [IX_products_created_at] ON [dbo].[products]
(
	[created_at] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[products] ADD  CONSTRAINT [DF_products_stock]  DEFAULT ((0)) FOR [stock]
ALTER TABLE [dbo].[products] ADD  CONSTRAINT [DF_products_visible]  DEFAULT ((1)) FOR [is_visible]
ALTER TABLE [dbo].[products] ADD  CONSTRAINT [DF_products_deleted]  DEFAULT ((0)) FOR [is_deleted]
ALTER TABLE [dbo].[products] ADD  CONSTRAINT [DF_products_created_at]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[products] ADD  CONSTRAINT [DF_products_updated_at]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [FK_products_categories] FOREIGN KEY([category_id])
REFERENCES [dbo].[categories] ([id])
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [FK_products_categories]
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [CK_products_price_stock] CHECK  (([price]>=(0) AND [stock]>=(0) AND ([sale_price] IS NULL OR [sale_price]>=(0) AND [sale_price]<=[price])))
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [CK_products_price_stock]
ALTER TABLE [dbo].[products]  WITH CHECK ADD  CONSTRAINT [CK_products_specifications] CHECK  (([specifications] IS NULL OR (left(ltrim([specifications]),(1))=N''['' OR left(ltrim([specifications]),(1))=N''{'') AND (right(rtrim([specifications]),(1))=N'']'' OR right(rtrim([specifications]),(1))=N''}'')))
ALTER TABLE [dbo].[products] CHECK CONSTRAINT [CK_products_specifications]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.cart_items
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[cart_items](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[user_id] [bigint] NOT NULL,
	[product_id] [bigint] NOT NULL,
	[quantity] [int] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_cart_items] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_cart_items_user_product] UNIQUE NONCLUSTERED
(
	[user_id] ASC,
	[product_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_cart_items_product_id] ON [dbo].[cart_items]
(
	[product_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[cart_items] ADD  CONSTRAINT [DF_cart_items_quantity]  DEFAULT ((1)) FOR [quantity]
ALTER TABLE [dbo].[cart_items] ADD  CONSTRAINT [DF_cart_items_created_at]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[cart_items] ADD  CONSTRAINT [DF_cart_items_updated_at]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[cart_items]  WITH CHECK ADD  CONSTRAINT [FK_cart_items_products] FOREIGN KEY([product_id])
REFERENCES [dbo].[products] ([id])
ALTER TABLE [dbo].[cart_items] CHECK CONSTRAINT [FK_cart_items_products]
ALTER TABLE [dbo].[cart_items]  WITH CHECK ADD  CONSTRAINT [FK_cart_items_users] FOREIGN KEY([user_id])
REFERENCES [dbo].[users] ([id])
ALTER TABLE [dbo].[cart_items] CHECK CONSTRAINT [FK_cart_items_users]
ALTER TABLE [dbo].[cart_items]  WITH CHECK ADD  CONSTRAINT [CK_cart_items_quantity] CHECK  (([quantity]>(0)))
ALTER TABLE [dbo].[cart_items] CHECK CONSTRAINT [CK_cart_items_quantity]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.orders
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[orders](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[order_code] [nvarchar](30) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[user_id] [bigint] NOT NULL,
	[receiver_name] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[receiver_phone] [nvarchar](20) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[shipping_address] [nvarchar](500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[subtotal] [bigint] NOT NULL,
	[discount_amount] [bigint] NOT NULL,
	[shipping_fee] [bigint] NOT NULL,
	[total_amount] [bigint] NOT NULL,
	[coupon_id] [bigint] NULL,
	[coupon_code_snapshot] [nvarchar](40) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[payment_method] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[payment_status] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[status] [tinyint] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
	[completed_at] [datetime2](0) NULL,
	[canceled_at] [datetime2](0) NULL,
 CONSTRAINT [PK_orders] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_orders_order_code] UNIQUE NONCLUSTERED
(
	[order_code] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_orders_status_created] ON [dbo].[orders]
(
	[status] ASC,
	[created_at] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
CREATE NONCLUSTERED INDEX [IX_orders_user_created] ON [dbo].[orders]
(
	[user_id] ASC,
	[created_at] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_subtotal]  DEFAULT ((0)) FOR [subtotal]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_discount]  DEFAULT ((0)) FOR [discount_amount]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_shipping]  DEFAULT ((0)) FOR [shipping_fee]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_total]  DEFAULT ((0)) FOR [total_amount]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_payment_method]  DEFAULT (N''COD'') FOR [payment_method]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_payment_status]  DEFAULT (N''unpaid'') FOR [payment_status]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_status]  DEFAULT ((1)) FOR [status]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_created]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[orders] ADD  CONSTRAINT [DF_orders_updated]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [FK_orders_coupons] FOREIGN KEY([coupon_id])
REFERENCES [dbo].[coupons] ([id])
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [FK_orders_coupons]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [FK_orders_users] FOREIGN KEY([user_id])
REFERENCES [dbo].[users] ([id])
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [FK_orders_users]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [CK_orders_amounts] CHECK  (([subtotal]>=(0) AND [discount_amount]>=(0) AND [discount_amount]<=[subtotal] AND [shipping_fee]>=(0) AND [total_amount]=(([subtotal]-[discount_amount])+[shipping_fee])))
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [CK_orders_amounts]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [CK_orders_method] CHECK  (([payment_method]=N''MOMO'' OR [payment_method]=N''VNPAY'' OR [payment_method]=N''COD''))
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [CK_orders_method]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [CK_orders_payment_status] CHECK  (([payment_status]=N''failed'' OR [payment_status]=N''paid'' OR [payment_status]=N''pending'' OR [payment_status]=N''unpaid''))
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [CK_orders_payment_status]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [CK_orders_status_1_7] CHECK  (([status]>=(1) AND [status]<=(7)))
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [CK_orders_status_1_7]
ALTER TABLE [dbo].[orders]  WITH CHECK ADD  CONSTRAINT [CK_orders_status_dates] CHECK  ((([status]<>(5) OR [completed_at] IS NOT NULL) AND ([status]<>(6) OR [canceled_at] IS NOT NULL)))
ALTER TABLE [dbo].[orders] CHECK CONSTRAINT [CK_orders_status_dates]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.order_items
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[order_items](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[order_id] [bigint] NOT NULL,
	[product_id] [bigint] NOT NULL,
	[product_name] [nvarchar](255) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[sku_snapshot] [nvarchar](50) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[quantity] [int] NOT NULL,
	[original_unit_price] [bigint] NOT NULL,
	[unit_price] [bigint] NOT NULL,
	[line_total] [bigint] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_order_items] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_order_items_order_id] ON [dbo].[order_items]
(
	[order_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
CREATE NONCLUSTERED INDEX [IX_order_items_product_id] ON [dbo].[order_items]
(
	[product_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[order_items] ADD  CONSTRAINT [DF_order_items_created]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[order_items]  WITH CHECK ADD  CONSTRAINT [FK_order_items_orders] FOREIGN KEY([order_id])
REFERENCES [dbo].[orders] ([id])
ALTER TABLE [dbo].[order_items] CHECK CONSTRAINT [FK_order_items_orders]
ALTER TABLE [dbo].[order_items]  WITH CHECK ADD  CONSTRAINT [FK_order_items_products] FOREIGN KEY([product_id])
REFERENCES [dbo].[products] ([id])
ALTER TABLE [dbo].[order_items] CHECK CONSTRAINT [FK_order_items_products]
ALTER TABLE [dbo].[order_items]  WITH CHECK ADD  CONSTRAINT [CK_order_items_amounts] CHECK  (([quantity]>(0) AND [original_unit_price]>=(0) AND [unit_price]>=(0) AND [unit_price]<=[original_unit_price] AND [line_total]=CONVERT([bigint],[quantity])*[unit_price]))
ALTER TABLE [dbo].[order_items] CHECK CONSTRAINT [CK_order_items_amounts]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.reviews
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[reviews](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[user_id] [bigint] NOT NULL,
	[product_id] [bigint] NOT NULL,
	[order_item_id] [bigint] NOT NULL,
	[rating] [tinyint] NOT NULL,
	[comment] [nvarchar](max) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[is_visible] [bit] NOT NULL,
	[is_deleted] [bit] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_reviews] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_reviews_user_product] UNIQUE NONCLUSTERED
(
	[user_id] ASC,
	[product_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_reviews_product_id] ON [dbo].[reviews]
(
	[product_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[reviews] ADD  CONSTRAINT [DF_reviews_visible]  DEFAULT ((1)) FOR [is_visible]
ALTER TABLE [dbo].[reviews] ADD  CONSTRAINT [DF_reviews_deleted]  DEFAULT ((0)) FOR [is_deleted]
ALTER TABLE [dbo].[reviews] ADD  CONSTRAINT [DF_reviews_created]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[reviews] ADD  CONSTRAINT [DF_reviews_updated]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[reviews]  WITH CHECK ADD  CONSTRAINT [FK_reviews_order_items] FOREIGN KEY([order_item_id])
REFERENCES [dbo].[order_items] ([id])
ALTER TABLE [dbo].[reviews] CHECK CONSTRAINT [FK_reviews_order_items]
ALTER TABLE [dbo].[reviews]  WITH CHECK ADD  CONSTRAINT [FK_reviews_products] FOREIGN KEY([product_id])
REFERENCES [dbo].[products] ([id])
ALTER TABLE [dbo].[reviews] CHECK CONSTRAINT [FK_reviews_products]
ALTER TABLE [dbo].[reviews]  WITH CHECK ADD  CONSTRAINT [FK_reviews_users] FOREIGN KEY([user_id])
REFERENCES [dbo].[users] ([id])
ALTER TABLE [dbo].[reviews] CHECK CONSTRAINT [FK_reviews_users]
ALTER TABLE [dbo].[reviews]  WITH CHECK ADD  CONSTRAINT [CK_reviews_rating] CHECK  (([rating]>=(1) AND [rating]<=(5)))
ALTER TABLE [dbo].[reviews] CHECK CONSTRAINT [CK_reviews_rating]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.payments
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[payments](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[order_id] [bigint] NOT NULL,
	[provider] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[amount] [bigint] NOT NULL,
	[status] [nvarchar](10) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[gateway_request_id] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[gateway_transaction_id] [nvarchar](100) COLLATE SQL_Latin1_General_CP1_CI_AS NULL,
	[paid_at] [datetime2](0) NULL,
	[created_at] [datetime2](0) NOT NULL,
	[updated_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_payments] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_payments_order_id] ON [dbo].[payments]
(
	[order_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
SET ANSI_PADDING ON

CREATE UNIQUE NONCLUSTERED INDEX [UX_payments_gateway_request] ON [dbo].[payments]
(
	[provider] ASC,
	[gateway_request_id] ASC
)
WHERE ([gateway_request_id] IS NOT NULL)
WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
SET ANSI_PADDING ON

CREATE UNIQUE NONCLUSTERED INDEX [UX_payments_gateway_transaction] ON [dbo].[payments]
(
	[provider] ASC,
	[gateway_transaction_id] ASC
)
WHERE ([gateway_transaction_id] IS NOT NULL)
WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[payments] ADD  CONSTRAINT [DF_payments_status]  DEFAULT (N''pending'') FOR [status]
ALTER TABLE [dbo].[payments] ADD  CONSTRAINT [DF_payments_created]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[payments] ADD  CONSTRAINT [DF_payments_updated]  DEFAULT (sysutcdatetime()) FOR [updated_at]
ALTER TABLE [dbo].[payments]  WITH CHECK ADD  CONSTRAINT [FK_payments_orders] FOREIGN KEY([order_id])
REFERENCES [dbo].[orders] ([id])
ALTER TABLE [dbo].[payments] CHECK CONSTRAINT [FK_payments_orders]
ALTER TABLE [dbo].[payments]  WITH CHECK ADD  CONSTRAINT [CK_payments_amount] CHECK  (([amount]>=(0)))
ALTER TABLE [dbo].[payments] CHECK CONSTRAINT [CK_payments_amount]
ALTER TABLE [dbo].[payments]  WITH CHECK ADD  CONSTRAINT [CK_payments_paid_at] CHECK  (([status]<>N''success'' OR [paid_at] IS NOT NULL))
ALTER TABLE [dbo].[payments] CHECK CONSTRAINT [CK_payments_paid_at]
ALTER TABLE [dbo].[payments]  WITH CHECK ADD  CONSTRAINT [CK_payments_provider] CHECK  (([provider]=N''MOMO'' OR [provider]=N''VNPAY''))
ALTER TABLE [dbo].[payments] CHECK CONSTRAINT [CK_payments_provider]
ALTER TABLE [dbo].[payments]  WITH CHECK ADD  CONSTRAINT [CK_payments_status] CHECK  (([status]=N''failed'' OR [status]=N''success'' OR [status]=N''pending''))
ALTER TABLE [dbo].[payments] CHECK CONSTRAINT [CK_payments_status]';
    EXEC @RunInDatabase @Batch;

    -- Cấu trúc dbo.product_images
    SET @Batch = N'SET ANSI_NULLS ON
SET QUOTED_IDENTIFIER ON
CREATE TABLE [dbo].[product_images](
	[id] [bigint] IDENTITY(1,1) NOT NULL,
	[product_id] [bigint] NOT NULL,
	[image_url] [nvarchar](500) COLLATE SQL_Latin1_General_CP1_CI_AS NOT NULL,
	[sort_order] [int] NOT NULL,
	[created_at] [datetime2](0) NOT NULL,
 CONSTRAINT [PK_product_images] PRIMARY KEY CLUSTERED
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

CREATE NONCLUSTERED INDEX [IX_product_images_product_sort] ON [dbo].[product_images]
(
	[product_id] ASC,
	[sort_order] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
ALTER TABLE [dbo].[product_images] ADD  CONSTRAINT [DF_product_images_sort]  DEFAULT ((0)) FOR [sort_order]
ALTER TABLE [dbo].[product_images] ADD  CONSTRAINT [DF_product_images_created]  DEFAULT (sysutcdatetime()) FOR [created_at]
ALTER TABLE [dbo].[product_images]  WITH CHECK ADD  CONSTRAINT [FK_product_images_products] FOREIGN KEY([product_id])
REFERENCES [dbo].[products] ([id])
ALTER TABLE [dbo].[product_images] CHECK CONSTRAINT [FK_product_images_products]
ALTER TABLE [dbo].[product_images]  WITH CHECK ADD  CONSTRAINT [CK_product_images_sort] CHECK  (([sort_order]>=(0)))
ALTER TABLE [dbo].[product_images] CHECK CONSTRAINT [CK_product_images_sort]';
    EXEC @RunInDatabase @Batch;

    SET @Batch = N'SET ANSI_NULLS ON';
    EXEC @RunInDatabase @Batch;

    SET @Batch = N'SET QUOTED_IDENTIFIER ON';
    EXEC @RunInDatabase @Batch;

    SET @Batch = N'CREATE VIEW dbo.vw_order_status_names
AS
SELECT o.id, o.order_code, o.user_id, o.status AS status_code,
    CASE o.status
      WHEN 1 THEN N''Chờ xác nhận''
      WHEN 2 THEN N''Đã xác nhận''
      WHEN 3 THEN N''Đang giao hàng''
      WHEN 4 THEN N''Đã giao hàng''
      WHEN 5 THEN N''Hoàn tất''
      WHEN 6 THEN N''Đã hủy''
      WHEN 7 THEN N''Trả hàng''
    END AS status_name,
    o.completed_at, o.canceled_at, o.total_amount
FROM dbo.orders o;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.users (16 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[users] ON;
INSERT INTO [dbo].[users] ([id], [full_name], [email], [password_hash], [phone], [address], [role], [is_locked], [is_deleted], [created_at], [updated_at]) VALUES
(1, N''Quản Trị Demo'', N''admin.demo@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909000001'', NULL, N''admin'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(2, N''Khách Hàng Mẫu 01'', N''khachhang01@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100001'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(3, N''Khách Hàng Mẫu 02'', N''khachhang02@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100002'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(4, N''Khách Hàng Mẫu 03'', N''khachhang03@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100003'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(5, N''Khách Hàng Mẫu 04'', N''khachhang04@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100004'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(6, N''Khách Hàng Mẫu 05'', N''khachhang05@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100005'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(7, N''Khách Hàng Mẫu 06'', N''khachhang06@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100006'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(8, N''Khách Hàng Mẫu 07'', N''khachhang07@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100007'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(9, N''Khách Hàng Mẫu 08'', N''khachhang08@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100008'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(10, N''Khách Hàng Mẫu 09'', N''khachhang09@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100009'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(11, N''Khách Hàng Mẫu 10'', N''khachhang10@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100010'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(12, N''Khách Hàng Mẫu 11'', N''khachhang11@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100011'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(13, N''Khách Hàng Mẫu 12'', N''khachhang12@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100012'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(14, N''Khách Hàng Mẫu 13'', N''khachhang13@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100013'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(15, N''Khách Hàng Mẫu 14'', N''khachhang14@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100014'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(16, N''Khách Hàng Mẫu 15'', N''khachhang15@techstore.local'', N''$2a$11$4gjrox3XNVGVr8L/6RKyeuCYnegSlA30m/YLSpzuIkeWPEYUJwqdy'', N''0909100015'', NULL, N''customer'', 0, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126));
SET IDENTITY_INSERT [dbo].[users] OFF;
DBCC CHECKIDENT (N''dbo.users'', RESEED, 16) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.categories (10 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[categories] ON;
INSERT INTO [dbo].[categories] ([id], [name], [slug], [description], [is_active], [is_deleted], [created_at], [updated_at]) VALUES
(1, N''Laptop'', N''laptop'', N''Nhóm hàng công nghệ - dữ liệu demo'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(2, N''Điện thoại'', N''dien-thoai'', N''Nhóm hàng công nghệ - dữ liệu demo'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(3, N''Tai nghe'', N''tai-nghe'', N''Nhóm hàng công nghệ - dữ liệu demo'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(4, N''Phụ kiện'', N''phu-kien'', N''Nhóm hàng công nghệ - dữ liệu demo'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(5, N''Lưu trữ'', N''luu-tru'', N''Nhóm hàng công nghệ - dữ liệu demo'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(6, N''Màn hình'', N''man-hinh'', N''Nhóm hàng công nghệ - dữ liệu demo'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:05:03.0000000'', 126)),
(7, N''Máy tính để bàn'', N''may-tinh-de-ban'', N''Nhóm hàng công nghệ - dữ liệu demo'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:05:03.0000000'', 126)),
(8, N''Thiết bị mạng'', N''thiet-bi-mang'', N''Nhóm hàng công nghệ - dữ liệu demo'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:05:03.0000000'', 126)),
(9, N''Đồng hồ thông minh'', N''dong-ho-thong-minh'', N''Nhóm hàng công nghệ - dữ liệu demo'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:05:03.0000000'', 126)),
(10, N''Thiết bị văn phòng'', N''thiet-bi-van-phong'', N''Nhóm hàng công nghệ - dữ liệu demo'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:05:03.0000000'', 126));
SET IDENTITY_INSERT [dbo].[categories] OFF;
DBCC CHECKIDENT (N''dbo.categories'', RESEED, 10) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.coupons (10 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[coupons] ON;
INSERT INTO [dbo].[coupons] ([id], [code], [description], [discount_type], [discount_value], [min_order_amount], [max_discount_amount], [starts_at], [expires_at], [usage_limit], [is_active], [is_deleted], [created_at], [updated_at]) VALUES
(1, N''TECH10'', N''Giảm 10% tối đa 500.000 VND'', N''percent'', 10, 1000000, 500000, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(2, N''WELCOME50'', N''Giảm 50.000 VND'', N''fixed'', 50000, 500000, NULL, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(3, N''LAPTOP5'', N''Giảm 5% tối đa 1 triệu'', N''percent'', 5, 15000000, 1000000, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(4, N''PHONE100'', N''Giảm 100.000 VND'', N''fixed'', 100000, 5000000, NULL, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(5, N''FREESHIP'', N''Hỗ trợ 30.000 VND'', N''fixed'', 30000, 100000, NULL, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(6, N''NOV20'', N''Giảm 20% tối đa 100.000'', N''percent'', 20, 200000, 100000, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(7, N''TECH15'', N''Giảm 15% tối đa 200.000'', N''percent'', 15, 1000000, 200000, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(8, N''STORAGE30'', N''Giảm 30.000 cho phụ kiện lưu trữ'', N''fixed'', 30000, 100000, NULL, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(9, N''MOBILE8'', N''Giảm 8%'', N''percent'', 8, 5000000, 500000, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(10, N''DEMO20K'', N''Giảm 20.000 demo'', N''fixed'', 20000, 200000, NULL, CONVERT(datetime2(7), ''2026-10-26T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2027-01-24T08:59:23.0000000'', 126), 100, 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126));
SET IDENTITY_INSERT [dbo].[coupons] OFF;
DBCC CHECKIDENT (N''dbo.coupons'', RESEED, 10) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.products (30 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[products] ON;
INSERT INTO [dbo].[products] ([id], [category_id], [sku], [name], [slug], [brand], [short_description], [description], [specifications], [price], [sale_price], [stock], [thumbnail_url], [is_visible], [is_deleted], [created_at], [updated_at]) VALUES
(1, 1, N''TS-01-001'', N''MacBook Air M3 13 inch 256GB'', N''macbook-air-m3-13-inch-256gb-1'', N''Apple'', N''Laptop mỏng nhẹ chip Apple M3, RAM 8GB, SSD 256GB, màn hình Liquid Retina 13.6 inch.'', N''<p>MacBook Air M3 13 inch phù hợp với người thường mang laptop đi học, làm việc hoặc họp bên ngoài. Màn hình Liquid Retina 13,6 inch có độ phân giải 2560 × 1664, giúp chữ nhỏ trong tài liệu và các ô bảng tính hiển thị rõ. Độ sáng 500 nit hữu ích khi làm việc ở không gian nhiều ánh sáng.</p>
<p><strong>Cấu hình 8 GB RAM và SSD 256 GB</strong><br>Chip Apple M3 với CPU 8 nhân đáp ứng công việc văn phòng, học trực tuyến và chỉnh ảnh cơ bản. Bộ nhớ hợp nhất 8 GB phù hợp khi làm việc với một số ứng dụng cùng lúc. Với thư viện ảnh, video lớn hoặc nhiều dự án, có thể dùng thêm SSD ngoài để dành dung lượng trong máy cho ứng dụng.</p>
<p><strong>Kết nối khi làm việc tại bàn</strong><br>Hai cổng Thunderbolt/USB 4 kết nối ổ lưu trữ, hub hoặc màn hình tương thích. Cổng MagSafe 3 đảm nhiệm việc sạc, giúp giữ các cổng USB-C trống cho phụ kiện. Máy hỗ trợ Wi-Fi 6E và Bluetooth 5.3.</p>'', N''{"Bộ xử lý":"Apple M3, CPU 8 nhân","Bộ nhớ RAM":"8 GB bộ nhớ hợp nhất","Ổ lưu trữ":"SSD 256 GB","Màn hình":"Liquid Retina IPS 13,6 inch, 2560 × 1664, 500 nit","Kết nối không dây":"Wi-Fi 6E, Bluetooth 5.3","Cổng kết nối":"2 × Thunderbolt / USB 4, MagSafe 3, jack 3,5 mm","warranty_months":12,"demo":true}'', 27990000, NULL, 16, N''/images/products/macbook-air-m3.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(2, 1, N''TS-01-002'', N''Dell XPS 13 9340 Core Ultra 7'', N''dell-xps-13-9340-core-ultra-7-2'', N''Dell'', N''Laptop doanh nhân siêu mỏng nhẹ, RAM 16GB, SSD 512GB, màn hình FHD+.'', N''<p>Dell XPS 13 9340 là laptop nhỏ gọn cho người cần mang máy đi họp hoặc làm việc ở nhiều nơi. Màn hình FHD+ 13,4 inch có độ phân giải 1920 × 1200. Tỷ lệ 16:10 cho thêm không gian theo chiều dọc khi đọc tài liệu dài, xem mã nguồn hoặc làm bảng tính.</p>
<p><strong>Cấu hình cho công việc hằng ngày</strong><br>Intel Core Ultra 7, RAM 16 GB và SSD 512 GB phù hợp với công việc văn phòng, họp trực tuyến và chuyển đổi giữa nhiều ứng dụng. Đồ họa Intel Arc tích hợp đáp ứng trình chiếu và chỉnh ảnh cơ bản. Tần số quét của màn hình có thể thay đổi trong khoảng 30–120 Hz, giúp thao tác cuộn và chuyển cảnh trông liền mạch hơn.</p>
<p><strong>Kết nối tại bàn làm việc</strong><br>Máy có hai cổng Thunderbolt 4 dạng USB-C. Có thể nối một dock tương thích để gom màn hình, mạng dây và phụ kiện vào một chỗ. Các thiết bị dùng USB-A cần cáp chuyển hoặc hub phù hợp.</p>'', N''{"Bộ xử lý":"Intel Core Ultra 7 (Series 1)","Bộ nhớ RAM":"16 GB LPDDR5x","Ổ lưu trữ":"SSD 512 GB","Màn hình":"13,4 inch FHD+ (1920 × 1200), 30–120 Hz","Đồ họa":"Intel Arc tích hợp","Cổng kết nối":"2 × Thunderbolt 4 (USB-C)","warranty_months":12,"demo":true}'', 32990000, NULL, 15, N''/images/products/dell-xps-13.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(3, 1, N''TS-01-003'', N''ASUS ROG Zephyrus G14 OLED'', N''asus-rog-zephyrus-g14-oled-3'', N''ASUS'', N''Laptop gaming màn hình OLED 120Hz, chip Ryzen 9, card RTX 4060.'', N''<p>ASUS ROG Zephyrus G14 OLED là laptop gaming 14 inch dành cho người vừa chơi game vừa thường xuyên mang máy theo. Ryzen 9 8945HS kết hợp GeForce RTX 4060 Laptop GPU với 8 GB bộ nhớ đồ họa để xử lý game 3D, dựng video và các ứng dụng sáng tạo có hỗ trợ tăng tốc GPU.</p>
<p><strong>Màn hình OLED 120 Hz</strong><br>Tấm nền 2880 × 1800 có tỷ lệ 16:10. Chiều cao màn hình hữu ích khi xếp timeline dựng video hoặc đọc tài liệu. OLED thể hiện vùng tối có độ tương phản cao, còn tần số quét 120 Hz giúp chuyển động và thao tác cuộn mượt hơn.</p>
<p><strong>Thiết lập theo trò chơi</strong><br>Độ phân giải gốc của màn hình cho hình ảnh sắc nét nhưng cũng đòi hỏi GPU xử lý nhiều điểm ảnh hơn. Với game nặng, có thể giảm độ phân giải render hoặc bật nâng cấp hình ảnh nếu trò chơi hỗ trợ. Kết quả phụ thuộc vào thiết lập đồ họa và chế độ nguồn.</p>'', N''{"Dòng máy":"ROG Zephyrus G14 (2024), GA403UV","Bộ xử lý":"AMD Ryzen 9 8945HS","Đồ họa":"NVIDIA GeForce RTX 4060 Laptop GPU, 8 GB GDDR6","Màn hình":"ROG Nebula OLED 14 inch, 2880 × 1800, 120 Hz","Tỷ lệ màn hình":"16:10","warranty_months":12,"demo":true}'', 41990000, NULL, 10, N''/images/products/asus-rog-g14.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(4, 1, N''TS-01-004'', N''Lenovo ThinkPad X1 Carbon Gen 12'', N''lenovo-thinkpad-x1-carbon-gen-12-4'', N''Lenovo'', N''Laptop doanh nhân siêu bền chuẩn quân đội, chip Intel Core Ultra 7, RAM 16GB, SSD 512GB.'', N''<p>ThinkPad X1 Carbon Gen 12 hướng đến người cần làm việc trên laptop ở văn phòng, phòng họp và khi di chuyển. Màn hình 14 inch tỷ lệ 16:10 có thêm chiều dọc để soạn văn bản, theo dõi bảng tính hoặc đọc nội dung trong cuộc họp.</p>
<p><strong>Cấu hình cho tài liệu và đa nhiệm</strong><br>Intel Core Ultra 7 kết hợp RAM 16 GB và SSD 512 GB phù hợp với việc chuyển giữa trình duyệt, bộ ứng dụng văn phòng và cuộc gọi video. SSD cung cấp chỗ lưu tài liệu và dự án thường dùng. Máy được trang bị pin 57 Wh, với thời lượng thực tế phụ thuộc màn hình và tác vụ.</p>
<p><strong>Cổng kết nối cho phòng họp</strong><br>Cổng HDMI có thể nối màn hình hoặc máy chiếu, trong khi hai cổng USB-A dùng được với nhiều phụ kiện sẵn có. Hai cổng Thunderbolt 4 tiện khi kết nối dock hoặc ổ lưu trữ ngoài, nhất là với bàn làm việc có nhiều thiết bị.</p>'', N''{"Bộ xử lý":"Intel Core Ultra 7 (Series 1)","Bộ nhớ RAM":"16 GB LPDDR5x","Ổ lưu trữ":"SSD 512 GB","Màn hình":"14 inch, tỷ lệ 16:10","Dung lượng pin":"57 Wh","Cổng kết nối":"2 × Thunderbolt 4, 2 × USB-A 5 Gbps, HDMI, jack 3,5 mm","warranty_months":12,"demo":true}'', 38990000, NULL, 12, N''/images/products/thinkpad-x1-carbon.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(5, 1, N''TS-01-005'', N''HP Spectre x360 14 OLED'', N''hp-spectre-x360-14-oled-5'', N''HP'', N''Laptop xoay gập 360 độ màn hình cảm ứng OLED 2.8K, kèm bút cảm ứng HP Tilt Pen.'', N''<p>HP Spectre x360 14 OLED kết hợp laptop và thiết bị cảm ứng trong cùng một thân máy. Bản lề xoay 360° cho phép dùng kiểu laptop để gõ văn bản, gập kiểu lều để trình chiếu hoặc đưa màn hình ra trước khi cần đọc và viết tay.</p>
<p><strong>Màn hình cảm ứng và bút</strong><br>Màn hình OLED 14 inch có độ phân giải 2880 × 1800, tần số quét 48–120 Hz và dải màu 100% DCI-P3. Hình ảnh nhiều chi tiết phù hợp với xem ảnh, video và làm việc trực tiếp trên màn hình. Bút HP Tilt Pen đi kèm giúp ghi chú, đánh dấu tài liệu hoặc phác thảo ý tưởng trong ứng dụng hỗ trợ.</p>
<p><strong>Làm việc ở nhà hoặc tại văn phòng</strong><br>Khi cần nhập liệu dài, có thể dùng máy ở tư thế laptop rồi chuyển sang chế độ cảm ứng để rà soát. Hai cổng Thunderbolt 4 cho phép kết nối dock hoặc màn hình tương thích, còn cổng USB-A thuận tiện cho phụ kiện cũ.</p>'', N''{"Thiết kế":"Laptop 2 trong 1, bản lề xoay 360°","Màn hình":"OLED cảm ứng 14 inch, 2880 × 1800","Tần số quét":"48–120 Hz","Dải màu":"100% DCI-P3","Bút cảm ứng":"Hỗ trợ bút HP Tilt Pen","Cổng kết nối":"2 × Thunderbolt 4 (USB-C), USB-A, jack 3,5 mm","warranty_months":12,"demo":true}'', 35490000, 31941000, 14, N''/images/products/hp-spectre-x360.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(6, 1, N''TS-01-006'', N''Acer Predator Helios Neo 16'', N''acer-predator-helios-neo-16-6'', N''Acer'', N''Laptop gaming hiệu năng cao Intel Core i7-14700HX, RTX 4060, màn hình 165Hz.'', N''<p>Acer Predator Helios Neo 16 PHN16-72 phù hợp với chơi game và các tác vụ cần hiệu năng cao tại bàn. Intel Core i7-14700HX xử lý các tác vụ đa luồng, còn GeForce RTX 4060 Laptop GPU với 8 GB GDDR6 hỗ trợ dựng hình 3D và tăng tốc trong ứng dụng tương thích.</p>
<p><strong>Màn hình IPS 16 inch, 165 Hz</strong><br>Không gian hiển thị rộng giúp theo dõi bản đồ và giao diện trong game hoặc mở nhiều bảng công cụ khi làm việc. Tần số quét 165 Hz hữu ích với game có chuyển động nhanh khi hệ thống đạt tốc độ khung hình phù hợp.</p>
<p><strong>Thiết lập và sử dụng</strong><br>Khi chơi lâu hoặc xuất video, nên dùng bộ sạc phù hợp và đặt máy trên mặt phẳng thoáng để chừa khe thông gió. Với tựa game nặng, có thể điều chỉnh chất lượng bóng, hiệu ứng và độ phân giải render để cân bằng hình ảnh với tốc độ khung hình.</p>'', N''{"Dòng máy":"Predator Helios Neo 16 PHN16-72","Bộ xử lý":"Intel Core i7-14700HX","Đồ họa":"NVIDIA GeForce RTX 4060 Laptop GPU, 8 GB GDDR6","Màn hình":"IPS 16 inch, 165 Hz","Loại bộ nhớ RAM":"DDR5","warranty_months":12,"demo":true}'', 31990000, NULL, 18, N''/images/products/acer-predator-16.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(7, 2, N''TS-02-007'', N''iPhone 16 Pro Max 256GB'', N''iphone-16-pro-max-256gb-7'', N''Apple'', N''Điện thoại màn hình Super Retina XDR 6.9 inch, chip A18 Pro, camera 48MP.'', N''<p>iPhone 16 Pro Max 256 GB có màn hình OLED Super Retina XDR 6,9 inch, phù hợp với đọc tài liệu, xem video và duyệt lại ảnh trên điện thoại. ProMotion hỗ trợ tần số quét đến 120 Hz để thao tác vuốt và cuộn trông mượt hơn. Chip A18 Pro đảm nhiệm xử lý ứng dụng, trò chơi và hình ảnh.</p>
<p><strong>Ba góc máy cho ảnh và video</strong><br>Camera chính 48 MP dùng cho ảnh thường ngày, camera góc siêu rộng 48 MP thu được khung cảnh rộng hơn và camera tele 5× hỗ trợ chụp chủ thể ở xa. Camera trước 12 MP TrueDepth phục vụ chụp ảnh tự sướng và gọi video. Dung lượng 256 GB hữu ích nếu thường giữ ảnh và video trên máy.</p>
<p><strong>Sạc và truyền dữ liệu</strong><br>USB-C hỗ trợ USB 3 đến 10 Gbps với cáp và thiết bị tương thích. Chuẩn IP68 áp dụng trong điều kiện thử nghiệm. Apple công bố thời lượng tối đa 33 giờ phát video, còn mức sử dụng thực tế thay đổi theo ứng dụng, kết nối và độ sáng.</p>'', N''{"Bộ xử lý":"Apple A18 Pro","Bộ nhớ trong":"256 GB","Màn hình":"OLED Super Retina XDR 6,9 inch, 2868 × 1320, ProMotion đến 120 Hz","Camera sau":"48 MP chính + 48 MP góc siêu rộng + 12 MP tele 5×","Camera trước":"12 MP TrueDepth","Thời lượng pin":"Tối đa 33 giờ phát video theo Apple","Cổng kết nối":"USB-C, USB 3 đến 10 Gbps","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 34990000, NULL, 25, N''/images/products/iphone-16-pro-max.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(8, 2, N''TS-02-008'', N''Samsung Galaxy S24 Ultra 256GB'', N''samsung-galaxy-s24-ultra-256gb-8'', N''Samsung'', N''Điện thoại khung Titan tích hợp bút S-Pen, camera 200MP zoom quang 5x.'', N''<p>Samsung Galaxy S24 Ultra 256 GB có màn hình Dynamic AMOLED 2X 6,8 inch, độ phân giải QHD+ và tần số quét thích ứng đến 120 Hz. Màn hình rộng kết hợp S Pen tích hợp phù hợp với ghi chú cuộc họp, đánh dấu ảnh hoặc khoanh một phần nội dung trên màn hình.</p>
<p><strong>Camera cho nhiều khoảng cách</strong><br>Camera chính 200 MP phù hợp khi cần lưu nhiều chi tiết trong điều kiện sáng tốt. Camera góc siêu rộng 12 MP hỗ trợ chụp nhóm và phong cảnh. Hai ống tele quang học 3× và 5× giúp chọn góc nhìn khi chụp chân dung hoặc chủ thể ở xa.</p>
<p><strong>Cấu hình và sử dụng</strong><br>Snapdragon 8 Gen 3 for Galaxy kết hợp RAM 12 GB và 256 GB bộ nhớ trong cho công việc đa nhiệm, chỉnh ảnh hoặc chơi game. Pin có dung lượng điển hình 5.000 mAh. Thiết bị đạt chuẩn IP68 trong điều kiện thử nghiệm của hãng.</p>'', N''{"Bộ xử lý":"Snapdragon 8 Gen 3 for Galaxy","Bộ nhớ RAM":"12 GB","Bộ nhớ trong":"256 GB","Màn hình":"Dynamic AMOLED 2X 6,8 inch, QHD+, 1–120 Hz","Camera sau":"200 MP chính + 12 MP góc siêu rộng + 10 MP tele 3× + 50 MP tele 5×","Dung lượng pin":"5.000 mAh (điển hình)","Bút cảm ứng":"S Pen tích hợp","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 29990000, NULL, 20, N''/images/products/galaxy-s24-ultra.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(9, 2, N''TS-02-009'', N''Xiaomi 14 Ultra 512GB'', N''xiaomi-14-ultra-512gb-9'', N''Xiaomi'', N''Điện thoại flagship ống kính Leica Summilux, sạc nhanh 90W.'', N''<p>Xiaomi 14 Ultra 512 GB hướng đến người thường chụp ảnh bằng điện thoại. Hệ thống Leica Summilux có bốn camera sau 50 MP, gồm camera chính, góc siêu rộng và hai tiêu cự tele 75 mm, 120 mm. Người chụp có thể lấy toàn cảnh, chọn góc chân dung hoặc thu chủ thể xa mà không cần tiến sát.</p>
<p><strong>Màn hình và lưu trữ</strong><br>Màn AMOLED LTPO 6,73 inch có độ phân giải 3200 × 1440 với tần số quét thích ứng 1–120 Hz. Bạn có thể dùng màn hình để xem lại chi tiết ảnh ngay sau khi chụp. Snapdragon 8 Gen 3 hỗ trợ xử lý hình ảnh và video, còn bộ nhớ UFS 4.0 dung lượng 512 GB phù hợp với người lưu nhiều tệp trên máy.</p>
<p><strong>Sạc và sử dụng</strong><br>Máy hỗ trợ sạc có dây tối đa 90 W và sạc không dây tối đa 80 W với bộ sạc tương thích. Công suất thực tế phụ thuộc nhiệt độ, mức pin và thiết bị sạc.</p>'', N''{"Bộ xử lý":"Snapdragon 8 Gen 3","Bộ nhớ trong":"512 GB UFS 4.0","Màn hình":"AMOLED LTPO 6,73 inch, 3200 × 1440, 1–120 Hz","Camera sau":"4 × 50 MP: chính, góc siêu rộng, tele 75 mm và tele 120 mm","Ống kính":"Leica Summilux","Công suất sạc":"Có dây tối đa 90 W, không dây tối đa 80 W với bộ sạc tương thích","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 24990000, NULL, 18, N''/images/products/xiaomi-14-ultra.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(10, 2, N''TS-02-010'', N''OPPO Find X7 Ultra 256GB'', N''oppo-find-x7-ultra-256gb-10'', N''OPPO'', N''Điện thoại flagship hệ thống 4 camera Hasselblad, sạc siêu nhanh SuperVOOC 100W.'', N''<p>OPPO Find X7 Ultra 256 GB phù hợp với người muốn thử nhiều góc chụp mà vẫn dùng một chiếc điện thoại. Bốn camera sau 50 MP gồm camera chính, góc siêu rộng và hai camera tele tiềm vọng. Camera góc siêu rộng dành cho phong cảnh hoặc nhóm đông người. Hai camera tele hữu ích khi chụp chân dung và những chi tiết ở các khoảng cách khác nhau.</p>
<p><strong>Màn hình và cấu hình</strong><br>Màn AMOLED LTPO 6,82 inch với độ phân giải 3168 × 1440 và tần số quét đến 120 Hz có không gian rộng để xem ảnh, video và đọc nội dung. Snapdragon 8 Gen 3 đảm nhiệm xử lý ứng dụng, trong khi bộ nhớ UFS 4.0 dung lượng 256 GB lưu ảnh và tệp thường dùng.</p>
<p><strong>Pin và sạc</strong><br>Dung lượng pin điển hình quy đổi là 5.000 mAh. Máy hỗ trợ SUPERVOOC 100 W và AIRVOOC không dây 50 W với thiết bị sạc tương thích. Cả thời gian sạc và thời lượng pin thay đổi theo điều kiện sử dụng.</p>'', N''{"Bộ xử lý":"Snapdragon 8 Gen 3","Bộ nhớ trong":"256 GB UFS 4.0","Màn hình":"AMOLED LTPO 6,82 inch, 3168 × 1440, đến 120 Hz","Camera sau":"4 × 50 MP: chính, góc siêu rộng và hai camera tele tiềm vọng","Dung lượng pin":"5.000 mAh (điển hình, quy đổi từ hai cell)","Công suất sạc":"SUPERVOOC 100 W, AIRVOOC không dây 50 W","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 21990000, 19791000, 22, N''/images/products/oppo-find-x7.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(11, 2, N''TS-02-011'', N''Google Pixel 9 Pro XL 256GB'', N''google-pixel-9-pro-xl-256gb-11'', N''Google'', N''Điện thoại thuần Android chip Google Tensor G4, tích hợp sâu AI và camera chụp đêm.'', N''<p>Google Pixel 9 Pro XL 256 GB có màn hình Super Actua OLED 6,8 inch với tần số quét thích ứng 1–120 Hz. Kích thước này cho nhiều không gian để đọc, xem lại ảnh hoặc theo dõi bản đồ. Chip Tensor G4 và RAM 16 GB phục vụ đa nhiệm và các tính năng xử lý ảnh của Pixel.</p>
<p><strong>Chụp từ phong cảnh đến chủ thể ở xa</strong><br>Camera chính 50 MP dùng cho ảnh thường ngày. Camera góc siêu rộng 48 MP thu nhiều cảnh hơn khi chụp trong không gian hẹp, còn tele quang học 5× 48 MP phù hợp với chủ thể ở xa. Camera trước 42 MP tiện cho chụp tự sướng và họp video.</p>
<p><strong>Lưu trữ và sử dụng hằng ngày</strong><br>Bộ nhớ 256 GB dành cho ứng dụng, ảnh và video. Máy có dung lượng pin điển hình 5.060 mAh và chuẩn IP68 trong điều kiện thử nghiệm. Thời lượng thực tế phụ thuộc độ sáng, mạng di động và tác vụ đang chạy.</p>'', N''{"Bộ xử lý":"Google Tensor G4","Bộ nhớ RAM":"16 GB","Bộ nhớ trong":"256 GB","Màn hình":"Super Actua OLED LTPO 6,8 inch, 1344 × 2992, 1–120 Hz","Camera sau":"50 MP chính + 48 MP góc siêu rộng + 48 MP tele 5×","Camera trước":"42 MP","Dung lượng pin":"5.060 mAh (điển hình)","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 26990000, NULL, 16, N''/images/products/pixel-9-pro-xl.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(12, 2, N''TS-02-012'', N''iPhone 15 128GB Chính Hãng'', N''iphone-15-128gb-chinh-hang-12'', N''Apple'', N''Điện thoại màn hình Dynamic Island, camera chính 48MP, cổng sạc USB-C tiện lợi.'', N''<p>iPhone 15 128 GB có màn hình OLED Super Retina XDR 6,1 inch. Kích thước này phù hợp nếu muốn một chiếc điện thoại dễ cầm mà vẫn có đủ diện tích để đọc và xem video. Dynamic Island hiển thị thông tin đang diễn ra từ các ứng dụng hỗ trợ ngay ở phía trên màn hình.</p>
<p><strong>Camera và hiệu năng</strong><br>Chip A16 Bionic xử lý các tác vụ hằng ngày như gọi video, chuyển đổi giữa ứng dụng và chỉnh ảnh. Camera chính 48 MP dành cho ảnh thường ngày, trong khi camera góc siêu rộng 12 MP thu thêm người hoặc phong cảnh trong cùng khung hình. Camera TrueDepth 12 MP hỗ trợ chụp ảnh từ phía trước.</p>
<p><strong>Cổng USB-C và dung lượng</strong><br>USB-C thuận tiện nếu đã có cáp tương thích cho những thiết bị khác. Cổng truyền dữ liệu ở tốc độ USB 2. Dung lượng 128 GB phù hợp với việc giữ ứng dụng và ảnh thường dùng. Nếu quay video dài thường xuyên, nên định kỳ sao lưu để có thêm chỗ trống.</p>'', N''{"Bộ xử lý":"Apple A16 Bionic","Bộ nhớ trong":"128 GB","Màn hình":"OLED Super Retina XDR 6,1 inch, 2556 × 1179, Dynamic Island","Camera sau":"48 MP chính + 12 MP góc siêu rộng","Camera trước":"12 MP TrueDepth","Thời lượng pin":"Tối đa 20 giờ phát video theo Apple","Cổng kết nối":"USB-C, USB 2 đến 480 Mbps","Kháng bụi và nước":"IP68","warranty_months":12,"demo":true}'', 19490000, NULL, 30, N''/images/products/iphone-15.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(13, 3, N''TS-03-013'', N''Tai nghe Sony WH-1000XM5'', N''tai-nghe-sony-wh-1000xm5-13'', N''Sony'', N''Tai nghe chụp tai chống ồn chủ động hàng đầu, pin 30 giờ, hỗ trợ Hi-Res Audio.'', N''<p>Sony WH-1000XM5 là tai nghe chụp tai dành cho làm việc ở nơi có tiếng ồn đều như văn phòng, máy bay hoặc phương tiện công cộng. Chống ồn chủ động giúp giảm tiếng nền khi nghe nhạc. Khi cần nghe người bên cạnh hoặc thông báo, có thể chuyển sang chế độ âm thanh xung quanh.</p>
<p><strong>Nghe qua Bluetooth hoặc dây</strong><br>Màng loa 30 mm phát nhạc qua Bluetooth 5.2 hoặc cáp âm thanh 3,5 mm với nguồn phát tương thích. Tai nghe hỗ trợ SBC, AAC và LDAC. Nếu muốn dùng LDAC, thiết bị phát cũng cần hỗ trợ codec này.</p>
<p><strong>Thời lượng giữa hai lần sạc</strong><br>Sony công bố tối đa 30 giờ nghe khi bật chống ồn và tối đa 40 giờ khi tắt. Có thể sạc bằng USB-C. Mức âm lượng, chế độ kết nối và tính năng đang bật sẽ ảnh hưởng thời lượng thực tế.</p>'', N''{"Kiểu tai nghe":"Chụp tai (over-ear)","Màng loa":"30 mm","Chống ồn":"Chống ồn chủ động (ANC), chế độ âm thanh xung quanh","Kết nối":"Bluetooth 5.2 hoặc dây 3,5 mm","Codec âm thanh":"SBC, AAC, LDAC","Thời lượng pin":"Tối đa 30 giờ bật ANC hoặc 40 giờ tắt ANC","Cổng sạc":"USB-C","warranty_months":12,"demo":true}'', 7990000, NULL, 40, N''/images/products/sony-wh1000xm5.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(14, 3, N''TS-03-014'', N''Apple AirPods Pro 2 USB-C'', N''apple-airpods-pro-2-usb-c-14'', N''Apple'', N''Tai nghe chống ồn chủ động chip H2, âm thanh thích ứng, kháng bụi nước IP54.'', N''<p>AirPods Pro 2 bản hộp USB-C là tai nghe nhét tai không dây dùng chip Apple H2. Chống ồn chủ động hỗ trợ khi cần tập trung. Chế độ Xuyên âm đưa âm thanh môi trường vào tai, còn Âm thanh thích ứng điều chỉnh mức giảm tiếng ồn theo bối cảnh.</p>
<p><strong>Kết nối và pin</strong><br>Tai nghe kết nối qua Bluetooth 5.3 và thuận tiện khi sử dụng với các thiết bị Apple tương thích. Một lần sạc cho tối đa 6 giờ nghe theo công bố của Apple, hoặc tối đa 30 giờ khi tính thêm các lần nạp từ hộp. Các chế độ âm thanh nâng cao có thể làm thời lượng thay đổi.</p>
<p><strong>Sạc linh hoạt</strong><br>Hộp có cổng USB-C và hỗ trợ MagSafe, đế Qi hoặc đế sạc Apple Watch tương thích. Tai nghe và hộp đạt IP54 trong điều kiện thử nghiệm, phù hợp với mồ hôi hoặc nước bắn nhẹ khi sử dụng hằng ngày.</p>'', N''{"Kiểu tai nghe":"Nhét tai không dây (true wireless)","Bộ xử lý":"Apple H2","Chống ồn":"ANC, Xuyên âm và Âm thanh thích ứng","Kết nối":"Bluetooth 5.3","Thời lượng pin":"Tối đa 6 giờ nghe mỗi lần sạc, 30 giờ kèm hộp","Sạc hộp":"USB-C, MagSafe, Qi hoặc đế sạc Apple Watch","Kháng bụi và nước":"IP54 cho tai nghe và hộp sạc","warranty_months":12,"demo":true}'', 5790000, NULL, 45, N''/images/products/airpods-pro-2.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(15, 3, N''TS-03-015'', N''Tai nghe JBL Tune 770NC'', N''tai-nghe-jbl-tune-770nc-15'', N''JBL'', N''Tai nghe không dây chụp tai chống ồn chủ động, pin lên đến 70 giờ.'', N''<p>JBL Tune 770NC là tai nghe chụp tai có chống ồn chủ động thích ứng, phù hợp với học tập, làm việc và nghe nhạc khi di chuyển. Ambient Aware giúp nghe thêm âm thanh môi trường. Khi cần trao đổi nhanh, TalkThru giúp nghe giọng nói xung quanh dễ hơn.</p>
<p><strong>Kết nối hai thiết bị</strong><br>Bluetooth 5.3 hỗ trợ kết nối đa điểm với thiết bị tương thích. Có thể ghép tai nghe với laptop để họp và với điện thoại để tiếp tục nghe nhạc mà không cần ghép lại mỗi lần chuyển nguồn. Màng loa 40 mm thể hiện chất âm JBL Pure Bass.</p>
<p><strong>Pin khi bật và tắt chống ồn</strong><br>Tai nghe có thể phát nhạc tối đa 70 giờ qua Bluetooth khi tắt ANC hoặc tối đa 44 giờ khi bật ANC, theo điều kiện thử nghiệm của JBL. Cổng USB-C dùng để nạp lại pin. Thời lượng thực tế phụ thuộc âm lượng và cách sử dụng.</p>'', N''{"Kiểu tai nghe":"Chụp tai (over-ear)","Màng loa":"40 mm","Chống ồn":"Chống ồn chủ động thích ứng, Ambient Aware và TalkThru","Kết nối":"Bluetooth 5.3, hỗ trợ kết nối đa điểm","Thời lượng pin":"Tối đa 70 giờ tắt ANC hoặc 44 giờ bật ANC qua Bluetooth","Cổng sạc":"USB-C","warranty_months":12,"demo":true}'', 2190000, 1971000, 29, N''/images/products/jbl-tune-770nc.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T19:20:05.0000000'', 126)),
(16, 3, N''TS-03-016'', N''Bose QuietComfort Ultra Headphones'', N''bose-quietcomfort-ultra-headphones-16'', N''Bose'', N''Tai nghe chụp tai chống ồn chủ động cao cấp, âm thanh không gian Immersive Audio.'', N''<p>Bose QuietComfort Ultra Headphones thế hệ đầu phù hợp cho người cần tai nghe chụp tai chống ồn để tập trung trong văn phòng, khi di chuyển hoặc trong chuyến bay. Chế độ Quiet ưu tiên giảm tiếng nền. Chế độ Aware hữu ích khi muốn tiếp tục nghe những gì đang xảy ra xung quanh.</p>
<p><strong>Không gian âm thanh</strong><br>Bose Immersive Audio tạo cảm giác âm thanh có vị trí trong không gian, phù hợp để trải nghiệm với nhạc và phim. Có thể tắt tính năng này khi chỉ muốn nghe theo cách thông thường hoặc cần kéo dài thời lượng sử dụng. Tai nghe hỗ trợ Bluetooth 5.3 và có thể dùng dây âm thanh tương thích.</p>
<p><strong>Pin và sạc</strong><br>Bose công bố tối đa 24 giờ khi tắt Immersive Audio hoặc 18 giờ khi bật tính năng này. Tai nghe sạc bằng USB-C. Âm lượng, các chế độ xử lý âm thanh và môi trường kết nối sẽ ảnh hưởng tới thời lượng thực tế.</p>'', N''{"Kiểu tai nghe":"Chụp tai (over-ear), QuietComfort Ultra thế hệ đầu","Chống ồn":"Chống ồn chủ động, chế độ Quiet và Aware","Âm thanh không gian":"Bose Immersive Audio","Kết nối":"Bluetooth 5.3 hoặc dây âm thanh","Thời lượng pin":"Tối đa 24 giờ tắt Immersive Audio hoặc 18 giờ bật","Cổng sạc":"USB-C","warranty_months":12,"demo":true}'', 8490000, NULL, 20, N''/images/products/bose-qc-ultra.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(17, 3, N''TS-03-017'', N''Samsung Galaxy Buds3 Pro'', N''samsung-galaxy-buds3-pro-17'', N''Samsung'', N''Tai nghe không dây chống ồn thích ứng, thiết kế Blade Lights, hỗ trợ âm thanh Hi-Fi 24-bit.'', N''<p>Samsung Galaxy Buds3 Pro có thiết kế nhét tai không dây với hệ loa hai đường tiếng, phân chia phần âm trầm và âm cao. Chống ồn thích ứng giúp giảm tiếng nền khi di chuyển. Thiết kế Blade Lights là đặc điểm nhận diện của mẫu Pro.</p>
<p><strong>Âm thanh với thiết bị tương thích</strong><br>Bluetooth 5.4 dùng để ghép nối với thiết bị phát. Chế độ âm thanh 24 bit / 96 kHz cần điện thoại hoặc máy tính bảng Galaxy tương thích. Với nguồn phát khác, tính năng và codec khả dụng sẽ phụ thuộc thiết bị được ghép nối.</p>
<p><strong>Pin và khả năng kháng bụi nước</strong><br>Khi bật ANC, Samsung công bố thời lượng tối đa 6 giờ trên tai nghe hoặc 26 giờ tính cả hộp sạc. Chuẩn IP57 áp dụng cho tai nghe trong điều kiện thử nghiệm. Nên lau khô tai nghe trước khi cất vào hộp sau khi sử dụng.</p>'', N''{"Kiểu tai nghe":"Nhét tai không dây (true wireless)","Màng loa":"Hệ loa 2 đường tiếng","Chống ồn":"Chống ồn chủ động thích ứng (ANC)","Kết nối":"Bluetooth 5.4","Âm thanh":"Đến 24 bit / 96 kHz với thiết bị Galaxy tương thích","Thời lượng pin":"Tối đa 6 giờ khi bật ANC, 26 giờ kèm hộp","Kháng bụi và nước":"IP57 cho tai nghe","warranty_months":12,"demo":true}'', 4490000, NULL, 35, N''/images/products/galaxy-buds3-pro.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(18, 3, N''TS-03-018'', N''Marshall Major IV Bluetooth'', N''marshall-major-iv-bluetooth-18'', N''Marshall'', N''Tai nghe on-ear phong cách cổ điển, thời lượng pin lên đến 80 giờ, hỗ trợ sạc không dây.'', N''<p>Marshall Major IV là tai nghe áp tai với phần chụp đặt lên tai và thiết kế gập gọn để cất vào túi. Hai màng loa dynamic 40 mm phù hợp nghe nhạc và podcast trên đường đi học hoặc đi làm. Kiểu dáng gọn phù hợp nếu muốn mang tai nghe theo thường xuyên.</p>
<p><strong>Lựa chọn kết nối</strong><br>Bluetooth 5.0 tiện khi nghe từ điện thoại hoặc laptop mà không vướng dây. Jack âm thanh 3,5 mm cho phép dùng dây với thiết bị tương thích, chẳng hạn khi cần kết nối với nguồn phát không có Bluetooth.</p>
<p><strong>Thời lượng và cách nạp pin</strong><br>Marshall công bố hơn 80 giờ phát không dây trong điều kiện thử nghiệm. Có thể nạp pin bằng USB-C hoặc đặt tai nghe lên một đế sạc không dây tương thích. Âm lượng và điều kiện kết nối có thể làm thời gian sử dụng giữa các lần sạc thay đổi.</p>'', N''{"Kiểu tai nghe":"Áp tai (on-ear), gập gọn","Màng loa":"Dynamic 40 mm","Kết nối":"Bluetooth 5.0 hoặc dây 3,5 mm","Thời lượng pin":"Hơn 80 giờ nghe không dây theo Marshall","Sạc":"USB-C hoặc sạc không dây","warranty_months":12,"demo":true}'', 3290000, NULL, 40, N''/images/products/marshall-major-4.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(19, 4, N''TS-04-019'', N''Chuột không dây Logitech MX Master 3S'', N''chuot-khong-day-logitech-mx-master-3s-19'', N''Logitech'', N''Chuột công thái học cảm biến 8000 DPI, cuộn siêu tốc MagSpeed, sạc USB-C.'', N''<p>Logitech MX Master 3S là chuột công thái học cho người làm việc lâu với văn bản, bảng tính hoặc ứng dụng sáng tạo. Thân chuột có chỗ tựa ngón cái, còn cảm biến Darkfield cho phép điều chỉnh độ nhạy từ 200 đến 8.000 DPI để phù hợp với không gian bàn và cách điều khiển con trỏ.</p>
<p><strong>Cuộn tài liệu và bảng tính</strong><br>Con lăn điện từ MagSpeed hữu ích khi lướt qua tài liệu dài, sau đó chuyển sang cuộn từng nấc để đọc chính xác. Mức DPI thấp hơn phù hợp với thao tác cần chỉnh nhỏ. Mức cao hơn giúp di chuyển nhanh khi dùng màn hình lớn hoặc nhiều màn hình.</p>
<p><strong>Kết nối và sạc</strong><br>Chuột dùng Bluetooth Low Energy và tương thích đầu thu Logi Bolt. Có thể sạc bằng USB-C. Logitech công bố tối đa 70 ngày sử dụng mỗi lần sạc, tùy mức sử dụng hằng ngày.</p>'', N''{"Cảm biến":"Quang học Darkfield","Độ nhạy":"200–8.000 DPI","Kết nối":"Bluetooth Low Energy, tương thích đầu thu Logi Bolt","Con lăn":"MagSpeed điện từ","Thời lượng pin":"Tối đa 70 ngày mỗi lần sạc","Cổng sạc":"USB-C","warranty_months":12,"demo":true}'', 2490000, NULL, 60, N''/images/products/logitech-mx-master-3s.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(20, 4, N''TS-04-020'', N''Bàn phím cơ Keychron K2 Pro'', N''ban-phim-co-keychron-k2-pro-20'', N''Keychron'', N''Bàn phím cơ không dây 75% hỗ trợ QMK/VIA, hotswap, tương thích Mac/Windows.'', N''<p>Keychron K2 Pro là bàn phím cơ bố cục 75%, giữ hàng phím chức năng, cụm phím mũi tên và các phím điều hướng thường dùng trong thân máy gọn. Bàn phím phù hợp với người viết, lập trình hoặc muốn chừa thêm khoảng trống cho chuột.</p>
<p><strong>Kết nối và chuyển thiết bị</strong><br>Bluetooth 5.1 ghép với tối đa ba thiết bị, tiện khi dùng chung bàn phím cho laptop cá nhân và máy làm việc. USB-C cho phép dùng ở chế độ có dây. Bàn phím hỗ trợ cả macOS và Windows, với pin dung lượng 4.000 mAh cho chế độ không dây.</p>
<p><strong>Tùy chỉnh phím và switch</strong><br>QMK/VIA cho phép đổi chức năng phím, thiết lập tổ hợp hoặc tạo lớp phím theo thói quen. Trên cấu hình hot-swap, có thể thay switch cơ tương thích MX 3 chân hoặc 5 chân mà không cần hàn, chẳng hạn thử một bộ switch nhẹ hơn cho các phím dùng thường xuyên.</p>'', N''{"Kiểu bàn phím":"Bàn phím cơ layout 75%","Kết nối":"Bluetooth 5.1 (đến 3 thiết bị) hoặc dây USB-C","Tùy chỉnh phím":"QMK/VIA","Thay switch nóng":"Hỗ trợ switch cơ MX 3 chân và 5 chân trên cấu hình hot-swap","Dung lượng pin":"4.000 mAh","Tương thích":"macOS và Windows","warranty_months":12,"demo":true}'', 2290000, 2061000, 25, N''/images/products/keychron-k2-pro.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(21, 4, N''TS-04-021'', N''Sạc nhanh Anker Prime 100W GaN'', N''sac-nhanh-anker-prime-100w-gan-21'', N''Anker'', N''Củ sạc nhanh 3 cổng USB-C/USB-A công nghệ GaN nhỏ gọn cho laptop và điện thoại.'', N''<p>Anker Prime 100W GaN là củ sạc ba cổng dành cho người muốn mang một bộ sạc để dùng với nhiều thiết bị. Hai cổng USB-C có thể dùng cho laptop, máy tính bảng hoặc điện thoại tương thích. Cổng USB-A thuận tiện cho thiết bị vẫn dùng cáp sạc kiểu cũ.</p>
<p><strong>Dùng công suất 100 W</strong><br>Công suất tối đa 100 W đạt được qua một cổng USB-C trong điều kiện phù hợp. Thiết bị nhận sạc và cáp cũng cần hỗ trợ mức công suất đó. Khi sạc laptop, có thể đối chiếu yêu cầu nguồn của máy để chọn cổng và cáp thích hợp.</p>
<p><strong>Sạc nhiều thiết bị cùng lúc</strong><br>Công suất sẽ được chia giữa các cổng đang dùng. Nếu ưu tiên nạp nhanh cho laptop, nên dùng riêng một cổng USB-C rồi kết nối các thiết bị còn lại sau. Các thiết bị có chuẩn sạc khác nhau có thể nhận mức công suất khác nhau từ cùng củ sạc.</p>'', N''{"Loại thiết bị":"Củ sạc GaN 3 cổng","Công suất tối đa":"100 W qua một cổng USB-C tương thích","Cổng sạc":"2 × USB-C và 1 × USB-A","Chuẩn sạc":"USB Power Delivery qua USB-C","Phân bổ công suất":"Công suất từng cổng thay đổi khi sạc nhiều thiết bị","warranty_months":12,"demo":true}'', 1590000, NULL, 49, N''/images/products/anker-prime-100w.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126)),
(22, 4, N''TS-04-022'', N''Bàn phím cơ Logitech G Pro X TKL'', N''ban-phim-co-logitech-g-pro-x-tkl-22'', N''Logitech'', N''Bàn phím cơ gaming không dây Lightspeed, switch GX Brown, đèn LED RGB Lightsync.'', N''<p>Logitech G PRO X TKL là bàn phím cơ chơi game dạng tenkeyless, giữ hàng phím chức năng và cụm phím điều hướng nhưng bỏ cụm số bên phải. Chiều ngang gọn tạo thêm khoảng trống cho chuột, hữu ích khi chơi ở độ nhạy thấp hoặc cần đặt bàn phím hơi nghiêng.</p>
<p><strong>Switch GX Brown và đèn nền</strong><br>GX Brown thuộc loại tactile, có điểm phản hồi để người dùng cảm nhận khi nhấn xuống. Đèn LIGHTSYNC RGB cho phép tùy chỉnh ánh sáng theo sở thích. Bố cục vẫn phù hợp cho việc soạn thảo thường ngày nếu bạn ít dùng cụm phím số.</p>
<p><strong>Chọn kiểu kết nối theo thiết bị</strong><br>LIGHTSPEED 2,4 GHz dùng với đầu thu tương thích khi chơi trên máy tính. Bluetooth tiện để ghép với thiết bị khác, còn cáp USB phù hợp khi muốn sử dụng có dây hoặc sạc pin tại bàn.</p>'', N''{"Kiểu bàn phím":"Bàn phím cơ gaming tenkeyless (TKL)","Switch":"Logitech GX Brown tactile","Kết nối":"LIGHTSPEED 2,4 GHz, Bluetooth hoặc dây USB","Đèn nền":"LIGHTSYNC RGB","Cổng sạc":"USB-C","warranty_months":12,"demo":true}'', 3690000, NULL, 25, N''/images/products/logitech-g-pro-x.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(23, 4, N''TS-04-023'', N''Chuột Gaming Razer DeathAdder V3 Pro'', N''chuot-gaming-razer-deathadder-v3-pro-23'', N''Razer'', N''Chuột không dây siêu nhẹ 63g, cảm biến quang học Focus Pro 30K DPI.'', N''<p>Razer DeathAdder V3 Pro là chuột không dây công thái học cho tay phải. Khối lượng khoảng 63 g theo cấu hình trong danh mục giúp di chuyển chuột nhẹ hơn, đặc biệt với người chơi FPS thường vuốt chuột quãng dài trên bàn.</p>
<p><strong>Cảm biến và tinh chỉnh</strong><br>Cảm biến quang Focus Pro 30K hỗ trợ tối đa 30.000 DPI. Người dùng có thể chọn độ nhạy thấp để chỉnh tâm ngắm hoặc tăng độ nhạy khi cần di chuyển con trỏ nhanh. Mức tối đa là thông số cảm biến, còn thiết lập phù hợp phụ thuộc cách cầm và không gian di chuột.</p>
<p><strong>Kết nối và thời lượng pin</strong><br>Chuột hỗ trợ Razer HyperSpeed Wireless 2,4 GHz hoặc dùng dây USB. Razer công bố tối đa 90 giờ khi dùng ở tần số phản hồi 1.000 Hz. Thời lượng sẽ thay đổi theo cấu hình và mức sử dụng.</p>'', N''{"Kiểu chuột":"Chuột gaming công thái học cho tay phải","Cảm biến":"Razer Focus Pro 30K Optical Sensor","Độ nhạy tối đa":"30.000 DPI","Kết nối":"Razer HyperSpeed Wireless 2,4 GHz hoặc dây USB","Khối lượng":"Khoảng 63 g theo cấu hình sản phẩm","Thời lượng pin":"Tối đa 90 giờ ở tần số phản hồi 1.000 Hz","warranty_months":12,"demo":true}'', 3190000, NULL, 29, N''/images/products/razer-deathadder-v3.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126)),
(24, 4, N''TS-04-024'', N''Hub chuyển đổi Ugreen Revodok 7-in-1'', N''hub-chuyen-doi-ugreen-revodok-7-in-1-24'', N''Ugreen'', N''Bộ chia cổng USB-C xuất hình HDMI 4K 60Hz, sạc nhanh PD 100W, đầu đọc thẻ SD/TF.'', N''<p>UGREEN Revodok 7-in-1 dùng một cổng USB-C trên máy để nối màn hình, thiết bị USB, mạng dây và thẻ nhớ. Hub phù hợp cho laptop ít cổng hoặc bàn làm việc cần cắm nhiều phụ kiện. Khi đổi chỗ, có thể tháo cả cụm phụ kiện tại đầu cắm USB-C.</p>
<p><strong>Hình ảnh, mạng và dữ liệu</strong><br>Cổng HDMI 2.0 hỗ trợ tối đa 4K ở 60 Hz khi USB-C trên máy có hỗ trợ xuất hình phù hợp. Hai cổng USB-A 3.0 dùng cho thiết bị ngoại vi hoặc ổ lưu trữ. Cổng RJ45 hỗ trợ mạng Gigabit, còn khe SD và microSD tiện để chép ảnh từ máy ảnh hoặc thiết bị ghi hình.</p>
<p><strong>Vừa sử dụng vừa sạc</strong><br>Đầu vào USB-C Power Delivery nhận tối đa 100 W và có thể cấp cho thiết bị kết nối tối đa 95 W với bộ sạc và cáp thích hợp. Đây là cổng để cấp nguồn xuyên qua hub.</p>'', N''{"Kết nối máy chủ":"USB-C","Cổng xuất hình":"HDMI 2.0, tối đa 4K ở 60 Hz với máy tương thích","Cổng dữ liệu":"2 × USB-A 3.0, tối đa 5 Gbps","Cổng mạng":"RJ45 Gigabit Ethernet","Đầu đọc thẻ":"SD và microSD (TF)","Sạc xuyên qua":"USB-C PD đầu vào tối đa 100 W, cấp cho thiết bị tối đa 95 W","warranty_months":12,"demo":true}'', 890000, NULL, 55, N''/images/products/ugreen-hub-7in1.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(25, 5, N''TS-05-025'', N''Ổ cứng SSD di động Samsung T7 Shield 1TB'', N''o-cung-ssd-di-dong-samsung-t7-shield-1tb-25'', N''Samsung'', N''Ổ cứng SSD gắn ngoài chuẩn USB 3.2 Gen 2 tốc độ 1050MB/s, chống sốc IP65.'', N''<p>Samsung T7 Shield 1TB là SSD di động dùng để mang theo thư viện ảnh, video hoặc bản sao của các dự án đang làm. Có thể kết nối ổ với máy tính qua USB-C để chép các tệp lớn, chuyển dự án giữa hai máy hoặc mở tệp trực tiếp trên thiết bị tương thích.</p>
<p><strong>Tốc độ qua USB 3.2 Gen 2</strong><br>Hãng công bố tốc độ đọc tuần tự tối đa 1.050 MB/s và ghi tuần tự tối đa 1.000 MB/s. Để tận dụng tốc độ này, cổng USB và cáp cần hỗ trợ 10 Gbps. Nhiều tệp nhỏ, cổng đời cũ hoặc ổ đĩa nguồn chậm có thể làm tốc độ sao chép thấp hơn.</p>
<p><strong>Sử dụng khi di chuyển</strong><br>Vỏ bảo vệ đạt IP65 trong điều kiện thử nghiệm, hữu ích khi làm việc ở môi trường có bụi hoặc nước bắn. Nên ngắt kết nối an toàn trước khi rút cáp, đặc biệt ngay sau khi sao chép một lượng lớn dữ liệu.</p>'', N''{"Loại ổ":"SSD di động Samsung T7 Shield","Dung lượng":"1 TB","Giao tiếp":"USB 3.2 Gen 2 (USB-C, 10 Gbps)","Tốc độ đọc tuần tự":"Tối đa 1.050 MB/s","Tốc độ ghi tuần tự":"Tối đa 1.000 MB/s","Kháng bụi và nước":"IP65","warranty_months":12,"demo":true}'', 2890000, 2601000, 35, N''/images/products/samsung-t7-shield.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(26, 5, N''TS-05-026'', N''Thẻ nhớ SanDisk Extreme Pro 256GB'', N''the-nho-sandisk-extreme-pro-256gb-26'', N''SanDisk'', N''Thẻ nhớ microSDXC tốc độ đọc 200MB/s, chuẩn U3 V30 A2 quay video 4K UHD.'', N''<p>SanDisk Extreme Pro 256GB là thẻ microSDXC UHS-I phù hợp với camera hành trình, máy ảnh hoặc thiết bị khác hỗ trợ định dạng và dung lượng này. Dung lượng 256 GB tiện khi cần ghi nhiều ảnh và video trước khi chuyển tệp ra máy tính.</p>
<p><strong>Quay video và sao chép tệp</strong><br>Các chuẩn U3 và V30 phù hợp với thiết bị quay 4K UHD có yêu cầu tốc độ ghi tương ứng. Thẻ còn đạt chuẩn ứng dụng A2 trên thiết bị hỗ trợ. SanDisk công bố tốc độ đọc tối đa 200 MB/s và ghi tối đa 140 MB/s với đầu đọc tương thích.</p>
<p><strong>Kiểm tra tương thích trước khi dùng</strong><br>Máy ghi hình cần hỗ trợ microSDXC 256 GB. Tốc độ của đầu đọc phổ thông có thể thấp hơn mức quảng bố. Nên định dạng thẻ theo hướng dẫn của thiết bị sau khi đã sao lưu dữ liệu cần giữ.</p>'', N''{"Loại thẻ":"microSDXC UHS-I","Dung lượng":"256 GB","Tốc độ đọc":"Tối đa 200 MB/s với đầu đọc tương thích","Tốc độ ghi":"Tối đa 140 MB/s với đầu đọc tương thích","Chuẩn tốc độ":"Class 10, U3, V30, A2","Quay video":"Hỗ trợ 4K UHD","warranty_months":12,"demo":true}'', 790000, NULL, 49, N''/images/products/0d1d5a647091450a8a22fa64c3e5c20f.jpg'', 1, 0, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T19:22:14.0000000'', 126)),
(27, 6, N''TS-06-027'', N''Màn hình Dell UltraSharp U2723QE 27 inch 4K'', N''man-hinh-dell-ultrasharp-u2723qe-27-inch-4k-27'', N''Dell'', N''Màn hình đồ họa IPS Black 4K UHD, chuẩn màu 98% DCI-P3, cổng USB-C 90W.'', N''<p>Dell UltraSharp U2723QE là màn hình 27 inch độ phân giải 4K UHD dành cho công việc với nhiều cửa sổ, tài liệu hoặc hình ảnh. Mật độ điểm ảnh cao cho phép hiển thị chữ nhỏ và chi tiết ảnh rõ khi dùng thiết lập tỷ lệ hiển thị phù hợp.</p>
<p><strong>Tấm nền IPS Black và màu sắc</strong><br>Tấm nền có độ tương phản điển hình 2.000:1, với dải màu 100% sRGB, 100% Rec.709 và 98% DCI-P3 theo Dell. Các thông số này hữu ích khi làm việc với ảnh và video. Với công việc yêu cầu màu chính xác, có thể hiệu chỉnh màn hình theo không gian màu cần sử dụng.</p>
<p><strong>Kết nối cho bàn làm việc</strong><br>Màn hình có HDMI, DisplayPort 1.4 và USB-C. Khi laptop hỗ trợ xuất hình và nhận sạc qua USB-C, một cáp tương thích có thể mang tín hiệu hình ảnh và cấp nguồn tối đa 90 W. Màn hình hiển thị 3840 × 2160 ở 60 Hz.</p>'', N''{"Kích thước màn hình":"27 inch","Tấm nền":"IPS Black","Độ phân giải":"4K UHD (3840 × 2160) ở 60 Hz","Dải màu":"100% sRGB, 100% Rec.709, 98% DCI-P3","Độ tương phản":"2.000:1 (điển hình)","Cổng kết nối":"HDMI, DisplayPort 1.4, USB-C cấp nguồn tối đa 90 W, RJ45","warranty_months":24,"demo":true}'', 13490000, 12490000, 15, N''/images/products/dell-u2723qe.jpg'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(28, 7, N''TS-07-028'', N''Apple Mac Mini M2 8GB 256GB'', N''apple-mac-mini-m2-8gb-256gb-28'', N''Apple'', N''Máy tính để bàn nhỏ gọn chip Apple M2, 8 nhân CPU, 10 nhân GPU, Wi-Fi 6E.'', N''<p>Mac mini M2 là máy tính để bàn nhỏ gọn dành cho bàn làm việc có sẵn màn hình, bàn phím và chuột. Chip Apple M2 với CPU 8 nhân và GPU 10 nhân phù hợp cho công việc văn phòng, học tập và xử lý ảnh hoặc video ở mức cơ bản.</p>
<p><strong>Cấu hình 8 GB và 256 GB</strong><br>Bộ nhớ hợp nhất 8 GB phù hợp với các tác vụ thông thường. SSD 256 GB dành cho hệ thống, ứng dụng và tệp thường dùng. Với bộ ảnh lớn hoặc nhiều video, có thể lưu dự án trên SSD ngoài để có thêm chỗ trống cho ổ trong.</p>
<p><strong>Cổng và mạng</strong><br>Hai cổng Thunderbolt 4 dùng cho màn hình, hub hoặc thiết bị lưu trữ tương thích. Máy còn có HDMI, USB-A và Ethernet, thuận tiện khi nối phụ kiện đang dùng. Wi-Fi 6E và Bluetooth 5.3 phục vụ các thiết bị không dây tương thích.</p>'', N''{"Bộ xử lý":"Apple M2, CPU 8 nhân","Đồ họa":"GPU Apple 10 nhân","Bộ nhớ RAM":"8 GB bộ nhớ hợp nhất","Ổ lưu trữ":"SSD 256 GB","Kết nối không dây":"Wi-Fi 6E, Bluetooth 5.3","Cổng kết nối":"2 × Thunderbolt 4, 2 × USB-A, HDMI, Ethernet, jack 3,5 mm","warranty_months":12,"demo":true}'', 14990000, NULL, 12, N''/images/products/mac-mini-m2.jpg'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(29, 8, N''TS-08-029'', N''Router Wi-Fi 6 ASUS RT-AX57 AX3000'', N''router-wi-fi-6-asus-rt-ax57-ax3000-29'', N''ASUS'', N''Bộ phát Wi-Fi 6 băng tần kép tốc độ 3000Mbps, hỗ trợ AiMesh và bảo mật AiProtection.'', N''<p>ASUS RT-AX57 là bộ định tuyến Wi-Fi 6 băng tần kép để phân phối mạng trong nhà hoặc văn phòng nhỏ. Băng 2,4 GHz hỗ trợ tốc độ liên kết tối đa 574 Mbps. Băng 5 GHz hỗ trợ tối đa 2.402 Mbps khi thiết bị và cấu hình phù hợp, gồm tùy chọn kênh 160 MHz.</p>
<p><strong>Kết nối có dây và mở rộng vùng phủ</strong><br>Một cổng WAN Gigabit nhận kết nối từ thiết bị của nhà mạng. Bốn cổng LAN Gigabit có thể nối máy tính, TV hoặc thiết bị cần mạng có dây. AiMesh cho phép kết hợp với bộ định tuyến ASUS tương thích để mở rộng vùng phủ ở những khu vực tín hiệu yếu.</p>
<p><strong>Thiết lập và bảo mật</strong><br>Router hỗ trợ AiProtection Classic và WPA3-Personal. Tốc độ Wi-Fi thực tế phụ thuộc gói Internet, thiết bị kết nối, khoảng cách và vật cản. Ưu tiên đặt router ở vị trí thoáng và gần khu vực sử dụng nhiều.</p>'', N''{"Chuẩn Wi-Fi":"Wi-Fi 6 (802.11ax) băng tần kép, AX3000","Băng tần 2,4 GHz":"Tối đa 574 Mbps","Băng tần 5 GHz":"Tối đa 2.402 Mbps, hỗ trợ kênh 160 MHz","Cổng mạng":"1 × WAN Gigabit, 4 × LAN Gigabit","Ăng-ten":"4 ăng-ten ngoài","Mạng lưới và bảo mật":"ASUS AiMesh, AiProtection Classic, WPA3-Personal","warranty_months":24,"demo":true}'', 1890000, NULL, 30, N''/images/products/asus-rt-ax57.jpg'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126)),
(30, 9, N''TS-09-030'', N''Apple Watch Series 10 GPS 42mm'', N''apple-watch-series-10-gps-42mm-30'', N''Apple'', N''Đồng hồ thông minh màn hình OLED góc rộng siêu mỏng, đo nhịp tim và theo dõi giấc ngủ.'', N''<p>Apple Watch Series 10 bản GPS 42 mm dành cho người muốn xem thông báo, theo dõi vận động và ghi lại dữ liệu sức khỏe ngay trên cổ tay. Màn hình OLED góc rộng luôn bật cho phép liếc xem thời gian hoặc thông tin bài tập. Vỏ 42 mm phù hợp nếu thích kích cỡ gọn hơn trong dòng Series 10.</p>
<p><strong>Theo dõi luyện tập và sinh hoạt</strong><br>Chip S10 xử lý giao diện và các ứng dụng đồng hồ. GPS tích hợp giúp ghi lộ trình tập ngoài trời. Các tính năng theo dõi nhịp tim và giấc ngủ cho phép xem lại xu hướng khi dùng đồng hồ đều đặn.</p>
<p><strong>Sử dụng hằng ngày</strong><br>Apple công bố tối đa 18 giờ ở chế độ dùng thông thường. Thiết bị đạt chuẩn kháng bụi IP6X và kháng nước 50 m trong điều kiện thử nghiệm. Bản GPS phối hợp với iPhone tương thích để sử dụng thông báo và những tính năng cần kết nối.</p>'', N''{"Phiên bản":"GPS, kích cỡ vỏ 42 mm","Bộ xử lý":"Apple S10 SiP","Màn hình":"OLED LTPO3 góc rộng, luôn bật, 374 × 446, tối đa 2.000 nit","Thời lượng pin":"Tối đa 18 giờ sử dụng thông thường theo Apple","Định vị":"GPS tích hợp","Tính năng sức khỏe":"Theo dõi nhịp tim và giấc ngủ","Kháng bụi và nước":"IP6X, chuẩn kháng nước 50 m","warranty_months":12,"demo":true}'', 10990000, 9990000, 20, N''/images/products/apple-watch-s10.jpg'', 0, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:26:26.0000000'', 126));
SET IDENTITY_INSERT [dbo].[products] OFF;
DBCC CHECKIDENT (N''dbo.products'', RESEED, 30) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.cart_items (5 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[cart_items] ON;
INSERT INTO [dbo].[cart_items] ([id], [user_id], [product_id], [quantity], [created_at], [updated_at]) VALUES
(3, 3, 14, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(4, 4, 21, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(5, 5, 25, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(6, 6, 30, 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(13, 2, 15, 1, CONVERT(datetime2(7), ''2026-11-25T19:34:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T19:34:37.0000000'', 126));
SET IDENTITY_INSERT [dbo].[cart_items] OFF;
DBCC CHECKIDENT (N''dbo.cart_items'', RESEED, 13) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.orders (26 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[orders] ON;
INSERT INTO [dbo].[orders] ([id], [order_code], [user_id], [receiver_name], [receiver_phone], [shipping_address], [subtotal], [discount_amount], [shipping_fee], [total_amount], [coupon_id], [coupon_code_snapshot], [payment_method], [payment_status], [status], [created_at], [updated_at], [completed_at], [canceled_at]) VALUES
(1, N''TS-202611-0001'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''123 Nguyễn Huệ, Quận 1, TP.HCM'', 27990000, 500000, 0, 27490000, 1, N''TECH10'', N''COD'', N''unpaid'', 6, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:50.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-25T17:59:50.0000000'', 126)),
(2, N''TS-202611-0002'', 3, N''Khách Hàng Mẫu 02'', N''0909100002'', N''45 Lê Lợi, Quận 1, TP.HCM'', 3380000, 0, 30000, 3410000, NULL, NULL, N''VNPAY'', N''pending'', 1, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), NULL, NULL),
(3, N''TS-202611-0003'', 4, N''Khách Hàng Mẫu 03'', N''0909100003'', N''78 Trần Hưng Đạo, Quận 5, TP.HCM'', 5790000, 100000, 30000, 5720000, 4, N''PHONE100'', N''MOMO'', N''paid'', 5, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:22.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:22.0000000'', 126), NULL),
(4, N''TS-202611-0004'', 5, N''Khách Hàng Mẫu 04'', N''0909100004'', N''12 Hai Bà Trưng, Quận 3, TP.HCM'', 29990000, 500000, 0, 29490000, 9, N''MOBILE8'', N''VNPAY'', N''paid'', 2, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), NULL, NULL),
(5, N''TS-202611-0005'', 6, N''Khách Hàng Mẫu 05'', N''0909100005'', N''90 Võ Văn Tần, Quận 3, TP.HCM'', 3651000, 200000, 0, 3451000, 7, N''TECH15'', N''COD'', N''unpaid'', 2, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), NULL, NULL),
(6, N''TS-202611-0006'', 7, N''Khách Hàng Mẫu 06'', N''0909100006'', N''55 Cách Mạng Tháng 8, Quận 10, TP.HCM'', 12490000, 500000, 0, 11990000, 1, N''TECH10'', N''MOMO'', N''paid'', 5, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:59.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:59.0000000'', 126), NULL),
(7, N''TS-202611-0007'', 8, N''Khách Hàng Mẫu 07'', N''0909100007'', N''210 Điện Biên Phủ, Bình Thạnh, TP.HCM'', 34990000, 1000000, 0, 33990000, 3, N''LAPTOP5'', N''VNPAY'', N''paid'', 3, CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), NULL, NULL),
(8, N''TS-202611-0008'', 9, N''Khách Hàng Mẫu 08'', N''0909100008'', N''34 Phan Xích Long, Phú Nhuận, TP.HCM'', 7990000, 500000, 0, 7490000, 1, N''TECH10'', N''COD'', N''unpaid'', 3, CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), NULL, NULL),
(9, N''TS-202611-0009'', 10, N''Khách Hàng Mẫu 09'', N''0909100009'', N''88 Nguyễn Văn Trỗi, Phú Nhuận, TP.HCM'', 4181000, 30000, 30000, 4181000, 8, N''STORAGE30'', N''MOMO'', N''paid'', 3, CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126), NULL, NULL),
(10, N''TS-202611-0010'', 11, N''Khách Hàng Mẫu 10'', N''0909100010'', N''15 Lê Duẩn, Quận 1, TP.HCM'', 32990000, 1000000, 0, 31990000, 3, N''LAPTOP5'', N''VNPAY'', N''paid'', 4, CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), NULL, NULL),
(11, N''TS-202611-0011'', 12, N''Khách Hàng Mẫu 11'', N''0909100011'', N''67 Pasteur, Quận 3, TP.HCM'', 4490000, 50000, 30000, 4470000, 2, N''WELCOME50'', N''COD'', N''paid'', 4, CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), NULL, NULL),
(12, N''TS-202611-0012'', 13, N''Khách Hàng Mẫu 12'', N''0909100012'', N''102 Nguyễn Thị Minh Khai, Quận 1, TP.HCM'', 9990000, 500000, 0, 9490000, 1, N''TECH10'', N''MOMO'', N''paid'', 4, CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), NULL, NULL),
(13, N''TS-202611-0013'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''123 Nguyễn Huệ, Quận 1, TP.HCM'', 7380000, 200000, 0, 7180000, 7, N''TECH15'', N''VNPAY'', N''paid'', 5, CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-13T08:59:23.0000000'', 126), NULL),
(14, N''TS-202611-0014'', 3, N''Khách Hàng Mẫu 02'', N''0909100002'', N''45 Lê Lợi, Quận 1, TP.HCM'', 31941000, 1000000, 0, 30941000, 3, N''LAPTOP5'', N''MOMO'', N''paid'', 5, CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-15T08:59:23.0000000'', 126), NULL),
(15, N''TS-202611-0015'', 4, N''Khách Hàng Mẫu 03'', N''0909100003'', N''78 Trần Hưng Đạo, Quận 5, TP.HCM'', 23081000, 500000, 0, 22581000, 9, N''MOBILE8'', N''COD'', N''paid'', 5, CONVERT(datetime2(7), ''2026-11-13T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-13T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126), NULL),
(16, N''TS-202611-0016'', 14, N''Khách Hàng Mẫu 13'', N''0909100013'', N''19 Hoàng Diệu, Quận 4, TP.HCM'', 41990000, 0, 0, 41990000, NULL, NULL, N''COD'', N''unpaid'', 6, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126)),
(17, N''TS-202611-0017'', 15, N''Khách Hàng Mẫu 14'', N''0909100014'', N''44 Tôn Đức Thắng, Quận 1, TP.HCM'', 1971000, 100000, 30000, 1901000, 6, N''NOV20'', N''VNPAY'', N''failed'', 6, CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126)),
(18, N''TS-202611-0018'', 16, N''Khách Hàng Mẫu 15'', N''0909100015'', N''99 An Dương Vương, Quận 5, TP.HCM'', 1890000, 20000, 30000, 1900000, 10, N''DEMO20K'', N''MOMO'', N''failed'', 6, CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126)),
(19, N''TS-202611-0019'', 5, N''Khách Hàng Mẫu 04'', N''0909100004'', N''12 Hai Bà Trưng, Quận 3, TP.HCM'', 8490000, 500000, 0, 7990000, 1, N''TECH10'', N''VNPAY'', N''paid'', 7, CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126), NULL, NULL),
(20, N''TS-202611-0020'', 6, N''Khách Hàng Mẫu 05'', N''0909100005'', N''90 Võ Văn Tần, Quận 3, TP.HCM'', 3690000, 200000, 0, 3490000, 7, N''TECH15'', N''COD'', N''paid'', 7, CONVERT(datetime2(7), ''2026-11-15T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-15T08:59:23.0000000'', 126), NULL, NULL),
(21, N''TS-202611-0021'', 7, N''Khách Hàng Mẫu 06'', N''0909100006'', N''55 Cách Mạng Tháng 8, Quận 10, TP.HCM'', 14990000, 500000, 0, 14490000, 1, N''TECH10'', N''MOMO'', N''paid'', 7, CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126), NULL, NULL),
(22, N''ORD2611251139116120d2df0ce22'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''qưẻtyuighuyi8iu'', 6331000, 0, 0, 6331000, NULL, NULL, N''COD'', N''unpaid'', 6, CONVERT(datetime2(7), ''2026-11-25T11:39:12.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:59:07.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-25T17:59:07.0000000'', 126)),
(23, N''ORD261125114221476d5b228de8c'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''Kiểm tra sản phẩm và thông tin nhận hàng trước khi xác nhận'', 2061000, 206100, 0, 1854900, 1, N''TECH10'', N''COD'', N''unpaid'', 6, CONVERT(datetime2(7), ''2026-11-25T11:42:21.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T17:58:59.0000000'', 126), NULL, CONVERT(datetime2(7), ''2026-11-25T17:58:59.0000000'', 126)),
(24, N''ORD261125183009879a8802dafbb'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''58/6 Võ Văn Hát, P, Long Trường, Hồ Chí Minh 71300, Vietnam'', 4780000, 0, 0, 4780000, NULL, NULL, N''COD'', N''unpaid'', 1, CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126), NULL, NULL),
(25, N''ORD261125192004823638fc5f9f8'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''306 Võ Văn Hát, Long Trường, Hồ Chí Minh, Vietnam'', 1971000, 0, 0, 1971000, NULL, NULL, N''COD'', N''unpaid'', 1, CONVERT(datetime2(7), ''2026-11-25T19:20:05.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T19:20:05.0000000'', 126), NULL, NULL),
(26, N''ORD2611251922138765b07a98c74'', 2, N''Khách Hàng Mẫu 01'', N''0909100001'', N''306 Võ Văn Hát, Long Trường, Hồ Chí Minh, Vietnam'', 790000, 0, 0, 790000, NULL, NULL, N''COD'', N''unpaid'', 1, CONVERT(datetime2(7), ''2026-11-25T19:22:14.0000000'', 126), CONVERT(datetime2(7), ''2026-11-25T19:22:14.0000000'', 126), NULL, NULL);
SET IDENTITY_INSERT [dbo].[orders] OFF;
DBCC CHECKIDENT (N''dbo.orders'', RESEED, 26) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.order_items (34 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[order_items] ON;
INSERT INTO [dbo].[order_items] ([id], [order_id], [product_id], [product_name], [sku_snapshot], [quantity], [original_unit_price], [unit_price], [line_total], [created_at]) VALUES
(1, 1, 1, N''MacBook Air M3 13 inch 256GB'', N''TS-01-001'', 1, 27990000, 27990000, 27990000, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(2, 2, 19, N''Chuột không dây Logitech MX Master 3S'', N''TS-04-019'', 1, 2490000, 2490000, 2490000, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(3, 2, 24, N''Hub chuyển đổi Ugreen Revodok 7-in-1'', N''TS-04-024'', 1, 890000, 890000, 890000, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(4, 3, 14, N''Apple AirPods Pro 2 USB-C'', N''TS-03-014'', 1, 5790000, 5790000, 5790000, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(5, 4, 8, N''Samsung Galaxy S24 Ultra 256GB'', N''TS-02-008'', 1, 29990000, 29990000, 29990000, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(6, 5, 20, N''Bàn phím cơ Keychron K2 Pro'', N''TS-04-020'', 1, 2290000, 2061000, 2061000, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(7, 5, 21, N''Sạc nhanh Anker Prime 100W GaN'', N''TS-04-021'', 1, 1590000, 1590000, 1590000, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(8, 6, 27, N''Màn hình Dell UltraSharp U2723QE 27 inch 4K'', N''TS-06-027'', 1, 13490000, 12490000, 12490000, CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(9, 7, 7, N''iPhone 16 Pro Max 256GB'', N''TS-02-007'', 1, 34990000, 34990000, 34990000, CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126)),
(10, 8, 13, N''Tai nghe Sony WH-1000XM5'', N''TS-03-013'', 1, 7990000, 7990000, 7990000, CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126)),
(11, 9, 25, N''Ổ cứng SSD di động Samsung T7 Shield 1TB'', N''TS-05-025'', 1, 2890000, 2601000, 2601000, CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126)),
(12, 9, 26, N''Thẻ nhớ SanDisk Extreme Pro 256GB'', N''TS-05-026'', 2, 790000, 790000, 1580000, CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126)),
(13, 10, 2, N''Dell XPS 13 9340 Core Ultra 7'', N''TS-01-002'', 1, 32990000, 32990000, 32990000, CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126)),
(14, 11, 17, N''Samsung Galaxy Buds3 Pro'', N''TS-03-017'', 1, 4490000, 4490000, 4490000, CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126)),
(15, 12, 30, N''Apple Watch Series 10 GPS 42mm'', N''TS-09-030'', 1, 10990000, 9990000, 9990000, CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126)),
(16, 13, 14, N''Apple AirPods Pro 2 USB-C'', N''TS-03-014'', 1, 5790000, 5790000, 5790000, CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126)),
(17, 13, 21, N''Sạc nhanh Anker Prime 100W GaN'', N''TS-04-021'', 1, 1590000, 1590000, 1590000, CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126)),
(18, 14, 5, N''HP Spectre x360 14 OLED'', N''TS-01-005'', 1, 35490000, 31941000, 31941000, CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126)),
(19, 15, 10, N''OPPO Find X7 Ultra 256GB'', N''TS-02-010'', 1, 21990000, 19791000, 19791000, CONVERT(datetime2(7), ''2026-11-13T08:59:23.0000000'', 126)),
(20, 15, 18, N''Marshall Major IV Bluetooth'', N''TS-03-018'', 1, 3290000, 3290000, 3290000, CONVERT(datetime2(7), ''2026-11-13T08:59:23.0000000'', 126)),
(21, 16, 3, N''ASUS ROG Zephyrus G14 OLED'', N''TS-01-003'', 1, 41990000, 41990000, 41990000, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126)),
(22, 17, 15, N''Tai nghe JBL Tune 770NC'', N''TS-03-015'', 1, 2190000, 1971000, 1971000, CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126)),
(23, 18, 29, N''Router Wi-Fi 6 ASUS RT-AX57 AX3000'', N''TS-08-029'', 1, 1890000, 1890000, 1890000, CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126)),
(24, 19, 16, N''Bose QuietComfort Ultra Headphones'', N''TS-03-016'', 1, 8490000, 8490000, 8490000, CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126)),
(25, 20, 22, N''Bàn phím cơ Logitech G Pro X TKL'', N''TS-04-022'', 1, 3690000, 3690000, 3690000, CONVERT(datetime2(7), ''2026-11-15T08:59:23.0000000'', 126)),
(26, 21, 28, N''Apple Mac Mini M2 8GB 256GB'', N''TS-07-028'', 1, 14990000, 14990000, 14990000, CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126)),
(27, 22, 19, N''Chuột không dây Logitech MX Master 3S'', N''TS-04-019'', 1, 2490000, 2490000, 2490000, CONVERT(datetime2(7), ''2026-11-25T11:39:12.0000000'', 126)),
(28, 22, 24, N''Hub chuyển đổi Ugreen Revodok 7-in-1'', N''TS-04-024'', 2, 890000, 890000, 1780000, CONVERT(datetime2(7), ''2026-11-25T11:39:12.0000000'', 126)),
(29, 22, 20, N''Bàn phím cơ Keychron K2 Pro'', N''TS-04-020'', 1, 2290000, 2061000, 2061000, CONVERT(datetime2(7), ''2026-11-25T11:39:12.0000000'', 126)),
(30, 23, 20, N''Bàn phím cơ Keychron K2 Pro'', N''TS-04-020'', 1, 2290000, 2061000, 2061000, CONVERT(datetime2(7), ''2026-11-25T11:42:22.0000000'', 126)),
(31, 24, 21, N''Sạc nhanh Anker Prime 100W GaN'', N''TS-04-021'', 1, 1590000, 1590000, 1590000, CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126)),
(32, 24, 23, N''Chuột Gaming Razer DeathAdder V3 Pro'', N''TS-04-023'', 1, 3190000, 3190000, 3190000, CONVERT(datetime2(7), ''2026-11-25T18:30:10.0000000'', 126)),
(33, 25, 15, N''Tai nghe JBL Tune 770NC'', N''TS-03-015'', 1, 2190000, 1971000, 1971000, CONVERT(datetime2(7), ''2026-11-25T19:20:05.0000000'', 126)),
(34, 26, 26, N''Thẻ nhớ SanDisk Extreme Pro 256GB'', N''TS-05-026'', 1, 790000, 790000, 790000, CONVERT(datetime2(7), ''2026-11-25T19:22:14.0000000'', 126));
SET IDENTITY_INSERT [dbo].[order_items] OFF;
DBCC CHECKIDENT (N''dbo.order_items'', RESEED, 34) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.reviews (5 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[reviews] ON;
INSERT INTO [dbo].[reviews] ([id], [user_id], [product_id], [order_item_id], [rating], [comment], [is_visible], [is_deleted], [created_at], [updated_at]) VALUES
(1, 2, 14, 16, 5, N''Tai nghe chống ồn cực kỳ tốt, đóng gói cẩn thận, giao hàng nhanh.'', 1, 0, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126)),
(2, 2, 21, 17, 5, N''Sạc nhỏ gọn, cắm cùng lúc laptop và điện thoại rất ổn định.'', 1, 0, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126)),
(3, 3, 5, 18, 5, N''Laptop mỏng nhẹ, màn hình OLED hiển thị sắc nét, đúng mô tả.'', 1, 0, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126)),
(4, 4, 10, 19, 4, N''Camera chụp đẹp, pin trâu, sạc siêu nhanh.'', 1, 0, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126)),
(5, 4, 18, 20, 5, N''Tai nghe thiết kế đẹp, chất âm ấm, pin dùng cả tuần chưa hết.'', 1, 0, CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-17T08:59:23.0000000'', 126));
SET IDENTITY_INSERT [dbo].[reviews] OFF;
DBCC CHECKIDENT (N''dbo.reviews'', RESEED, 5) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.payments (14 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[payments] ON;
INSERT INTO [dbo].[payments] ([id], [order_id], [provider], [amount], [status], [gateway_request_id], [gateway_transaction_id], [paid_at], [created_at], [updated_at]) VALUES
(1, 2, N''VNPAY'', 3410000, N''pending'', N''VNPAY-REQ-0002'', NULL, NULL, CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(2, 3, N''MOMO'', 5720000, N''success'', N''MOMO-REQ-0003'', N''MOMO-TX-0003'', CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-24T08:59:23.0000000'', 126)),
(3, 4, N''VNPAY'', 29490000, N''success'', N''VNPAY-REQ-0004'', N''VNPAY-TX-0004'', CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(4, 6, N''MOMO'', 11990000, N''success'', N''MOMO-REQ-0006'', N''MOMO-TX-0006'', CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-23T08:59:23.0000000'', 126)),
(5, 7, N''VNPAY'', 33990000, N''success'', N''VNPAY-REQ-0007'', N''VNPAY-TX-0007'', CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-21T08:59:23.0000000'', 126)),
(6, 9, N''MOMO'', 4181000, N''success'', N''MOMO-REQ-0009'', N''MOMO-TX-0009'', CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-22T08:59:23.0000000'', 126)),
(7, 10, N''VNPAY'', 31990000, N''success'', N''VNPAY-REQ-0010'', N''VNPAY-TX-0010'', CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126)),
(8, 12, N''MOMO'', 9490000, N''success'', N''MOMO-REQ-0012'', N''MOMO-TX-0012'', CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-20T08:59:23.0000000'', 126)),
(9, 13, N''VNPAY'', 7180000, N''success'', N''VNPAY-REQ-0013'', N''VNPAY-TX-0013'', CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-10T08:59:23.0000000'', 126)),
(10, 14, N''MOMO'', 30941000, N''success'', N''MOMO-REQ-0014'', N''MOMO-TX-0014'', CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-11T08:59:23.0000000'', 126)),
(11, 17, N''VNPAY'', 1901000, N''failed'', N''VNPAY-REQ-0017'', NULL, NULL, CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-18T08:59:23.0000000'', 126)),
(12, 18, N''MOMO'', 1900000, N''failed'', N''MOMO-REQ-0018'', NULL, NULL, CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-19T08:59:23.0000000'', 126)),
(13, 19, N''VNPAY'', 7990000, N''success'', N''VNPAY-REQ-0019'', N''VNPAY-TX-0019'', CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-14T08:59:23.0000000'', 126)),
(14, 21, N''MOMO'', 14490000, N''success'', N''MOMO-REQ-0021'', N''MOMO-TX-0021'', CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126), CONVERT(datetime2(7), ''2026-11-16T08:59:23.0000000'', 126));
SET IDENTITY_INSERT [dbo].[payments] OFF;
DBCC CHECKIDENT (N''dbo.payments'', RESEED, 14) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    -- Dữ liệu dbo.product_images (90 dòng)
    SET @Batch = N'SET IDENTITY_INSERT [dbo].[product_images] ON;
INSERT INTO [dbo].[product_images] ([id], [product_id], [image_url], [sort_order], [created_at]) VALUES
(1, 1, N''/images/products/view-ts-01-001-1-00da8004.png'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(2, 1, N''/images/products/view-ts-01-001-2-31970f69.png'', 2, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(3, 7, N''/images/products/view-ts-02-007-1-9fc9daa9.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(4, 7, N''/images/products/view-ts-02-007-2-b68a7805.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(5, 8, N''/images/products/view-ts-02-008-1-45f4103e.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(6, 13, N''/images/products/sony-wh1000xm5-gallery-1.png'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(7, 14, N''/images/products/view-ts-03-014-1-4664207a.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(8, 19, N''/images/products/view-ts-04-019-1-5115a0ab.png'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(9, 27, N''/images/products/view-ts-06-027-1-b5666931.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(10, 30, N''/images/products/view-ts-09-030-1-b898341a.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T08:59:23.0000000'', 126)),
(11, 1, N''/images/products/view-ts-01-001-3-520dd6a1.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(12, 2, N''/images/products/dell-xps-13-gallery-3.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(13, 2, N''/images/products/view-ts-01-002-2-6d89823a.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(14, 2, N''/images/products/view-ts-01-002-3-b0244bc9.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(15, 3, N''/images/products/view-ts-01-003-1-6b89d361.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(16, 3, N''/images/products/view-ts-01-003-2-7d41c274.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(17, 3, N''/images/products/view-ts-01-003-3-3410d094.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(18, 4, N''/images/products/view-ts-01-004-1-54d2a913.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(19, 4, N''/images/products/view-ts-01-004-2-438ba87f.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(20, 4, N''/images/products/view-ts-01-004-3-389196a9.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(21, 5, N''/images/products/hp-spectre-x360-gallery-1.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(22, 5, N''/images/products/view-ts-01-005-2-23a70a0e.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(23, 5, N''/images/products/view-ts-01-005-3-0f21df75.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(24, 6, N''/images/products/view-ts-01-006-1-ad268625.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(25, 6, N''/images/products/view-ts-01-006-2-cc49271e.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(26, 6, N''/images/products/view-ts-01-006-3-23e6d00e.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(27, 7, N''/images/products/view-ts-02-007-3-3af1b602.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(28, 8, N''/images/products/view-ts-02-008-2-b875cab6.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(29, 8, N''/images/products/view-ts-02-008-3-4b834f06.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(30, 9, N''/images/products/view-ts-02-009-1-b49c4980.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(31, 9, N''/images/products/view-ts-02-009-2-f297d34f.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(32, 9, N''/images/products/view-ts-02-009-3-226a9550.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(33, 10, N''/images/products/view-ts-02-010-1-15f5f46b.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(34, 10, N''/images/products/view-ts-02-010-2-cc0ce49c.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(35, 10, N''/images/products/view-ts-02-010-3-f2eee656.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(36, 11, N''/images/products/view-ts-02-011-1-4fa197f7.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(37, 11, N''/images/products/view-ts-02-011-2-f1b5804d.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(38, 11, N''/images/products/view-ts-02-011-3-8e6b3839.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(39, 12, N''/images/products/view-ts-02-012-1-dc4beeef.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(40, 12, N''/images/products/iphone-15-gallery-2.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(41, 12, N''/images/products/view-ts-02-012-3-7cc2a734.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(42, 13, N''/images/products/sony-wh1000xm5-gallery-2.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(43, 13, N''/images/products/sony-wh1000xm5-gallery-3.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(44, 14, N''/images/products/view-ts-03-014-2-b303c896.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(45, 14, N''/images/products/view-ts-03-014-3-1f11087f.webp'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(46, 15, N''/images/products/view-ts-03-015-1-e5ba3c6f.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(47, 15, N''/images/products/view-ts-03-015-2-5779d9fc.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(48, 15, N''/images/products/view-ts-03-015-3-ae07a9f2.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(49, 16, N''/images/products/view-ts-03-016-1-d32a38a4.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(50, 16, N''/images/products/view-ts-03-016-2-b0cf8ad1.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(51, 16, N''/images/products/view-ts-03-016-3-37685a8f.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(52, 17, N''/images/products/view-ts-03-017-1-5a4041fa.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(53, 17, N''/images/products/view-ts-03-017-2-e96ef392.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(54, 17, N''/images/products/view-ts-03-017-3-7b258b0b.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(55, 18, N''/images/products/view-ts-03-018-1-c5efaee5.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(56, 18, N''/images/products/view-ts-03-018-2-586fb407.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(57, 18, N''/images/products/view-ts-03-018-3-946e2985.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(58, 19, N''/images/products/view-ts-04-019-2-94c30eda.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(59, 19, N''/images/products/view-ts-04-019-3-267c3cfc.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(60, 20, N''/images/products/keychron-k2-pro-gallery-1.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(61, 20, N''/images/products/keychron-k2-pro-gallery-3.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(62, 20, N''/images/products/keychron-k2-pro-gallery-2.webp'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(63, 21, N''/images/products/anker-prime-100w-gallery-1.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(64, 21, N''/images/products/anker-prime-100w-gallery-2.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(65, 21, N''/images/products/anker-prime-100w-gallery-3.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(66, 22, N''/images/products/view-ts-04-022-1-79a41a33.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(67, 22, N''/images/products/logitech-g-pro-x-gallery-1.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(68, 22, N''/images/products/logitech-g-pro-x-gallery-3.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(69, 23, N''/images/products/view-ts-04-023-1-31fe6507.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(70, 23, N''/images/products/razer-deathadder-v3-gallery-3.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(71, 23, N''/images/products/razer-deathadder-v3-gallery-1.webp'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(72, 24, N''/images/products/ugreen-hub-7in1-gallery-3.webp'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(73, 24, N''/images/products/ugreen-hub-7in1-gallery-2.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(74, 24, N''/images/products/ugreen-hub-7in1-gallery-1.webp'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(75, 25, N''/images/products/samsung-t7-shield-gallery-3.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(76, 25, N''/images/products/samsung-t7-shield-gallery-1.webp'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(77, 25, N''/images/products/samsung-t7-shield-gallery-2.png'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(78, 26, N''/images/products/sandisk-256gb-gallery-2.png'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(79, 26, N''/images/products/sandisk-256gb-gallery-3.png'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(80, 26, N''/images/products/view-ts-05-026-3-674ad615.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(81, 27, N''/images/products/view-ts-06-027-2-1a129eb8.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(82, 27, N''/images/products/view-ts-06-027-3-6e776f29.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(83, 28, N''/images/products/view-ts-07-028-1-0db76399.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(84, 28, N''/images/products/view-ts-07-028-2-34bed036.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(85, 28, N''/images/products/view-ts-07-028-3-1241afe6.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(86, 29, N''/images/products/view-ts-08-029-1-a60596cf.jpg'', 1, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(87, 29, N''/images/products/view-ts-08-029-2-a983d2e8.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(88, 29, N''/images/products/view-ts-08-029-3-a7342698.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(89, 30, N''/images/products/view-ts-09-030-2-ea391440.jpg'', 2, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126)),
(90, 30, N''/images/products/view-ts-09-030-3-1141b567.jpg'', 3, CONVERT(datetime2(7), ''2026-11-25T18:55:06.0000000'', 126));
SET IDENTITY_INSERT [dbo].[product_images] OFF;
DBCC CHECKIDENT (N''dbo.product_images'', RESEED, 90) WITH NO_INFOMSGS;';
    EXEC @RunInDatabase @Batch;

    COMMIT TRANSACTION;
    PRINT N'Đã nhập 240 dòng dữ liệu vào ' + QUOTENAME(@DatabaseName) + N'.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
