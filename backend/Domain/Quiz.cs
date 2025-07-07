using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class Quiz
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(1000)]
    public string? Description { get; set; }
    
    public int CategoryId { get; set; }
    
    [Required]
    public Difficulty Difficulty { get; set; }
    
    public int TimeLimitSeconds { get; set; }
    
    public int CreatedByUserId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public Category Category { get; set; } = null!;
    public User CreatedByUser { get; set; } = null!;
    public ICollection<Question> Questions { get; set; } = new List<Question>();
    public ICollection<QuizAttempt> QuizAttempts { get; set; } = new List<QuizAttempt>();
}

public enum Difficulty
{
    Easy = 0,
    Medium = 1,
    Hard = 2
}
