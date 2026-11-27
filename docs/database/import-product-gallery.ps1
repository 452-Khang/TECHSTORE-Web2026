[CmdletBinding()]
param(
    [string]$ServerInstance = '(localdb)\MSSQLLocalDB',
    [string]$Database = 'TechStore_10Bang_7TrangThai_V2'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$manifestPath = Join-Path $repo 'docs/assets/product-gallery-sources.json'
$manifestJson = Get-Content -LiteralPath $manifestPath -Encoding utf8 -Raw
$manifest = ConvertFrom-Json -InputObject $manifestJson
$imageRoot = Join-Path $repo 'BackendApi/wwwroot/images/products'

foreach ($image in $manifest.images) {
    if ($image.imagePath -notmatch '^/images/products/([a-z0-9][a-z0-9-]*\.(?:jpg|png|webp))$') {
        throw "Invalid image path in the manifest: $($image.imagePath)"
    }
    $file = Join-Path $imageRoot $Matches[1]
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $image.sha256) {
        throw "Image content does not match the manifest: $file"
    }
}

$sql = @'
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

IF COL_LENGTH('dbo.products', 'sku') IS NULL
   OR COL_LENGTH('dbo.product_images', 'image_url') IS NULL
   OR COL_LENGTH('dbo.product_images', 'sort_order') IS NULL
    THROW 50001, 'The target database must use the TechStore V2 product image schema.', 1;

DECLARE @manifest table (
    sku nvarchar(50) NOT NULL,
    product_name nvarchar(200) NOT NULL,
    sort_order int NOT NULL,
    image_url nvarchar(500) NOT NULL,
    PRIMARY KEY (sku, sort_order)
);
INSERT @manifest (sku, product_name, sort_order, image_url)
SELECT sku, product_name, sort_order, image_url
FROM OPENJSON(@manifestJson, '$.images') WITH (
    sku nvarchar(50) '$.sku',
    product_name nvarchar(200) '$.name',
    sort_order int '$.position',
    image_url nvarchar(500) '$.imagePath'
);

IF NOT EXISTS (SELECT 1 FROM @manifest)
   OR EXISTS (
       SELECT 1 FROM @manifest GROUP BY sku
       HAVING COUNT(*) <> 3 OR COUNT(DISTINCT product_name) <> 1
           OR COUNT(DISTINCT image_url) <> 3 OR MIN(sort_order) <> 1 OR MAX(sort_order) <> 3
   )
    THROW 50002, 'Each product in the manifest needs three different images in positions 1 to 3.', 1;

BEGIN TRANSACTION;

DECLARE @matched table (product_id bigint PRIMARY KEY, sku nvarchar(50) NOT NULL UNIQUE);
INSERT @matched (product_id, sku)
SELECT p.id, p.sku
FROM dbo.products p WITH (UPDLOCK, HOLDLOCK)
JOIN @manifest m ON m.sku = p.sku AND m.product_name = p.name AND m.sort_order = 1;

DECLARE @expected table (
    product_id bigint NOT NULL,
    sort_order int NOT NULL,
    image_url nvarchar(500) NOT NULL,
    PRIMARY KEY (product_id, sort_order)
);
INSERT @expected (product_id, sort_order, image_url)
SELECT p.product_id, m.sort_order, m.image_url
FROM @matched p JOIN @manifest m ON m.sku = p.sku;

DECLARE @existing table (product_id bigint NOT NULL, sort_order int NOT NULL, image_url nvarchar(500) NOT NULL);
INSERT @existing (product_id, sort_order, image_url)
SELECT i.product_id, i.sort_order, i.image_url
FROM dbo.product_images i WITH (UPDLOCK, HOLDLOCK)
JOIN @matched p ON p.product_id = i.product_id;

DECLARE @changed table (product_id bigint PRIMARY KEY);
INSERT @changed (product_id)
SELECT p.product_id FROM @matched p
WHERE (SELECT COUNT(*) FROM @existing i WHERE i.product_id = p.product_id) <> 3
   OR EXISTS (
       SELECT e.sort_order, e.image_url FROM @expected e WHERE e.product_id = p.product_id
       EXCEPT
       SELECT i.sort_order, i.image_url FROM @existing i WHERE i.product_id = p.product_id
   );

DELETE i FROM dbo.product_images i JOIN @changed p ON p.product_id = i.product_id;
INSERT dbo.product_images (product_id, sort_order, image_url, created_at)
SELECT e.product_id, e.sort_order, e.image_url, SYSUTCDATETIME()
FROM @expected e JOIN @changed p ON p.product_id = e.product_id;

COMMIT TRANSACTION;

SELECT
    (SELECT COUNT(*) FROM @matched) AS matched_products,
    (SELECT COUNT(*) FROM @changed) AS updated_galleries,
    (SELECT COUNT(*) FROM @manifest WHERE sort_order = 1) - (SELECT COUNT(*) FROM @matched) AS skipped_products;
SELECT m.sku, m.product_name
FROM @manifest m
WHERE m.sort_order = 1 AND NOT EXISTS (SELECT 1 FROM @matched p WHERE p.sku = m.sku)
ORDER BY m.sku;
'@

$connectionString = [System.Data.SqlClient.SqlConnectionStringBuilder]::new()
$connectionString['Data Source'] = $ServerInstance
$connectionString['Initial Catalog'] = $Database
$connectionString['Integrated Security'] = $true
$connectionString['TrustServerCertificate'] = $true

$connection = [System.Data.SqlClient.SqlConnection]::new($connectionString.ConnectionString)
try {
    $command = $connection.CreateCommand()
    $command.CommandText = $sql
    $command.Parameters.Add('@manifestJson', [System.Data.SqlDbType]::NVarChar, -1).Value = $manifestJson
    $result = [System.Data.DataSet]::new()
    [void]([System.Data.SqlClient.SqlDataAdapter]::new($command)).Fill($result)
    foreach ($table in $result.Tables) {
        if ($table.Rows.Count -gt 0) { $table | Format-Table -AutoSize }
    }
} finally {
    $connection.Dispose()
}
