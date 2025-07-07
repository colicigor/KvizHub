using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class AttemptAnswer
{
    public int Id { get; set; }
    
    public int AttemptId { get; set; }
    
    public int QuestionId { get; set; }
    
    // For Single/Multiple/TrueFalse: store selected option IDs as CSV
    public string? SelectedOptionIds { get; set; }
    
    // For FillIn: store text answer
    public string? TextAnswer { get; set; }
    
    // Navigation properties
    public QuizAttempt Attempt { get; set; } = null!;
    public Question Question { get; set; } = null!;
}
