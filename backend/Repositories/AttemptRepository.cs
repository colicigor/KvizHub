using Microsoft.EntityFrameworkCore;
using KvizHub.Api.Data;
using KvizHub.Api.Domain;

namespace KvizHub.Api.Repositories;

public interface IAttemptRepository
{
    Task<QuizAttempt?> GetByIdAsync(int id);
    Task<QuizAttempt?> GetByIdWithDetailsAsync(int id);
    Task<List<QuizAttempt>> GetByUserIdAsync(int userId);
    Task<QuizAttempt> CreateAsync(QuizAttempt attempt);
    Task<QuizAttempt> UpdateAsync(QuizAttempt attempt);
    Task<List<QuizAttempt>> GetLeaderboardAsync(int? quizId = null, string? period = null);
}

public class AttemptRepository : IAttemptRepository
{
    private readonly KvizHubDbContext _context;

    public AttemptRepository(KvizHubDbContext context)
    {
        _context = context;
    }

    public async Task<QuizAttempt?> GetByIdAsync(int id)
    {
        return await _context.QuizAttempts
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Category)
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task<QuizAttempt?> GetByIdWithDetailsAsync(int id)
    {
        return await _context.QuizAttempts
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Category)
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Questions)
                    .ThenInclude(qu => qu.Options)
            .Include(a => a.User)
            .Include(a => a.AttemptAnswers)
                .ThenInclude(aa => aa.Question)
            .FirstOrDefaultAsync(a => a.Id == id);
    }

    public async Task<List<QuizAttempt>> GetByUserIdAsync(int userId)
    {
        return await _context.QuizAttempts
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Category)
            .Where(a => a.UserId == userId && a.SubmittedAt.HasValue)
            .OrderByDescending(a => a.SubmittedAt)
            .ToListAsync();
    }

    public async Task<QuizAttempt> CreateAsync(QuizAttempt attempt)
    {
        _context.QuizAttempts.Add(attempt);
        await _context.SaveChangesAsync();
        return attempt;
    }

    public async Task<QuizAttempt> UpdateAsync(QuizAttempt attempt)
    {
        _context.QuizAttempts.Update(attempt);
        await _context.SaveChangesAsync();
        return attempt;
    }

    public async Task<List<QuizAttempt>> GetLeaderboardAsync(int? quizId = null, string? period = null)
    {
        var query = _context.QuizAttempts
            .Include(a => a.User)
            .Include(a => a.Quiz)
            .Where(a => a.SubmittedAt.HasValue && a.ScorePercent.HasValue);

        if (quizId.HasValue)
        {
            query = query.Where(a => a.QuizId == quizId.Value);
        }

        if (!string.IsNullOrEmpty(period))
        {
            var cutoffDate = period.ToLower() switch
            {
                "weekly" => DateTime.UtcNow.AddDays(-7),
                "monthly" => DateTime.UtcNow.AddDays(-30),
                _ => DateTime.MinValue
            };
            query = query.Where(a => a.SubmittedAt >= cutoffDate);
        }

        var attempts = await query.ToListAsync();
        
        return attempts
            .OrderByDescending(a => a.ScorePercent)
            .ThenBy(a => a.DurationSeconds)
            .Take(100)
            .ToList();
    }
}
