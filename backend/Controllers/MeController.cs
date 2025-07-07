using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Repositories;
using KvizHub.Api.Services;
using System.Security.Claims;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/me")]
[Authorize]
public class MeController : ControllerBase
{
    private readonly IAttemptRepository _attemptRepository;
    private readonly IUserRepository _userRepository;
    private readonly AutoMapper.IMapper _mapper;

    public MeController(IAttemptRepository attemptRepository, IUserRepository userRepository, AutoMapper.IMapper mapper)
    {
        _attemptRepository = attemptRepository;
        _userRepository = userRepository;
        _mapper = mapper;
    }

    [HttpGet]
    public async Task<ActionResult<UserDto>> GetMe()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var user = await _userRepository.GetByIdAsync(userId);
        
        if (user == null)
        {
            return NotFound();
        }

        var userDto = _mapper.Map<UserDto>(user);
        return Ok(userDto);
    }

    [HttpGet("results")]
    public async Task<ActionResult<List<MyResultsDto>>> GetMyResults()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var attempts = await _attemptRepository.GetByUserIdAsync(userId);
        var results = _mapper.Map<List<MyResultsDto>>(attempts);
        return Ok(results);
    }

    [HttpGet("results/{attemptId}")]
    public async Task<ActionResult<ResultDetailDto>> GetResultDetail(int attemptId)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var attempt = await _attemptRepository.GetByIdWithDetailsAsync(attemptId);
        
        if (attempt == null)
        {
            return NotFound();
        }

        if (attempt.UserId != userId)
        {
            return Unauthorized();
        }

        var result = _mapper.Map<ResultDetailDto>(attempt);
        
        // Add question results with correct answers
        result.QuestionResults = attempt.AttemptAnswers.Select(aa => new QuestionResultDto
        {
            QuestionId = aa.QuestionId,
            QuestionText = aa.Question.Text,
            QuestionType = aa.Question.Type.ToString(),
            CorrectOptionIds = aa.Question.Options.Where(o => o.IsCorrect).Select(o => o.Id).ToList(),
            SelectedOptionIds = aa.SelectedOptionIds?.Split(',').Select(int.Parse).ToList(),
            CorrectTextAnswer = aa.Question.Type == Domain.QuestionType.FillIn ? aa.Question.Options.FirstOrDefault()?.Text : null,
            SelectedTextAnswer = aa.TextAnswer,
            IsCorrect = CalculateIsCorrect(aa)
        }).ToList();

        return Ok(result);
    }

    private static bool CalculateIsCorrect(Domain.AttemptAnswer aa)
    {
        switch (aa.Question.Type)
        {
            case Domain.QuestionType.Single:
            case Domain.QuestionType.Multiple:
            case Domain.QuestionType.TrueFalse:
                var correctOptionIds = aa.Question.Options.Where(o => o.IsCorrect).Select(o => o.Id).ToList();
                var selectedOptionIds = aa.SelectedOptionIds?.Split(',').Select(int.Parse).ToList() ?? new List<int>();
                return correctOptionIds.Count == selectedOptionIds.Count && 
                       correctOptionIds.All(id => selectedOptionIds.Contains(id));

            case Domain.QuestionType.FillIn:
                var correctTextAnswer = aa.Question.Options.FirstOrDefault()?.Text?.ToLower().Trim();
                var selectedTextAnswer = aa.TextAnswer?.ToLower().Trim();
                return !string.IsNullOrEmpty(correctTextAnswer) && 
                       !string.IsNullOrEmpty(selectedTextAnswer) && 
                       correctTextAnswer == selectedTextAnswer;

            default:
                return false;
        }
    }
}
