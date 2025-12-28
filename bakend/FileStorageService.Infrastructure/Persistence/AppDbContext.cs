using FileStorageService.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FileStorageService.Infrastructure.Persistence
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options) { }

        public DbSet<FileStorageEntities> FileObjects => Set<FileStorageEntities>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<FileStorageEntities>(b =>
            {
                b.ToTable("Files");

                b.HasKey(f => f.Id);

                b.Property(f => f.OriginalName)
                    .HasMaxLength(255)
                    .IsRequired(); 
                
                b.Property(f => f.SizeBytes)
                    .IsRequired();

                b.Property(f => f.ContentType)
                    .HasMaxLength(200)
                    .IsRequired();

                b.Property(f => f.StorageKey)
                    .HasMaxLength(500)
                    .IsRequired();

                b.Property(f => f.Checksum)
                    .HasMaxLength(64)
                    .IsRequired();

                b.Property(f => f.Tags)
                    .HasMaxLength(1000);

                b.Property(f => f.CreatedBy)
                    .HasMaxLength(200)
                    .IsRequired();

                b.Property(f => f.DeletedBy)
                    .HasMaxLength(200);

                b.HasIndex(f => f.CreatedAtUtc);
                b.HasIndex(f => f.DeletedAtUtc);
            });
        }
    }
}
