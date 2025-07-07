using AutoMapper;
using KvizHub.Api.Domain;
using KvizHub.Api.DTOs;
using KvizHub.Api.Extensions;

namespace KvizHub.Api.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // User mappings
        CreateMap<User, UserDto>();
        CreateMap<RegisterDto, User>()
            .ForMember(dest => dest.PasswordHash, opt => opt.Ignore())
            .ForMember(dest => dest.Role, opt => opt.MapFrom(src => UserRole.User))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        // Quiz mappings
        CreateMap<Quiz, QuizListDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.Difficulty, opt => opt.MapFrom(src => src.Difficulty.ToSerbianString()))
            .ForMember(dest => dest.QuestionCount, opt => opt.MapFrom(src => src.Questions.Count));

        CreateMap<Quiz, QuizDetailDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.Difficulty, opt => opt.MapFrom(src => src.Difficulty.ToSerbianString()));

        CreateMap<Question, QuestionDto>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type.ToString()));

        CreateMap<Option, OptionDto>();

        // Attempt mappings
        CreateMap<QuizAttempt, StartAttemptDto>()
            .ForMember(dest => dest.AttemptId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.TimeLimitSeconds, opt => opt.MapFrom(src => src.Quiz.TimeLimitSeconds))
            .ForMember(dest => dest.Deadline, opt => opt.MapFrom(src => src.StartedAt.AddSeconds(src.Quiz.TimeLimitSeconds)));

        CreateMap<QuizAttempt, MyResultsDto>()
            .ForMember(dest => dest.AttemptId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.QuizTitle, opt => opt.MapFrom(src => src.Quiz.Title))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Quiz.Category.Name));

        CreateMap<QuizAttempt, ResultDetailDto>()
            .ForMember(dest => dest.AttemptId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.QuizTitle, opt => opt.MapFrom(src => src.Quiz.Title))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Quiz.Category.Name));

        // Category mappings
        CreateMap<Category, CategoryDto>();
        CreateMap<CreateCategoryDto, Category>();
        CreateMap<UpdateCategoryDto, Category>();

        // Quiz CRUD mappings
        CreateMap<CreateQuizDto, Quiz>()
            .ForMember(dest => dest.Difficulty, opt => opt.MapFrom(src => Enum.Parse<Difficulty>(src.Difficulty)))
            .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => DateTime.UtcNow));

        CreateMap<UpdateQuizDto, Quiz>()
            .ForMember(dest => dest.Difficulty, opt => opt.MapFrom(src => Enum.Parse<Difficulty>(src.Difficulty)));

        // Question CRUD mappings
        CreateMap<CreateQuestionDto, Question>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => Enum.Parse<QuestionType>(src.Type)));

        CreateMap<UpdateQuestionDto, Question>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => Enum.Parse<QuestionType>(src.Type)));

        CreateMap<CreateOptionDto, Option>();
        CreateMap<UpdateOptionDto, Option>();

        // Admin mappings
        CreateMap<Quiz, AdminQuizDto>()
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name))
            .ForMember(dest => dest.CreatedByUsername, opt => opt.MapFrom(src => src.CreatedByUser.Username))
            .ForMember(dest => dest.Difficulty, opt => opt.MapFrom(src => src.Difficulty.ToSerbianString()));

        CreateMap<Question, AdminQuestionDto>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type.ToString()));

        CreateMap<Option, AdminOptionDto>();

        CreateMap<QuizAttempt, AdminResultDto>()
            .ForMember(dest => dest.Username, opt => opt.MapFrom(src => src.User.Username))
            .ForMember(dest => dest.QuizTitle, opt => opt.MapFrom(src => src.Quiz.Title))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Quiz.Category.Name));

        CreateMap<QuizAttempt, AdminResultDetailDto>()
            .ForMember(dest => dest.Username, opt => opt.MapFrom(src => src.User.Username))
            .ForMember(dest => dest.QuizTitle, opt => opt.MapFrom(src => src.Quiz.Title))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Quiz.Category.Name));
    }
}
