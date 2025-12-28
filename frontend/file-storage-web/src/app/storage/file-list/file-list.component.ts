import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

import { FileApiService, FileListItem } from '../../core/api/file-api.service';
import { ToastService } from '../../shared/notifications/toast.service';

@Component({
  selector: 'app-file-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './file-list.component.html',
  styleUrls: ['./file-list.component.scss']
})
export class FileListComponent implements OnInit {
  @Input() currentRole: string = 'user';

  items: FileListItem[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  query = '';
  loading = false;
  Math = Math;

  constructor(private fileApi: FileApiService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadFiles();
  }

  loadFiles(): void {
    this.loading = true;
    this.fileApi
      .list(this.query.trim(), this.page, this.pageSize)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => {
          this.items = res.items;
          this.total = res.total;
        },
        error: (err) => {
          console.error(err);
          this.toast.error('Failed to load files.');
        },
      });
  }

  onSearch(): void {
    this.page = 1;
    this.loadFiles();
  }

  prevPage(): void {
    if (this.page > 1) {
      this.page--;
      this.loadFiles();
    }
  }

  nextPage(): void {
    if (this.page * this.pageSize < this.total) {
      this.page++;
      this.loadFiles();
    }
  }

  download(item: FileListItem): void {
    this.fileApi.download(item.id).subscribe({
      next: (res) => this.saveFileResponse(res, item.originalName),
      error: (err) => {
        console.error(err);
        this.toast.error('Download failed.');
      },
    });
  }

  preview(item: FileListItem): void {
    this.fileApi.preview(item.id).subscribe({
      next: (res) => this.openInNewTab(res),
      error: (err) => {
        console.error(err);
        this.toast.error('Preview failed.');
      },
    });
  }

  softDelete(item: FileListItem): void {
    const confirmed = confirm(`Move "${item.originalName}" to trash?`);
    if (!confirmed) return;

    this.fileApi.softDelete(item.id).subscribe({
      next: () => {
        this.toast.success('File moved to trash.');
        this.loadFiles();
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Failed to delete file.');
      },
    });
  }

  hardDelete(item: FileListItem): void {
    const confirmed = confirm(`Permanently delete "${item.originalName}"?`);
    if (!confirmed) return;

    this.fileApi.hardDelete(item.id).subscribe({
      next: () => {
        this.toast.success('File permanently deleted.');
        this.loadFiles();
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Failed to permanently delete file.');
      },
    });
  }

  formatSize(bytes: number): string {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, idx);
    return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[idx]}`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString();
  }

  private saveFileResponse(res: HttpResponse<Blob>, fallbackName: string): void {
    const blob = res.body;
    if (!blob) {
      this.toast.error('File is empty.');
      return;
    }

    const filename = this.getFileNameFromResponse(res) || fallbackName;
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  private openInNewTab(res: HttpResponse<Blob>): void {
    const blob = res.body;
    if (!blob) {
      this.toast.error('No preview available.');
      return;
    }

    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(() => window.URL.revokeObjectURL(url), 10000);
  }

  private getFileNameFromResponse(res: HttpResponse<Blob>): string | null {
    const disposition = res.headers.get('Content-Disposition') || res.headers.get('content-disposition');
    if (!disposition) return null;

    const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
    if (match?.[1]) {
      return match[1].replace(/['"]/g, '');
    }

    return null;
  }
}
