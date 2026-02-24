using FluentValidation;
using AiTools.Api.Core.Entities;

namespace AiTools.Api.Core.Validators;

public class AiToolValidator : AbstractValidator<AiTool>
{
    public AiToolValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).MaximumLength(200);
        RuleFor(x => x.ShortDescription).MaximumLength(150);
        RuleFor(x => x.GlobalRating).InclusiveBetween(1, 5);
        RuleFor(x => x.HebrewSupportRating).InclusiveBetween(1, 5);
        RuleFor(x => x.Currency).MaximumLength(3);
    }
}
