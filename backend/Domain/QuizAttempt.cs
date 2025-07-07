using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class QuizAttempt
{
    public int Id { get; set; }
    
    public int QuizId { get; set; }
    
    public int UserId { get; set; }
    
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? SubmittedAt { get; set; }
    
    public int? DurationSeconds { get; set; }
    
    public decimal? ScorePercent { get; set; }
    
    public int? CorrectCount { get; set; }
    
    public int? TotalCount { get; set; }
    
    // Navigation properties
    public Quiz Quiz { get; set; } = null!;
    public User User { get; set; } = null!;
    public ICollection<AttemptAnswer> AttemptAnswers { get; set; } = new List<AttemptAnswer>();
}
