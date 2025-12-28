import { Component } from '@angular/core';
import { CommonModule, NgFor, NgClass, AsyncPipe } from '@angular/common';
import { ToastService, ToastMessage } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, NgFor, NgClass, AsyncPipe],
  templateUrl: './toast-container.component.html',
  styleUrls: ['./toast-container.component.scss'],
})
export class ToastContainerComponent {
  messages$ = this.toastService.messages$;

  constructor(private toastService: ToastService) {}

  dismiss(id: number): void {
    this.toastService.dismiss(id);
  }

  getClasses(msg: ToastMessage): string {
    return `toast ${msg.type}`;
  }
}
