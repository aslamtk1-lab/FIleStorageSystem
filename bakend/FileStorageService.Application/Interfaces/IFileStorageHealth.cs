

namespace FileStorageService.Application.Interfaces
{
    public interface IFileStorageHealth
    {
        Task<bool> CanReadAsync(CancellationToken ct);
        Task<bool> CanWriteAsync(CancellationToken ct);
    }
}
