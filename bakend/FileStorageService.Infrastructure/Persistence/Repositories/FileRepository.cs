using FileStorageService.Application.Interfaces;
using FileStorageService.Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace FileStorageService.Infrastructure.Persistence.Repositories
{
    public class FileRepository : IFileRepository
    {
        private readonly AppDbContext _db;

        public FileRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task AddAsync(FileStorageEntities file, CancellationToken ct = default)
        {
            _db.FileObjects.Add(file);
            await _db.SaveChangesAsync(ct);
        }
        public async Task<(IReadOnlyList<FileStorageEntities> Items, int TotalCount)> SearchAsync(
        string? query,
        int page,
        int pageSize,
        CancellationToken ct = default)
        {
            var q = _db.FileObjects
                .AsNoTracking()
                .Where(f => f.DeletedAtUtc == null);

            if (!string.IsNullOrWhiteSpace(query))
            {
                q = q.Where(f =>
                    f.OriginalName.Contains(query) ||
                    (f.Tags != null && f.Tags.Contains(query)));
            }

            var total = await q.CountAsync(ct);

            var items = await q
                .OrderByDescending(f => f.CreatedAtUtc)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(ct);

            return (items, total);
        }
        public Task<FileStorageEntities?> GetByIdAsync(int id, CancellationToken ct = default)
        {
            return _db.FileObjects.FirstOrDefaultAsync(f => f.Id == id, ct);
        }
        public Task SaveChangesAsync(CancellationToken ct = default)
        {
            return _db.SaveChangesAsync(ct);
        }
        public Task RemoveAsync(FileStorageEntities file, CancellationToken ct = default)
        {
            _db.FileObjects.Remove(file);
            return Task.CompletedTask;
        }
    }
}
