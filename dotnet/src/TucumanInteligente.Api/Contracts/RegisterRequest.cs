using System.ComponentModel.DataAnnotations;
using System.Text;

namespace TucumanInteligente.Api.Contracts;

public sealed class RegisterRequest : IValidatableObject
{
    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(72, MinimumLength = 12)]
    public string Password { get; init; } = string.Empty;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Encoding.UTF8.GetByteCount(Password) > 72)
        {
            yield return new ValidationResult(
                "La contraseña no puede superar 72 bytes UTF-8.",
                [nameof(Password)]);
        }
    }
}
