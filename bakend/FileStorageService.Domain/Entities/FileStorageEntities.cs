

namespace FileStorageService.Domain.Entities
{
    public class FileStorageEntities
    {
        public int Id { get; private set; }
        public string StorageKey { get; private set; } = null!;
        public string OriginalName { get; private set; } = null!;
        public long SizeBytes { get; private set; }
        public string ContentType { get; private set; } = null!;
        public string Checksum { get; private set; } = null!;
        public string Tags { get; private set; } = null!;
        public DateTime CreatedAtUtc { get; private set; }
        public string CreatedBy { get; private set; } = null!;
        public DateTime? DeletedAtUtc { get; private set; } 
        public string? DeletedBy { get; private set; }
        public bool IsDeleted { get; private set; }

        private FileStorageEntities() { }

        public FileStorageEntities(
            string storageKey,
            string originalName,
            long sizeBytes,
            string contentType,
            string checksum,
            string tags,
            string createdBy)
        {
            StorageKey = storageKey;
            OriginalName = originalName;
            SizeBytes = sizeBytes;
            ContentType = contentType;
            Checksum = checksum;
            Tags = tags;
            CreatedAtUtc = DateTime.UtcNow;
            CreatedBy = createdBy;
        }
        public void SoftDelete(string deletedBy)
        {
            if (IsDeleted)
                return;

            IsDeleted = true;
            DeletedBy = deletedBy;
            DeletedAtUtc = DateTime.UtcNow;
        }
    }
}
