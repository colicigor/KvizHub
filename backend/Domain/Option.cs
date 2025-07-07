using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class Option
{
    public int Id { get; set; }
    
    public int QuestionId { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Text { get; set; } = string.Empty;
    
    public bool IsCorrect { get; set; }
    
    // Navigation properties
    public Question Question { get; set; } = null!;
}
