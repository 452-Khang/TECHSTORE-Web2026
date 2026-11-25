namespace BackendApi.DTOs;

internal static class ProductImagePaths
{
    public const int MaximumSecondaryImages = 3;

    public static List<string> Combine(string? thumbnail, IEnumerable<string> images) =>
        new[] { thumbnail }.Concat(images)
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .Select(path => path!.Trim())
            .Distinct(StringComparer.Ordinal)
            .ToList();
}
