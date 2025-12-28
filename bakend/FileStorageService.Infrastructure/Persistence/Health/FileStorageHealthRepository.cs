using FileStorageService.Application.Interfaces;
using Microsoft.Extensions.Options;

namespace FileStorageService.Infrastructure.Persistence.Health
{
    public sealed class FileStorageHealthRepository : IFileStorageHealth
    {
        private readonly string _basePath;

        public FileStorageHealthRepository(IOptions<FileStorageOptions> options)
        {
            _basePath = options.Value.BasePath;
        }

        public Task<bool> CanReadAsync(CancellationToken ct)
        {
            try
            {
                ct.ThrowIfCancellationRequested();
                return Task.FromResult(Directory.Exists(_basePath));
            }
            catch
            {
                return Task.FromResult(false);
            }
        }

        public async Task<bool> CanWriteAsync(CancellationToken ct)
        {
            try
            {
                ct.ThrowIfCancellationRequested();
                var testFile = Path.Combine(_basePath, $".health_{Guid.NewGuid()}.tmp");
                await File.WriteAllTextAsync(testFile, "ok", ct);
                File.Delete(testFile);
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
