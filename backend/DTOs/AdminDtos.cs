namespace KvizHub.Api.DTOs;

public class MyResultsDto
{
    public int AttemptId { get; set; }
    public string QuizTitle { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public int? DurationSeconds { get; set; }
    public decimal? ScorePercent { get; set; }
    public int? CorrectCount { get; set; }
    public int? TotalCount { get; set; }
}

public class ResultDetailDto
{
    public int AttemptId { get; set; }
    public string QuizTitle { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public int? DurationSeconds { get; set; }
    public decimal? ScorePercent { get; set; }
    public int? CorrectCount { get; set; }
    public int? TotalCount { get; set; }
    public List<QuestionResultDto> QuestionResults { get; set; } = new();
}

public class LeaderboardEntryDto
{
    public int Position { get; set; }
    public string Username { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public decimal ScorePercent { get; set; }
    public int DurationSeconds { get; set; }
    public DateTime SubmittedAt { get; set; }
}

public class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class CreateCategoryDto
{
    public string Name { get; set; } = string.Empty;
}

public class UpdateCategoryDto
{
    public string Name { get; set; } = string.Empty;
}

public class CreateQuizDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public string Difficulty { get; set; } = string.Empty;
    public int TimeLimitSeconds { get; set; }
}

public class UpdateQuizDto
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public string Difficulty { get; set; } = string.Empty;
    public int TimeLimitSeconds { get; set; }
}

public class CreateQuestionDto
{
    public string Type { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public List<CreateOptionDto> Options { get; set; } = new();
}

public class UpdateQuestionDto
{
    public string Type { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public List<UpdateOptionDto> Options { get; set; } = new();
}

public class CreateOptionDto
{
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}

public class UpdateOptionDto
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}

// Admin DTOs
public class AdminQuizDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public int TimeLimitSeconds { get; set; }
    public int CreatedByUserId { get; set; }
    public string CreatedByUsername { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public List<AdminQuestionDto> Questions { get; set; } = new();
}

public class AdminQuestionDto
{
    public int Id { get; set; }
    public int QuizId { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public List<AdminOptionDto> Options { get; set; } = new();
}

public class AdminOptionDto
{
    public int Id { get; set; }
    public int QuestionId { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}

public class AdminResultDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public int QuizId { get; set; }
    public string QuizTitle { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public int? DurationSeconds { get; set; }
    public decimal? ScorePercent { get; set; }
    public int? CorrectCount { get; set; }
    public int? TotalCount { get; set; }
}

public class AdminResultDetailDto : AdminResultDto
{
    public List<AdminQuestionResultDto> QuestionResults { get; set; } = new();
}

public class AdminQuestionResultDto
{
    public int QuestionId { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string QuestionType { get; set; } = string.Empty;
    public List<int>? SelectedOptionIds { get; set; }
    public string? SelectedTextAnswer { get; set; }
    public List<int>? CorrectOptionIds { get; set; }
    public string? CorrectTextAnswer { get; set; }
    public bool IsCorrect { get; set; }
}

public class AdminStatsDto
{
    public int TotalUsers { get; set; }
    public int TotalQuizzes { get; set; }
    public int TotalAttempts { get; set; }
    public int TotalQuestions { get; set; }
    public double AverageScore { get; set; }
}
