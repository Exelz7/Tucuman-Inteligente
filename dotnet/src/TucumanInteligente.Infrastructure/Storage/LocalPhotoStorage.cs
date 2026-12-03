using TucumanInteligente.Application.Incidents;

namespace TucumanInteligente.Infrastructure.Storage;

public sealed class LocalPhotoStorage(string contentRootPath, string uploadsFolder) : IPhotoStorage
{
    private static readonly HashSet<string> AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    public async Task<string> SaveAsync(
        Stream content,
        string extension,
        CancellationToken cancellationToken)
    {
        var normalizedExtension = extension.ToLowerInvariant();
        if (!AllowedExtensions.Contains(normalizedExtension))
        {
            throw new ArgumentException("Unsupported image extension.", nameof(extension));
        }

        var directory = Path.GetFullPath(Path.Combine(contentRootPath, uploadsFolder));
        Directory.CreateDirectory(directory);

        var fileName = $"{Guid.NewGuid():N}{normalizedExtension}";
        var filePath = Path.Combine(directory, fileName);
        await using var target = new FileStream(
            filePath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None,
            bufferSize: 81920,
            FileOptions.Asynchronous | FileOptions.SequentialScan);
        await content.CopyToAsync(target, cancellationToken);

        return $"/uploads/{fileName}";
    }
}
