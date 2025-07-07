using KvizHub.Api.Domain;

namespace KvizHub.Api.Extensions;

public static class DifficultyExtensions
{
    public static string ToSerbianString(this Difficulty difficulty)
    {
        return difficulty switch
        {
            Difficulty.Easy => "Lako",
            Difficulty.Medium => "Srednje",
            Difficulty.Hard => "Teško",
            _ => difficulty.ToString()
        };
    }
}
