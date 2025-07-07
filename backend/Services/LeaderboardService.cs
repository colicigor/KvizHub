using AutoMapper;
using KvizHub.Api.DTOs;
using KvizHub.Api.Repositories;

namespace KvizHub.Api.Services;

public interface ILeaderboardService
{
    Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(int? quizId = null, string? period = null);
}

public class LeaderboardService : ILeaderboardService
{
    private readonly IAttemptRepository _attemptRepository;
    private readonly IMapper _mapper;

    public LeaderboardService(IAttemptRepository attemptRepository, IMapper mapper)
    {
        _attemptRepository = attemptRepository;
        _mapper = mapper;
    }

    public async Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(int? quizId = null, string? period = null)
    {
        var attempts = await _attemptRepository.GetLeaderboardAsync(quizId, period);
        
        var leaderboard = attempts.Select((attempt, index) => new LeaderboardEntryDto
        {
            Position = index + 1,
            Username = attempt.User.Username,
            AvatarUrl = attempt.User.AvatarUrl,
            ScorePercent = attempt.ScorePercent!.Value,
            DurationSeconds = attempt.DurationSeconds!.Value,
            SubmittedAt = attempt.SubmittedAt!.Value
        }).ToList();

        return leaderboard;
    }
}
