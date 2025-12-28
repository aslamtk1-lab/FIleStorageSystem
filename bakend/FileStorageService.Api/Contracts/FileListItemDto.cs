namespace FileStorageService.Api.Contracts
{
    public record FileListItemDto(
    int Id,
    string OriginalName,
    long SizeBytes,
    string ContentType,
    string? Tags,
    DateTimeOffset CreatedAtUtc);
}
