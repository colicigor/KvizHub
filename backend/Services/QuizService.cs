using AutoMapper;
using KvizHub.Api.Domain;
using KvizHub.Api.DTOs;
using KvizHub.Api.Repositories;

namespace KvizHub.Api.Services;

public interface IQuizService
{
    Task<List<QuizListDto>> GetQuizzesAsync(string? category = null, string? difficulty = null, string? search = null);
    Task<QuizDetailDto?> GetQuizDetailAsync(int id);
    Task<StartAttemptDto> StartAttemptAsync(int quizId, int userId);
    Task<ResultDto> SubmitAnswersAsync(int attemptId, int userId, SubmitAnswersDto submitDto);
}

public class QuizService : IQuizService
{
    private readonly IQuizRepository _quizRepository;
    private readonly IAttemptRepository _attemptRepository;
    private readonly IMapper _mapper;

    public QuizService(IQuizRepository quizRepository, IAttemptRepository attemptRepository, IMapper mapper)
    {
        _quizRepository = quizRepository;
        _attemptRepository = attemptRepository;
        _mapper = mapper;
    }

    public async Task<List<QuizListDto>> GetQuizzesAsync(string? category = null, string? difficulty = null, string? search = null)
    {
        var quizzes = await _quizRepository.GetQuizzesAsync(category, difficulty, search);
        return _mapper.Map<List<QuizListDto>>(quizzes);
    }

    public async Task<QuizDetailDto?> GetQuizDetailAsync(int id)
    {
        var quiz = await _quizRepository.GetByIdWithDetailsAsync(id);
        if (quiz == null) return null;

        var quizDto = _mapper.Map<QuizDetailDto>(quiz);
        
        // Remove correct answers from options for security
        foreach (var question in quizDto.Questions)
        {
            foreach (var option in question.Options)
            {
                // OptionDto doesn't include IsCorrect, so this is already safe
            }
        }

        return quizDto;
    }

    public async Task<StartAttemptDto> StartAttemptAsync(int quizId, int userId)
    {
        var quiz = await _quizRepository.GetByIdAsync(quizId);
        if (quiz == null)
        {
            throw new ArgumentException("Quiz not found");
        }

        var attempt = new QuizAttempt
        {
            QuizId = quizId,
            UserId = userId,
            StartedAt = DateTime.UtcNow
        };

        var createdAttempt = await _attemptRepository.CreateAsync(attempt);
        return _mapper.Map<StartAttemptDto>(createdAttempt);
    }

    public async Task<ResultDto> SubmitAnswersAsync(int attemptId, int userId, SubmitAnswersDto submitDto)
    {
        var attempt = await _attemptRepository.GetByIdWithDetailsAsync(attemptId);
        if (attempt == null)
        {
            throw new ArgumentException("Attempt not found");
        }

        if (attempt.UserId != userId)
        {
            throw new UnauthorizedAccessException("Not authorized to submit answers for this attempt");
        }

        if (attempt.SubmittedAt.HasValue)
        {
            throw new InvalidOperationException("Attempt already submitted");
        }

        // Check time limit
        var deadline = attempt.StartedAt.AddSeconds(attempt.Quiz.TimeLimitSeconds);
        var isTimeExpired = DateTime.UtcNow > deadline;

        // Grade the answers
        var questionResults = new List<QuestionResultDto>();
        var correctCount = 0;

        foreach (var answer in submitDto.Answers)
        {
            var question = attempt.Quiz.Questions.FirstOrDefault(q => q.Id == answer.QuestionId);
            if (question == null) continue;

            var questionResult = new QuestionResultDto
            {
                QuestionId = question.Id,
                QuestionText = question.Text,
                QuestionType = question.Type.ToString()
            };

            bool isCorrect = false;

            switch (question.Type)
            {
                case QuestionType.Single:
                case QuestionType.Multiple:
                case QuestionType.TrueFalse:
                    var correctOptionIds = question.Options.Where(o => o.IsCorrect).Select(o => o.Id).ToList();
                    var selectedOptionIds = answer.SelectedOptionIds ?? new List<int>();
                    
                    questionResult.CorrectOptionIds = correctOptionIds;
                    questionResult.SelectedOptionIds = selectedOptionIds;
                    
                    isCorrect = correctOptionIds.Count == selectedOptionIds.Count && 
                               correctOptionIds.All(id => selectedOptionIds.Contains(id));
                    break;

                case QuestionType.FillIn:
                    var correctTextAnswer = question.Options.FirstOrDefault()?.Text?.ToLower().Trim();
                    var selectedTextAnswer = answer.TextAnswer?.ToLower().Trim();
                    
                    questionResult.CorrectTextAnswer = correctTextAnswer;
                    questionResult.SelectedTextAnswer = selectedTextAnswer;
                    
                    isCorrect = !string.IsNullOrEmpty(correctTextAnswer) && 
                               !string.IsNullOrEmpty(selectedTextAnswer) && 
                               correctTextAnswer == selectedTextAnswer;
                    break;
            }

            questionResult.IsCorrect = isCorrect;
            if (isCorrect) correctCount++;

            questionResults.Add(questionResult);

            // Save attempt answer
            var attemptAnswer = new AttemptAnswer
            {
                AttemptId = attemptId,
                QuestionId = answer.QuestionId,
                SelectedOptionIds = answer.SelectedOptionIds != null ? string.Join(",", answer.SelectedOptionIds) : null,
                TextAnswer = answer.TextAnswer
            };

            attempt.AttemptAnswers.Add(attemptAnswer);
        }

        // Calculate final score
        var totalQuestions = attempt.Quiz.Questions.Count;
        var scorePercent = totalQuestions > 0 ? (decimal)correctCount / totalQuestions * 100 : 0;

        // Update attempt
        attempt.SubmittedAt = DateTime.UtcNow;
        attempt.DurationSeconds = (int)(attempt.SubmittedAt.Value - attempt.StartedAt).TotalSeconds;
        attempt.ScorePercent = scorePercent;
        attempt.CorrectCount = correctCount;
        attempt.TotalCount = totalQuestions;

        await _attemptRepository.UpdateAsync(attempt);

        return new ResultDto
        {
            TotalQuestions = totalQuestions,
            CorrectCount = correctCount,
            ScorePercent = scorePercent,
            DurationSeconds = attempt.DurationSeconds.Value,
            QuestionResults = questionResults
        };
    }
}
// Final API service verification
