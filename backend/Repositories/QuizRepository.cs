using Microsoft.EntityFrameworkCore;
using KvizHub.Api.Data;
using KvizHub.Api.Domain;

namespace KvizHub.Api.Repositories;

public interface IQuizRepository
{
    Task<List<Quiz>> GetQuizzesAsync(string? category = null, string? difficulty = null, string? search = null);
    Task<Quiz?> GetByIdAsync(int id);
    Task<Quiz?> GetByIdWithDetailsAsync(int id);
    Task<Quiz> CreateAsync(Quiz quiz);
    Task<Quiz> UpdateAsync(Quiz quiz);
    Task DeleteAsync(int id);
}

public class QuizRepository : IQuizRepository
{
    private readonly KvizHubDbContext _context;

    public QuizRepository(KvizHubDbContext context)
    {
        _context = context;
    }

    public async Task<List<Quiz>> GetQuizzesAsync(string? category = null, string? difficulty = null, string? search = null)
    {
        var query = _context.Quizzes
            .Include(q => q.Category)
            .Include(q => q.Questions)
            .AsQueryable();

        if (!string.IsNullOrEmpty(category))
        {
            query = query.Where(q => q.Category.Name.Contains(category));
        }

        if (!string.IsNullOrEmpty(difficulty) && Enum.TryParse<Difficulty>(difficulty, true, out var difficultyEnum))
        {
            query = query.Where(q => q.Difficulty == difficultyEnum);
        }

        var quizzes = await query.OrderByDescending(q => q.CreatedAt).ToListAsync();

        // Apply case-insensitive search in memory
        if (!string.IsNullOrEmpty(search))
        {
            var searchLower = search.ToLower();
            quizzes = quizzes.Where(q => 
                (q.Title != null && q.Title.ToLower().Contains(searchLower)) || 
                (q.Description != null && q.Description.ToLower().Contains(searchLower))
            ).ToList();
        }

        return quizzes;
    }

    public async Task<Quiz?> GetByIdAsync(int id)
    {
        return await _context.Quizzes
            .Include(q => q.Category)
            .FirstOrDefaultAsync(q => q.Id == id);
    }

    public async Task<Quiz?> GetByIdWithDetailsAsync(int id)
    {
        return await _context.Quizzes
            .Include(q => q.Category)
            .Include(q => q.Questions)
                .ThenInclude(qu => qu.Options)
            .FirstOrDefaultAsync(q => q.Id == id);
    }

    public async Task<Quiz> CreateAsync(Quiz quiz)
    {
        _context.Quizzes.Add(quiz);
        await _context.SaveChangesAsync();
        return quiz;
    }

    public async Task<Quiz> UpdateAsync(Quiz quiz)
    {
        _context.Quizzes.Update(quiz);
        await _context.SaveChangesAsync();
        return quiz;
    }

    public async Task DeleteAsync(int id)
    {
        var quiz = await _context.Quizzes.FindAsync(id);
        if (quiz != null)
        {
            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();
        }
    }
}
