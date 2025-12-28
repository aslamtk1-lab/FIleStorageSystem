import { Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgIf, AsyncPipe } from '@angular/common';
import { FileListComponent } from './storage/file-list/file-list.component';
import { FileUploadComponent } from './storage/file-upload/file-upload.component';
import { Observable } from 'rxjs';
import { AuthService } from './core/auth/auth.service';
import { LoginComponent } from './core/auth/login.component';
import { ToastContainerComponent } from './shared/notifications/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NgIf,
    AsyncPipe,
    FileListComponent,
    FileUploadComponent,
    LoginComponent,
    ToastContainerComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'file-storage-web';
  @ViewChild(FileListComponent) fileListComponent!: FileListComponent;

  isLoggedIn$: Observable<boolean>;
  role$: Observable<string | null>;

  constructor(public auth: AuthService) {
    this.isLoggedIn$ = this.auth.isLoggedIn$;
    this.role$ = this.auth.role$;
  }

  onFileUploaded(): void {
    if (this.fileListComponent) {
      this.fileListComponent.page = 1; // Reset to first page on new upload
      this.fileListComponent.loadFiles();
    }
  }
}
