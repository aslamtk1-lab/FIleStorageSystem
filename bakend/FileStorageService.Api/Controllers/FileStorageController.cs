using FileStorageService.Api.Contracts;
using FileStorageService.Application.Interfaces;
using FileStorageService.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Mime;
using System.Security.Cryptography;

namespace FileStorageService.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/files")]
    public class FileStorageController : ControllerBase
    {
        private static readonly HashSet<string> AllowedMimeTypes =
    [
        MediaTypeNames.Application.Pdf,
        "image/png",
        "image/jpeg"
    ];
        private readonly IFileRepository _fileRepo;
        private readonly IFileStorage _fileStorage;

        public FileStorageController(IFileRepository fileRepo, IFileStorage fileStorage)
        {
            _fileRepo = fileRepo;
            _fileStorage = fileStorage;
        }
        [HttpPost]
        public async Task<IActionResult> Upload(IFormFile file,[FromForm] string? tags,CancellationToken ct)
        {
            if (file == null || file.Length == 0)
                return BadRequest("File is required");

            if (!AllowedMimeTypes.Contains(file.ContentType))
                return BadRequest("File type not allowed.");

            await using var fileStream = file.OpenReadStream();
            using var sha = SHA256.Create();
            await using var hashingStream = new CryptoStream(fileStream, sha, CryptoStreamMode.Read);

            var storageKey = await _fileStorage.SaveAsync(hashingStream, ct);

            var checksumBytes = sha.Hash ?? Array.Empty<byte>();
            var checksum = Convert.ToHexString(checksumBytes).ToLowerInvariant();

            // For now, fake user id
            var createdBy = "test-user";

            var entity = new FileStorageEntities(
            originalName: file.FileName,
            sizeBytes: file.Length,
            contentType: file.ContentType,
            storageKey: storageKey,
            checksum: checksum,
            tags: tags,
            createdBy: createdBy);
            try
            {
                await _fileRepo.AddAsync(entity, ct);
            }
            catch(Exception ex)
            {

            }
            return Ok(new { entity });
        }
        [HttpGet]
        public async Task<ActionResult<object>> List(
        [FromQuery] string? q,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
        {
            var (items, total) = await _fileRepo.SearchAsync(q, page, pageSize, ct);

            var dtoItems = items.Select(f => new FileListItemDto(
                f.Id,
                f.OriginalName,
                f.SizeBytes,
                f.ContentType,
                f.Tags,
                f.CreatedAtUtc));

            return Ok(new { items = dtoItems, total });
        }
        [HttpGet("{id:int}/download")]
        public async Task<IActionResult> Download(int id, CancellationToken ct)
        {
            var file = await _fileRepo.GetByIdAsync(id, ct);
            //if (file is null || file.IsDeleted)
            //{
            //    return NotFound();
            //}

            var stream = await _fileStorage.OpenReadAsync(file.StorageKey, ct);
            if (stream is null)
            {
                return NotFound();
            }

            return File(
                fileStream: stream,
                contentType: file.ContentType,
                fileDownloadName: file.OriginalName,
                enableRangeProcessing: true);
        }
        [HttpGet("{id:int}/preview")]
        public async Task<IActionResult> Preview(int id, CancellationToken ct)
        {
            var file = await _fileRepo.GetByIdAsync(id, ct);
            //if (file is null || file.IsDeleted)
            //{
            //    return NotFound();
            //}

            var stream = await _fileStorage.OpenReadAsync(file.StorageKey, ct);
            if (stream is null)
            {
                return NotFound();
            }

            Response.Headers["Content-Disposition"] = $"inline; filename=\"{file.OriginalName}\"";

            return File(stream, file.ContentType, enableRangeProcessing: true);
        }
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> SoftDelete(int id, CancellationToken ct)
        {
            var file = await _fileRepo.GetByIdAsync(id, ct);
            if (file is null)
            {
                return NotFound();
            }

            file.SoftDelete("test-user");
            await _fileRepo.SaveChangesAsync(ct);

            return NoContent();
        }
        [HttpDelete("{id:int}/hard")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> HardDelete(int id, CancellationToken ct)
        {
            var file = await _fileRepo.GetByIdAsync(id, ct);
            if (file is null)
            {
                return NotFound();
            }

            await _fileStorage.DeleteAsync(file.StorageKey, ct);
            await _fileRepo.RemoveAsync(file, ct);
            await _fileRepo.SaveChangesAsync(ct);

            return NoContent();
        }
    }
}
