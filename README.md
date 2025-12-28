# Enterprise File Storage & Document Management Service

This repository contains a full-stack implementation of an Enterprise File Storage & Document Management Service, built as a technical assessment.

- Backend: **ASP.NET Core 8**, Clean-ish architecture (Api / Application / Domain / Infrastructure)
- Database: **SQL Server**
- Storage: **Local filesystem** with date-based + GUID key layout
- Frontend: **Angular 17 standalone** app
- Auth: **JWT** with roles (`user`, `admin`)

---

## 1. Project Structure

```text
enterprise-file-service/
  backend/
    FileService.Api/
    FileService.Application/
    FileService.Domain/
    FileService.Infrastructure/
    FileService.Api.IntegrationTests/
    docker-compose.yml
  frontend/
    file-storage-web/
  README.md


## Design Decisions (Summary)

- **Clean architecture**: Split into Api / Application / Domain / Infrastructure to keep web concerns, business logic, and persistence separate.
- **Local filesystem storage**: Files stored under a date-based + GUID folder tree, never using user-supplied filenames in paths to avoid traversal attacks.
- **Streaming I/O**: Uploads and downloads use streams instead of buffering whole files in memory to support large files.
- **Soft vs Hard delete**: Soft delete hides files and blocks access while keeping metadata; hard delete removes both content and DB record (admin-only).
- **JWT auth with roles**: Simple mock login issues JWTs with `user` / `admin` roles; Angular attaches tokens via HTTP interceptor and hides admin-only actions in the UI.
- **Health, observability**: Health checks for DB + storage, correlation ID middleware
