using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Data;
using KvizHub.Api.Domain;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/admin/questions/{questionId}/options")]
[Authorize(Roles = "Admin")]
public class OptionsController : ControllerBase
{
    private readonly KvizHubDbContext _context;
    private readonly IMapper _mapper;

    public OptionsController(KvizHubDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<List<AdminOptionDto>>> GetOptions(int questionId)
    {
        var options = await _context.Options
            .Where(o => o.QuestionId == questionId)
            .ToListAsync();
        
        return Ok(_mapper.Map<List<AdminOptionDto>>(options));
    }

    [HttpGet("{optionId}")]
    public async Task<ActionResult<AdminOptionDto>> GetOption(int questionId, int optionId)
    {
        var option = await _context.Options
            .FirstOrDefaultAsync(o => o.Id == optionId && o.QuestionId == questionId);
            
        if (option == null)
        {
            return NotFound();
        }
        
        return Ok(_mapper.Map<AdminOptionDto>(option));
    }

    [HttpPost]
    public async Task<ActionResult<AdminOptionDto>> CreateOption(int questionId, CreateOptionDto createDto)
    {
        var question = await _context.Questions.FindAsync(questionId);
        if (question == null)
        {
            return NotFound("Question not found");
        }

        var option = _mapper.Map<Option>(createDto);
        option.QuestionId = questionId;
        
        _context.Options.Add(option);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetOption), new { questionId, optionId = option.Id }, _mapper.Map<AdminOptionDto>(option));
    }

    [HttpPut("{optionId}")]
    public async Task<IActionResult> UpdateOption(int questionId, int optionId, UpdateOptionDto updateDto)
    {
        var option = await _context.Options
            .FirstOrDefaultAsync(o => o.Id == optionId && o.QuestionId == questionId);
            
        if (option == null)
        {
            return NotFound();
        }

        _mapper.Map(updateDto, option);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{optionId}")]
    public async Task<IActionResult> DeleteOption(int questionId, int optionId)
    {
        var option = await _context.Options
            .FirstOrDefaultAsync(o => o.Id == optionId && o.QuestionId == questionId);
            
        if (option == null)
        {
            return NotFound();
        }

        _context.Options.Remove(option);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

