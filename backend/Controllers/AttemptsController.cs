using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KvizHub.Api.DTOs;
using KvizHub.Api.Services;
using System.Security.Claims;

namespace KvizHub.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttemptsController : ControllerBase
{
    private readonly IQuizService _quizService;

    public AttemptsController(IQuizService quizService)
    {
        _quizService = quizService;
    }

    [HttpPost("{attemptId}/submit")]
    public async Task<ActionResult<ResultDto>> SubmitAnswers(int attemptId, SubmitAnswersDto submitDto)
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var result = await _quizService.SubmitAnswersAsync(attemptId, userId, submitDto);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}
