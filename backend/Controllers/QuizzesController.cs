using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Services;
using KvizHub.Api.Data;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class QuizzesController : ControllerBase
{
    private readonly IQuizService _quizService;
    private readonly KvizHubDbContext _context;
    private readonly IMapper _mapper;

    public QuizzesController(IQuizService quizService, KvizHubDbContext context, IMapper mapper)
    {
        _quizService = quizService;
        _context = context;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<List<QuizListDto>>> GetQuizzes(
        [FromQuery] string? category = null,
        [FromQuery] string? difficulty = null,
        [FromQuery] string? search = null)
    {
        var quizzes = await _quizService.GetQuizzesAsync(category, difficulty, search);
        return Ok(quizzes);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<QuizDetailDto>> GetQuiz(int id)
    {
        var quiz = await _quizService.GetQuizDetailAsync(id);
        if (quiz == null)
        {
            return NotFound();
        }
        return Ok(quiz);
    }

    [HttpPost("{id}/attempts")]
    [Authorize]
    public async Task<ActionResult<StartAttemptDto>> StartAttempt(int id)
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var result = await _quizService.StartAttemptAsync(id, userId);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // Admin endpoints
    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<List<AdminQuizDto>>> GetAdminQuizzes()
    {
        var quizzes = await _context.Quizzes
            .Include(q => q.Category)
            .Include(q => q.CreatedByUser)
            .Include(q => q.Questions)
                .ThenInclude(qu => qu.Options)
            .ToListAsync();
        
        return Ok(_mapper.Map<List<AdminQuizDto>>(quizzes));
    }

    [HttpPost("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<AdminQuizDto>> CreateAdminQuiz(CreateQuizDto createDto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        
        var quiz = _mapper.Map<Domain.Quiz>(createDto);
        quiz.CreatedByUserId = userId;
        quiz.CreatedAt = DateTime.UtcNow;
        
        _context.Quizzes.Add(quiz);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetQuiz), new { id = quiz.Id }, _mapper.Map<AdminQuizDto>(quiz));
    }

    [HttpPut("admin/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateAdminQuiz(int id, UpdateQuizDto updateDto)
    {
        var quiz = await _context.Quizzes.FindAsync(id);
        if (quiz == null)
        {
            return NotFound();
        }

        _mapper.Map(updateDto, quiz);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("admin/{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteAdminQuiz(int id)
    {
        var quiz = await _context.Quizzes.FindAsync(id);
        if (quiz == null)
        {
            return NotFound();
        }

        _context.Quizzes.Remove(quiz);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
// Last updated: Sat Oct 11 03:05:07 CEST 2025

// Health check endpoint added
