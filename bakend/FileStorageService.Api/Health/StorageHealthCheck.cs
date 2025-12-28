using FileStorageService.Application.Interfaces;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace FileStorageService.Api.Health
{
    public sealed class FileStorageHealthCheck : IHealthCheck
    {
        private readonly IFileStorageHealth _health;

        public FileStorageHealthCheck(IFileStorageHealth health)
        {
            _health = health;
        }

        public async Task<HealthCheckResult> CheckHealthAsync(
            HealthCheckContext context,
            CancellationToken cancellationToken = default)
        {
            var canRead = await _health.CanReadAsync(cancellationToken);
            var canWrite = await _health.CanWriteAsync(cancellationToken);

            if (canRead && canWrite)
                return HealthCheckResult.Healthy("File storage healthy");

            return HealthCheckResult.Unhealthy(
                "File storage unhealthy",
                data: new Dictionary<string, object>
                {
                    ["canRead"] = canRead,
                    ["canWrite"] = canWrite
                });
        }
    }
}
