using System.ComponentModel.DataAnnotations;

namespace KvizHub.Api.Domain;

public class Category
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    // Navigation properties
    public ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();
}
