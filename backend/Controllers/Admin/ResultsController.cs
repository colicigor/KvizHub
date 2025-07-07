using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Data;
using KvizHub.Api.Repositories;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/admin/[controller]")]
[Authorize(Roles = "Admin")]
public class ResultsController : ControllerBase
{
    private readonly KvizHubDbContext _context;
    private readonly IMapper _mapper;

    public ResultsController(KvizHubDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<List<AdminResultDto>>> GetResults()
    {
        var results = await _context.QuizAttempts
            .Include(a => a.User)
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Category)
            .Where(a => a.SubmittedAt.HasValue)
            .OrderByDescending(a => a.SubmittedAt)
            .ToListAsync();
        
        return Ok(_mapper.Map<List<AdminResultDto>>(results));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AdminResultDetailDto>> GetResult(int id)
    {
        var attempt = await _context.QuizAttempts
            .Include(a => a.User)
            .Include(a => a.Quiz)
                .ThenInclude(q => q.Category)
            .Include(a => a.AttemptAnswers)
                .ThenInclude(aa => aa.Question)
            .FirstOrDefaultAsync(a => a.Id == id);
            
        if (attempt == null)
        {
            return NotFound();
        }
        
        return Ok(_mapper.Map<AdminResultDetailDto>(attempt));
    }

    [HttpGet("stats")]
    public async Task<ActionResult<AdminStatsDto>> GetStats()
    {
        var totalUsers = await _context.Users.CountAsync();
        var totalQuizzes = await _context.Quizzes.CountAsync();
        var totalAttempts = await _context.QuizAttempts.CountAsync(a => a.SubmittedAt.HasValue);
        var totalQuestions = await _context.Questions.CountAsync();
        
        var avgScore = await _context.QuizAttempts
            .Where(a => a.SubmittedAt.HasValue && a.ScorePercent.HasValue)
            .AverageAsync(a => (double)a.ScorePercent.Value);
        
        var stats = new AdminStatsDto
        {
            TotalUsers = totalUsers,
            TotalQuizzes = totalQuizzes,
            TotalAttempts = totalAttempts,
            TotalQuestions = totalQuestions,
            AverageScore = avgScore
        };
        
        return Ok(stats);
    }
}
