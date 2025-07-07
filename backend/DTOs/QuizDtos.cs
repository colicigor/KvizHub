using KvizHub.Api.Domain;

namespace KvizHub.Api.DTOs;

public class QuizListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public int TimeLimitSeconds { get; set; }
    public int QuestionCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class QuizDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public int TimeLimitSeconds { get; set; }
    public List<QuestionDto> Questions { get; set; } = new();
}

public class QuestionDto
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Text { get; set; } = string.Empty;
    public List<OptionDto> Options { get; set; } = new();
}

public class OptionDto
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    // Note: IsCorrect is NOT included in DTOs to prevent cheating
}

public class StartAttemptDto
{
    public int AttemptId { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime Deadline { get; set; }
    public int TimeLimitSeconds { get; set; }
}

public class SubmitAnswersDto
{
    public List<AnswerDto> Answers { get; set; } = new();
}

public class AnswerDto
{
    public int QuestionId { get; set; }
    public List<int>? SelectedOptionIds { get; set; }
    public string? TextAnswer { get; set; }
}

public class ResultDto
{
    public int TotalQuestions { get; set; }
    public int CorrectCount { get; set; }
    public decimal ScorePercent { get; set; }
    public int DurationSeconds { get; set; }
    public List<QuestionResultDto> QuestionResults { get; set; } = new();
}

public class QuestionResultDto
{
    public int QuestionId { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string QuestionType { get; set; } = string.Empty;
    public List<int>? CorrectOptionIds { get; set; }
    public List<int>? SelectedOptionIds { get; set; }
    public string? CorrectTextAnswer { get; set; }
    public string? SelectedTextAnswer { get; set; }
    public bool IsCorrect { get; set; }
}
