using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Data;
using KvizHub.Api.Domain;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/admin/quizzes/{quizId}/questions")]
[Authorize(Roles = "Admin")]
public class QuestionsController : ControllerBase
{
    private readonly KvizHubDbContext _context;
    private readonly IMapper _mapper;

    public QuestionsController(KvizHubDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<List<AdminQuestionDto>>> GetQuestions(int quizId)
    {
        var questions = await _context.Questions
            .Include(q => q.Options)
            .Where(q => q.QuizId == quizId)
            .ToListAsync();
        
        return Ok(_mapper.Map<List<AdminQuestionDto>>(questions));
    }

    [HttpGet("{questionId}")]
    public async Task<ActionResult<AdminQuestionDto>> GetQuestion(int quizId, int questionId)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == questionId && q.QuizId == quizId);
            
        if (question == null)
        {
            return NotFound();
        }
        
        return Ok(_mapper.Map<AdminQuestionDto>(question));
    }

    [HttpPost]
    public async Task<ActionResult<AdminQuestionDto>> CreateQuestion(int quizId, CreateQuestionDto createDto)
    {
        var quiz = await _context.Quizzes.FindAsync(quizId);
        if (quiz == null)
        {
            return NotFound("Quiz not found");
        }

        var question = _mapper.Map<Question>(createDto);
        question.QuizId = quizId;
        
        _context.Questions.Add(question);
        await _context.SaveChangesAsync();
        
        // Load the question with options for response
        await _context.Entry(question)
            .Collection(q => q.Options)
            .LoadAsync();
        
        return CreatedAtAction(nameof(GetQuestion), new { quizId, questionId = question.Id }, _mapper.Map<AdminQuestionDto>(question));
    }

    [HttpPut("{questionId}")]
    public async Task<IActionResult> UpdateQuestion(int quizId, int questionId, UpdateQuestionDto updateDto)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == questionId && q.QuizId == quizId);
            
        if (question == null)
        {
            return NotFound();
        }

        // Update question properties
        question.Type = Enum.Parse<QuestionType>(updateDto.Type);
        question.Text = updateDto.Text;

        // Update options
        var existingOptionIds = question.Options.Select(o => o.Id).ToList();
        var newOptionIds = updateDto.Options.Select(o => o.Id).Where(id => id > 0).ToList();
        
        // Remove options that are no longer in the update
        var optionsToRemove = question.Options.Where(o => !newOptionIds.Contains(o.Id)).ToList();
        foreach (var option in optionsToRemove)
        {
            _context.Options.Remove(option);
        }

        // Update existing options and add new ones
        foreach (var optionDto in updateDto.Options)
        {
            if (optionDto.Id > 0)
            {
                // Update existing option
                var existingOption = question.Options.FirstOrDefault(o => o.Id == optionDto.Id);
                if (existingOption != null)
                {
                    existingOption.Text = optionDto.Text;
                    existingOption.IsCorrect = optionDto.IsCorrect;
                }
            }
            else
            {
                // Add new option
                var newOption = new Option
                {
                    QuestionId = questionId,
                    Text = optionDto.Text,
                    IsCorrect = optionDto.IsCorrect
                };
                _context.Options.Add(newOption);
            }
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{questionId}")]
    public async Task<IActionResult> DeleteQuestion(int quizId, int questionId)
    {
        var question = await _context.Questions
            .FirstOrDefaultAsync(q => q.Id == questionId && q.QuizId == quizId);
            
        if (question == null)
        {
            return NotFound();
        }

        _context.Questions.Remove(question);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

