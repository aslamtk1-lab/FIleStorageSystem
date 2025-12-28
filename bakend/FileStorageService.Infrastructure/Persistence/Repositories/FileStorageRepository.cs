using FileStorageService.Application.Interfaces;

namespace FileStorageService.Infrastructure.Persistence.Repositories
{
    public class FileStorageRepository : IFileStorage
    {
        private readonly string _root = "D:\\Flora Project\\Storage";

        public async Task<string> SaveAsync(Stream content, CancellationToken ct)
        {
            //if (content == null)
            //    throw new ArgumentException("Content stream is empty.", nameof(content));

            // Generate a unique file name
            var fileName = $"{Guid.NewGuid()}";
            var filePath = Path.Combine(_root, fileName);

            // Save the stream to a file
            using (var fileStream = new FileStream(filePath, FileMode.Create, FileAccess.Write, FileShare.None, 8192, useAsync: true))
            {
                await content.CopyToAsync(fileStream, ct);
            }

            return filePath;
        }
        public async Task<Stream?> OpenReadAsync(string storageKey, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(storageKey))
                return null;

            var fullPath = Path.Combine(_root, storageKey);

            if (!File.Exists(fullPath))
                return null;

            // Open stream in async-friendly mode
            var stream = new FileStream(
                fullPath,
                FileMode.Open,
                FileAccess.Read,
                FileShare.Read,
                bufferSize: 4096,
                useAsync: true);

            return stream;
        }
        public Task DeleteAsync(string storageKey, CancellationToken ct)
        {
            if (string.IsNullOrWhiteSpace(storageKey))
                return Task.CompletedTask;

            var fullPath = Path.Combine(_root, storageKey);

            if (!File.Exists(fullPath))
                return Task.CompletedTask;

            ct.ThrowIfCancellationRequested();

            File.Delete(fullPath);
            return Task.CompletedTask;
        }
    }
}
