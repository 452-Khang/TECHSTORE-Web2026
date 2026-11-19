using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace BackendApi.Services;

internal static class ProductSlug
{
    public static string Create(string value)
    {
        var normalized = value.Replace('đ', 'd').Replace('Đ', 'D').Normalize(NormalizationForm.FormD);
        var buffer = new StringBuilder();
        foreach (var character in normalized)
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
                buffer.Append(character);

        return Regex.Replace(buffer.ToString().ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
    }
}
