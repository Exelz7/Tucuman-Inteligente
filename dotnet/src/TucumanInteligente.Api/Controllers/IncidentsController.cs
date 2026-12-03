using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TucumanInteligente.Api.Auth;
using TucumanInteligente.Api.Contracts;
using TucumanInteligente.Application.Incidents;

namespace TucumanInteligente.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public sealed class IncidentsController(
    IIncidentService incidentService,
    IPhotoStorage photoStorage) : ControllerBase
{
    private const long MaximumPhotoLength = 5 * 1024 * 1024;
    private static readonly IReadOnlyDictionary<string, string> SupportedImageTypes =
        new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["image/jpeg"] = ".jpg",
            ["image/png"] = ".png",
            ["image/webp"] = ".webp"
        };

    [HttpGet]
    [ProducesResponseType<IReadOnlyList<IncidentDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<IncidentDto>>> Get(
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        var isStaff = User.IsInRole(AppRoles.Operator) || User.IsInRole(AppRoles.Administrator);
        var reports = await incidentService.GetAsync(userId, isStaff, cancellationToken);
        return Ok(reports);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<IncidentDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IncidentDto>> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        var isStaff = User.IsInRole(AppRoles.Operator) || User.IsInRole(AppRoles.Administrator);
        var report = await incidentService.GetByIdAsync(id, userId, isStaff, cancellationToken);
        return report is null ? NotFound() : Ok(report);
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    [ProducesResponseType<IncidentDto>(StatusCodes.Status201Created)]
    public async Task<ActionResult<IncidentDto>> Create(
        [FromForm] CreateIncidentForm request,
        CancellationToken cancellationToken)
    {
        string? photoPath = null;
        if (request.Photo is not null)
        {
            var photo = request.Photo;
            if (photo.Length is <= 0 or > MaximumPhotoLength)
            {
                ModelState.AddModelError(nameof(request.Photo), "La imagen debe pesar hasta 5 MB.");
                return ValidationProblem(ModelState);
            }

            if (!SupportedImageTypes.TryGetValue(photo.ContentType, out var extension))
            {
                ModelState.AddModelError(nameof(request.Photo), "Solo se admiten imágenes JPEG, PNG o WebP.");
                return ValidationProblem(ModelState);
            }

            await using var source = photo.OpenReadStream(MaximumPhotoLength);
            await using var buffer = new MemoryStream((int)photo.Length);
            await source.CopyToAsync(buffer, cancellationToken);
            var imageBytes = buffer.ToArray();
            if (!HasExpectedSignature(imageBytes, photo.ContentType))
            {
                ModelState.AddModelError(nameof(request.Photo), "El contenido no coincide con el tipo de imagen.");
                return ValidationProblem(ModelState);
            }

            await using var image = new MemoryStream(imageBytes, writable: false);
            photoPath = await photoStorage.SaveAsync(image, extension, cancellationToken);
        }

        var result = await incidentService.CreateAsync(
            new CreateIncidentCommand(
                GetUserId(),
                request.Category,
                request.Description,
                request.Latitude,
                request.Longitude,
                photoPath),
            cancellationToken);

        return CreatedAtAction(nameof(Get), new { id = result.Id }, result);
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = AppRoles.Staff)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        UpdateIncidentStatusRequest request,
        CancellationToken cancellationToken)
    {
        await incidentService.UpdateStatusAsync(id, request.Status, cancellationToken);
        return NoContent();
    }

    private Guid GetUserId()
    {
        var subject = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(subject, out var userId)
            ? userId
            : throw new UnauthorizedAccessException("The authenticated user id is invalid.");
    }

    private static bool HasExpectedSignature(byte[] bytes, string contentType) =>
        contentType.ToLowerInvariant() switch
        {
            "image/jpeg" => bytes.Length >= 3 &&
                            bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF,
            "image/png" => bytes.Length >= 8 &&
                           bytes.AsSpan(0, 8).SequenceEqual([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
            "image/webp" => bytes.Length >= 12 &&
                            bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) &&
                            bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8),
            _ => false
        };
}
