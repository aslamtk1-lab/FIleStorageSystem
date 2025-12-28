import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpEvent, HttpEventType } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

import { FileApiService } from '../../core/api/file-api.service';
import { ToastService } from '../../shared/notifications/toast.service';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent {
  @Output() uploaded = new EventEmitter<void>();

  selectedFile: File | null = null;
  tags = '';
  uploading = false;
  progress = 0;

  constructor(private fileApi: FileApiService, private toast: ToastService) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    this.selectedFile = file ?? null;
  }

  upload(): void {
    if (!this.selectedFile) {
      this.toast.error('Please choose a file to upload.');
      return;
    }

    this.uploading = true;
    this.progress = 0;

    this.fileApi
      .upload(this.selectedFile, this.tags.trim())
      .pipe(finalize(() => (this.uploading = false)))
      .subscribe({
        next: (event: HttpEvent<unknown>) => {
          if (event.type === HttpEventType.UploadProgress && event.total) {
            this.progress = Math.round((event.loaded / event.total) * 100);
          }

          if (event.type === HttpEventType.Response) {
            this.toast.success('File uploaded successfully.');
            this.uploaded.emit();
            this.reset();
          }
        },
        error: (err) => {
          console.error(err);
          this.toast.error('Upload failed.');
        },
      });
  }

  private reset(): void {
    this.selectedFile = null;
    this.tags = '';
    this.progress = 0;
  }
}
