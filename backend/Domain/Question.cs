using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class Question
{
    public int Id { get; set; }
    
    public int QuizId { get; set; }
    
    [Required]
    public QuestionType Type { get; set; }
    
    [Required]
    [MaxLength(1000)]
    public string Text { get; set; } = string.Empty;
    
    // Navigation properties
    public Quiz Quiz { get; set; } = null!;
    public ICollection<Option> Options { get; set; } = new List<Option>();
    public ICollection<AttemptAnswer> AttemptAnswers { get; set; } = new List<AttemptAnswer>();
}

public enum QuestionType
{
    Single = 0,
    Multiple = 1,
    TrueFalse = 2,
    FillIn = 3
}
