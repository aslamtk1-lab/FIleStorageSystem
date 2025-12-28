
namespace FileStorageService.Application.Interfaces
{
    public interface IFileStorage
    {
        Task<string> SaveAsync(Stream content, CancellationToken ct);

        Task<Stream?> OpenReadAsync(string storageKey, CancellationToken ct);

        Task DeleteAsync(string storageKey, CancellationToken ct);
    }
}
