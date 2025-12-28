using FileStorageService.Domain.Entities;

namespace FileStorageService.Application.Interfaces
{
    public interface IFileRepository
    {
        Task AddAsync(FileStorageEntities file, CancellationToken ct = default);

        Task<(IReadOnlyList<FileStorageEntities> Items, int TotalCount)> SearchAsync(
        string? query,
        int page,
        int pageSize,
        CancellationToken ct = default);

        Task<FileStorageEntities?> GetByIdAsync(int id, CancellationToken ct = default);

        Task SaveChangesAsync(CancellationToken ct = default);

        Task RemoveAsync(FileStorageEntities file, CancellationToken ct = default);
    }
}
