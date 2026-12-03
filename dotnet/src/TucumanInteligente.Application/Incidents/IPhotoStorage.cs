namespace TucumanInteligente.Application.Incidents;

public interface IPhotoStorage
{
    Task<string> SaveAsync(Stream content, string extension, CancellationToken cancellationToken);
}
