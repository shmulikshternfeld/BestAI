using System.ComponentModel.DataAnnotations;

namespace AiTools.Api.Core.Entities;

public class SystemAdmin
{
    [Key]
    public required string Email { get; set; }
}
